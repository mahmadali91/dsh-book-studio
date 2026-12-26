import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  THEME_IDS, THEMES, DEFAULT_THEME, normalizeTheme, resolveTheme, requestedTheme,
  inferThemeFromText, themeGuidance, themeCss, applyTheme,
} from '../scripts/themes.mjs';
import { KINDS, scaffoldBook } from '../scripts/scaffold.mjs';
import { validateBookHtml, kindFromPath } from '../scripts/finalize.mjs';
import { withStudioTools, withBookAllTools, COMMAND_SPECS, BOOKALL_SPEC } from '../index.js';
import { buildMindmapPrompt, buildBookAllPrompt } from '../prompts.js';

async function withTemp(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'book-studio-theme-'));
  try { return await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

test('theme registry exposes six distinct genres and normalizes aliases', () => {
  assert.deepEqual([...THEME_IDS], ['editorial', 'children', 'science', 'medical', 'fiction', 'business']);
  assert.equal(DEFAULT_THEME, 'editorial');
  assert.equal(normalizeTheme('kids'), 'children');
  assert.equal(normalizeTheme('для детей'), 'children');
  assert.equal(normalizeTheme('научная'), 'science');
  assert.equal(normalizeTheme('medical'), 'medical');
  assert.equal(normalizeTheme('роман'), 'fiction');
  assert.equal(normalizeTheme('бизнес'), 'business');
  for (const id of THEME_IDS) { assert.ok(THEMES[id].label.length > 2); assert.ok(THEMES[id].prompt.length > 30); }
  assert.equal(resolveTheme('unknown-id'), 'editorial');
});

test('explicit --theme, genre words and the prompt section drive one shared theme', () => {
  assert.equal(requestedTheme('/mindmap книга --theme children'), 'children');
  assert.equal(requestedTheme('/bookall книга --theme=medical --lang en'), 'medical');
  assert.equal(inferThemeFromText('детская книга сказок'), 'children');
  assert.equal(inferThemeFromText('учебник по физике и математике'), 'science');
  assert.equal(inferThemeFromText('медицинский справочник'), 'medical');
  assert.equal(inferThemeFromText('роман о любви'), 'fiction');
  assert.equal(inferThemeFromText('книга о бизнесе и финансах'), 'business');
  assert.equal(inferThemeFromText('Пёс по имени Мани'), null);
  const children = themeGuidance('детская книга');
  assert.match(children, /Тематическое оформление/);
  assert.match(children, /Предварительная тема по запросу: children/);
  for (const id of THEME_IDS) assert.ok(children.includes('• ' + id + ' — '), id);
  assert.match(children, /scaffold: --theme <id>/);
  assert.match(themeGuidance('просто книга'), /выбери её сам по содержанию книги/);
});

test('every theme has distinct palette tokens and children also has playful art and interaction', () => {
  assert.equal(themeCss('editorial'), '');
  for (const id of ['children', 'science', 'medical', 'fiction', 'business']) {
    const css = themeCss(id);
    assert.ok(css.includes('--paper:'), id + ' palette tokens');
    assert.ok(css.includes('--serif:'), id + ' typography tokens');
    assert.ok(css.includes('data-book-kind'), id + ' kind-aware rules');
  }
  assert.match(themeCss('children'), /--paper: #fff8dc/);
  assert.match(themeCss('science'), /--paper: #f3f7fc/);
  assert.match(themeCss('medical'), /--paper: #f6fbfa/);
  assert.match(themeCss('fiction'), /--paper: #f5eadb/);
  assert.match(themeCss('business'), /--paper: #f4f6f8/);
  assert.notEqual(themeCss('science'), themeCss('medical'));
});

test('scaffold applies each theme to all six materials and overview; every result validates', async () => {
  await withTemp(async (dir) => {
    for (const theme of THEME_IDS) {
      for (const kind of KINDS) {
        const r = await scaffoldBook(kind, join(dir, kind + '-' + theme + '.html'), { title: 'Книга-пример', author: 'Автор', force: true, theme });
        const html = await readFile(r.file, 'utf8');
        const v = validateBookHtml(html, { kind, csvText: kind === 'flashcards' ? await readFile(r.csv, 'utf8') : undefined });
        assert.equal(v.ok, true, theme + '/' + kind + ': ' + v.errors.join(' | '));
        assert.equal(r.theme, theme);
        assert.match(html, new RegExp('data-theme="' + theme + '"'));
        assert.match(html, new RegExp('data-book-kind="' + kind + '"'));
        if (theme === 'editorial') { assert.ok(!html.includes('id="bs-theme"')); }
        else { assert.ok(html.includes('id="bs-theme"')); assert.ok(!html.includes('{{')); }
      }
    }
  });
});

test('children theme adds bright art, tokens and local-only playful feedback; other themes do not', async () => {
  await withTemp(async (dir) => {
    const a = await scaffoldBook('mindmap', join(dir, 'children-mindmap.html'), { title: 'Детская книга', force: true, theme: 'children' });
    const child = await readFile(a.file, 'utf8');
    assert.match(child, /class="bs-theme-art"/);
    assert.match(child, /id="bs-theme-js"/);
    assert.match(child, /prefers-reduced-motion/);
    assert.match(child, /is-bs-celebrate/);
    assert.match(child, /--serif: "Trebuchet MS"/);
    assert.ok(child.includes('--gold: #ff7a3d'));
    const b = await scaffoldBook('mindmap', join(dir, 'science-mindmap.html'), { title: 'Научная книга', force: true, theme: 'science' });
    const science = await readFile(b.file, 'utf8');
    assert.ok(!science.includes('class="bs-theme-art"'));
    assert.ok(!science.includes('id="bs-theme-js"'));
    assert.match(science, /--serif: "Helvetica Neue",Arial,sans-serif/);
    assert.match(science, /background-size:26px 26px/);
    const c = await scaffoldBook('mindmap', join(dir, 'medical-mindmap.html'), { title: 'Медицинская книга', force: true, theme: 'medical' });
    const medical = await readFile(c.file, 'utf8');
    assert.match(medical, /border-top:4px solid var\(--teal\)/);
    assert.notEqual(science, medical);
  });
});

test('applyTheme is idempotent and can switch or remove a theme without duplicating markers', async () => {
  await withTemp(async (dir) => {
    const r = await scaffoldBook('comic', join(dir, 'comic.html'), { title: 'Книга', force: true, theme: 'children' });
    const original = await readFile(r.file, 'utf8');
    const twice = applyTheme(original, 'children', 'comic');
    assert.equal((twice.match(/id="bs-theme"/g) || []).length, 1);
    assert.equal((twice.match(/class="bs-theme-art"/g) || []).length, 1);
    assert.equal((twice.match(/id="bs-theme-js"/g) || []).length, 1);
    assert.equal((twice.match(/<html\b[^>]*\bdata-theme=/g) || []).length, 1);
    assert.equal(validateBookHtml(twice, { kind: 'comic' }).ok, true);
    const science = applyTheme(original, 'science', 'comic');
    assert.match(science, /data-theme="science"/);
    assert.ok(!science.includes('bs-theme-js'));
    assert.equal((science.match(/id="bs-theme"/g) || []).length, 1);
    assert.equal(validateBookHtml(science, { kind: 'comic' }).ok, true);
    const plain = applyTheme(science, 'editorial', 'comic');
    assert.match(plain, /data-theme="editorial"/);
    assert.ok(!plain.includes('id="bs-theme"'));
    assert.equal(validateBookHtml(plain, { kind: 'comic' }).ok, true);
  });
});

test('overview: six cards, icon before title, stretched link CSS and independent PDF/PNG/CSV links', async () => {
  await withTemp(async (dir) => {
    const r = await scaffoldBook('overview', join(dir, 'index.html'), { title: 'Книга', author: 'Автор', force: true });
    const html = await readFile(r.file, 'utf8');
    assert.equal(kindFromPath(r.file), 'overview');
    const v = validateBookHtml(html, { kind: 'overview' });
    assert.equal(v.ok, true, v.errors.join(' | '));
    assert.equal(v.stats.materials, 6);
    assert.equal(v.stats.linkCards, 6);
    assert.equal(v.stats.iconCards, 6);
    assert.equal(v.stats.iconBeforeTitle, 6);
    assert.equal(v.stats.clickableCards, 6);
    assert.match(html, /\.card__open::after\s*\{[^}]*position\s*:\s*absolute[^}]*inset\s*:\s*0/);
    assert.match(html, /\.card__links\s*\{[^}]*z-index\s*:\s*2/);
    assert.equal((html.match(/class="card__icon"[^>]*>\s*<svg/g) || []).length, 6);
    const noStretch = html.replace('position:absolute; inset:0; z-index:1;', 'position:static;');
    assert.match(validateBookHtml(noStretch, { kind: 'overview' }).errors.join(' '), /растягиваться|растянутую/i);
    const noIcon = html.replace('class="card__icon"', 'class="card__mark"');
    assert.match(validateBookHtml(noIcon, { kind: 'overview' }).errors.join(' '), /иконка|icon/i);
    const noLinksAbove = html.replace(/z-index:2;/, 'z-index:0;');
    assert.match(validateBookHtml(noLinksAbove, { kind: 'overview' }).errors.join(' '), /PDF|z-index|кликабельными/i);
    for (const theme of ['children', 'science', 'medical', 'fiction', 'business']) {
      assert.equal(validateBookHtml(applyTheme(html, theme, 'overview'), { kind: 'overview' }).ok, true, theme);
    }
  });
});

test('prompts route genre themes and overview cards through tools for every visual command', async () => {
  for (const kind of ['mindmap', 'comic', 'onepager', 'flashcards', 'weekplan', 'quiz']) {
    const prompt = withStudioTools(buildMindmapPrompt('детская книга', 1), kind);
    assert.match(prompt, /Тематическое оформление/);
    assert.match(prompt, /--theme/);
    assert.match(prompt, /scaffold\.mjs/);
    assert.match(prompt, /theme\.mjs/);
    assert.match(prompt, /data-theme/);
  }
  for (const spec of COMMAND_SPECS) assert.ok(spec.input.hint.includes('--theme <id>'), spec.name + ' hint mentions theme');
  assert.match(BOOKALL_SPEC.input.hint, /--theme <id>/);
  assert.match(BOOKALL_SPEC.description, /index\.html/);
  const all = withBookAllTools(buildBookAllPrompt('научная книга', 1));
  assert.match(all, /Предварительная тема по запросу: science/);
  assert.match(all, /10\. Обзорная страница → index\.html/);
  assert.match(all, /card__icon/);
  assert.match(all, /card__open::after/);
  assert.match(all, /index\.html/);
  assert.ok(KINDS.includes('overview'));
});

test('every material page has a sticky Back-to-overview link; overview does not; it survives theme reapply and stays out of print', async () => {
  await withTemp(async (dir) => {
    for (const kind of ['mindmap', 'comic', 'onepager', 'flashcards', 'weekplan', 'quiz']) {
      const r = await scaffoldBook(kind, join(dir, kind + '.html'), { title: 'Книга', author: 'Автор', force: true, theme: 'children' });
      const html = await readFile(r.file, 'utf8');
      assert.match(html, /<nav class="bs-homebar"/, kind);
      assert.match(html, /<a class="bs-home" href="index\.html"/, kind);
      assert.match(html, /id="bs-home-style"/, kind);
      assert.match(html, /@media print \{ \.bs-homebar/, kind);
      assert.match(html, /\.bs-homebar \{ position: sticky/, kind);
      const again = applyTheme(html, 'children', kind);
      assert.equal((again.match(/<nav class="bs-homebar"/g) || []).length, 1, kind + ': one home bar');
      assert.equal((again.match(/<style id="bs-home-style">/g) || []).length, 1, kind + ': one navigation style');
      const v = validateBookHtml(again, { kind, csvText: kind === 'flashcards' ? await readFile(r.csv, 'utf8') : undefined });
      assert.ok(!v.warnings.some(w => w.includes('Навигация')), kind + ': navigation warning expected none');
      const old = again.replace(/<nav class="bs-homebar"[\s\S]*?<\/nav>/, '').replace(/<style id="bs-home-style">[\s\S]*?<\/style>/, '');
      const legacy = validateBookHtml(old, { kind, csvText: kind === 'flashcards' ? await readFile(r.csv, 'utf8') : undefined });
      assert.ok(legacy.warnings.some(w => w.includes('Навигация')), kind + ': old page gets a navigation warning');
    }
    const ov = await scaffoldBook('overview', join(dir, 'index.html'), { title: 'Книга', author: 'Автор', force: true, theme: 'children' });
    const overviewHtml = await readFile(ov.file, 'utf8');
    assert.ok(!overviewHtml.includes('class="bs-homebar"'));
    assert.ok(!overviewHtml.includes('id="bs-home-style"'));
  });
});
