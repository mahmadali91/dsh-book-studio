#!/usr/bin/env node
/**
 * book-studio translation — каркас и проверка перевода книги.
 * Языки: русский (ru), английский (en), китайский (zh), арабский (ar), персидский (fa).
 *
 *   node scripts/translate.mjs new <папка> --target en --source ru --title "…" --author "…" [--force]
 *   node scripts/translate.mjs check <папка> [--json]
 */

import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES, LANGUAGE_CODES, normalizeLanguage, findLanguage, languageSummary } from './languages.mjs';
import { parseFrontMatter, countWords } from './deep.mjs';

const TEMPLATES = fileURLToPath(new URL('../templates/translation/', import.meta.url));
export const MIN_TRANSLATION_WORDS = 80;

export function getTargetLanguage(request) {
  const text = String(request ?? '');
  const arrow = text.match(/(?:→|->|=>)\s*([^\n]+)$/);
  if (arrow) { const l = findLanguage(arrow[1]); if (l) return l; }
  const on = text.match(/\bна\s+([^\n]+)/i);
  if (on) { const l = findLanguage(on[1]); if (l) return l; }
  return findLanguage(text);
}

function placeholderTokens(text) { return [...new Set((String(text).match(/ЗАПОЛНИТЕ|ЗАМЕНИТЕ|\{\{[A-Z0-9_]+\}\}/g) || []))]; }
function countWordsSafe(text) { return countWords(text); }

function scriptCounts(text) {
  const letters = String(text).match(/\p{L}/gu) || [];
  const han = (String(text).match(/\p{Script=Han}/gu) || []).length;
  const cyr = (String(text).match(/\p{Script=Cyrillic}/gu) || []).length;
  const arab = (String(text).match(/\p{Script=Arabic}/gu) || []).length;
  const latin = (String(text).match(/\p{Script=Latin}/gu) || []).length;
  return { letters: letters.length, han, cyr, arab, latin };
}

export function checkTargetScript(text, target) {
  const c = scriptCounts(text);
  const need = target === 'zh' ? c.han : target === 'ru' ? c.cyr : (target === 'ar' || target === 'fa') ? c.arab : c.latin;
  return { share: c.letters ? need / c.letters : 0, letters: c.letters, matched: need };
}

export async function newTranslation(dirPath, opts = {}) {
  const target = normalizeLanguage(opts.target);
  if (!target) throw new Error('Язык перевода обязателен: ' + languageSummary() + '.');
  const sourceRaw = String(opts.source || opts.sourceLanguage || 'auto').toLowerCase();
  const source = sourceRaw === 'auto' ? 'auto' : normalizeLanguage(sourceRaw);
  if (!source) throw new Error('Неизвестный язык оригинала: ' + sourceRaw + '. Допустимо: ' + languageSummary() + ' или auto.');
  if (source !== 'auto' && source === target) throw new Error('Язык оригинала и перевода совпадают (' + target + ').');
  const abs = resolve(process.cwd(), String(dirPath));
  try {
    const st = await stat(abs);
    if (st.isDirectory()) { const e = await readdir(abs); if (e.length && !opts.force) throw new Error('Папка уже существует и не пуста: ' + abs + '. Добавьте --force, чтобы перезаписать каркас.'); }
  } catch (e) { if (e.code !== 'ENOENT' && !(e.message && e.message.startsWith('Папка уже'))) throw e; if (e.message && e.message.startsWith('Папка уже')) throw e; }
  await mkdir(abs, { recursive: true });
  const map = { TITLE: String(opts.title || 'Книга'), AUTHOR: String(opts.author || 'Автор'), SOURCE: source, TARGET: target, TARGET_LABEL: LANGUAGES[target].label };
  const files = [];
  for (const name of ['translation.md', 'glossary.md', 'progress.md']) {
    let text = await readFile(join(TEMPLATES, name), 'utf8');
    text = text.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, k) => Object.prototype.hasOwnProperty.call(map, k) ? map[k] : m);
    await writeFile(join(abs, name), text, 'utf8'); files.push(join(abs, name));
  }
  return { dir: abs, files, target, source };
}

export async function checkTranslation(dirPath) {
  const abs = resolve(process.cwd(), String(dirPath));
  const errors = [], warnings = [];
  const stats = { target: '', source: '', words: 0, chapters: 0, scriptShare: 0 };
  let st; try { st = await stat(abs); } catch { return { ok:false, errors:['Папка не найдена: ' + abs], warnings, stats }; }
  if (!st.isDirectory()) return { ok:false, errors:['Это не папка: ' + abs], warnings, stats };
  let text;
  try { text = await readFile(join(abs, 'translation.md'), 'utf8'); } catch { return { ok:false, errors:['translation.md: файл не найден.'], warnings, stats }; }
  const fm = parseFrontMatter(text);
  if (!fm) errors.push('translation.md: нет YAML frontmatter (--- ... ---).');
  else {
    for (const k of ['source_title','author','source_language','target_language','status']) if (!fm.fields[k]) errors.push('translation.md: в YAML нет поля ' + k + '.');
    const target = normalizeLanguage(fm.fields.target_language || ''); const source = normalizeLanguage(fm.fields.source_language || '');
    stats.target = target; stats.source = source;
    if (!target) errors.push('translation.md: target_language должен быть одним из ' + LANGUAGE_CODES.join(', ') + '.');
    if (!source) errors.push('translation.md: source_language должен быть одним из ' + LANGUAGE_CODES.join(', ') + ' (определите язык оригинала).');
    if (target && source && target === source) errors.push('translation.md: source_language и target_language совпадают (' + target + ').');
    if (target) {
      const sc = checkTargetScript(fm.body, target); stats.scriptShare = Number(sc.share.toFixed(2));
      if (sc.letters >= 80 && sc.share < 0.3) errors.push('translation.md: текст не похож на язык перевода ' + target + ' (доля подходящих букв ' + Math.round(sc.share*100) + '%).');
    }
  }
  const body = fm ? fm.body : text;
  stats.words = countWordsSafe(body);
  stats.chapters = (body.match(/^##\s+/gm) || []).length;
  if (stats.words < MIN_TRANSLATION_WORDS) errors.push('translation.md: слишком короткий перевод (' + stats.words + ' слов; минимум ' + MIN_TRANSLATION_WORDS + ').');
  else if (stats.words < 300) warnings.push('translation.md: ' + stats.words + ' слов — проверьте, что перевод не сокращён.');
  if (stats.chapters < 1) errors.push('translation.md: нет ни одного заголовка «## …» — сохраните главы/разделы.');
  const ph = placeholderTokens(text); if (ph.length) errors.push('translation.md: остались шаблонные заглушки (' + ph.join(', ') + ').');
  let gl = null; try { gl = await readFile(join(abs, 'glossary.md'), 'utf8'); } catch {}
  if (gl === null) warnings.push('glossary.md не найден — для терминов и имён полезно вести глоссарий.');
  else if (placeholderTokens(gl).length) warnings.push('glossary.md: остались шаблонные заглушки.');
  else stats.glossaryRows = (gl.match(/^\|/gm) || []).length - 2;
  let pr = null; try { pr = await readFile(join(abs, 'progress.md'), 'utf8'); } catch {}
  if (pr === null) warnings.push('progress.md не найден — для длинной книги полезно вести прогресс по главам.');
  else if (placeholderTokens(pr).length) warnings.push('progress.md: остались шаблонные заглушки.');
  return { ok: errors.length === 0, errors, warnings, stats };
}

const HELP = [
  'book-studio translate — перевод книги и проверка результата',
  '',
  '  node scripts/translate.mjs new <папка> --target <ru|en|zh|ar|fa> [--source ru|en|zh|ar|fa|auto] [--title ...] [--author ...] [--force]',
  '  node scripts/translate.mjs check <папка> [--json]',
  '',
  'Языки: ' + languageSummary() + '. Рекомендуемые целевые: ru, en, zh; исходные также ar, fa.',
  'translation.md — YAML-поля source_title, author, source_language, target_language, status; главы ##; текст перевода.',
].join('\n');

export function parseTranslateCli(argv) {
  const out = { command: '', dir: '', json: false, force: false, help: false, opts: {} };
  if (!argv.length || argv[0] === '--help' || argv[0] === '-h' || argv[0] === 'help') { out.help = true; return out; }
  out.command = argv[0];
  if (!['new','check'].includes(out.command)) throw new Error('Неизвестная подкоманда: ' + out.command);
  for (let i=1;i<argv.length;i++) {
    const a = argv[i];
    if (a === '--json' && out.command === 'check') out.json = true;
    else if (a === '--force' && out.command === 'new') out.force = true;
    else if (a === '--target') out.opts.target = argv[++i];
    else if (a === '--source' || a === '--source-language') out.opts.source = argv[++i];
    else if (a === '--title') out.opts.title = argv[++i];
    else if (a === '--author') out.opts.author = argv[++i];
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a.startsWith('-')) throw new Error('Неизвестная опция: ' + a);
    else if (!out.dir) out.dir = a;
    else throw new Error('Лишний аргумент: ' + a);
  }
  return out;
}

async function main() {
  let a; try { a = parseTranslateCli(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n\n' + HELP); process.exitCode = 2; return; }
  if (a.help) { console.log(HELP); return; }
  if (!a.dir) { console.error('Нужна папка.\n' + HELP); process.exitCode = 2; return; }
  if (a.command === 'new') {
    try { const r = await newTranslation(a.dir, { ...a.opts, force: a.force }); console.log('Каркас перевода: ' + r.dir + ' (' + r.source + ' → ' + r.target + ')'); for (const f of r.files) console.log('  ' + f); console.log('Заполните перевод, глоссарий и прогресс, затем запустите check.'); }
    catch (e) { console.error('translate new: ' + (e && e.message || e)); process.exitCode = 1; } return;
  }
  const r = await checkTranslation(a.dir);
  if (a.json) console.log(JSON.stringify(r, null, 2));
  else {
    console.log('book-studio · translation · ' + resolve(process.cwd(), a.dir));
    console.log('  ' + (r.stats.source || '?') + ' → ' + (r.stats.target || '?') + ' · слов: ' + r.stats.words + ' · глав: ' + r.stats.chapters + ' · доля букв целевого языка: ' + Math.round(r.stats.scriptShare*100) + '%');
    if (r.ok) console.log('  ✓ перевод и метаданные в порядке');
    for (const e of r.errors) console.log('  ✗ ' + e);
    for (const w of r.warnings) console.log('  ! ' + w);
    if (!r.ok) console.log('\nИсправьте ошибки и повторите check.');
  }
  process.exitCode = r.ok ? 0 : 1;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
