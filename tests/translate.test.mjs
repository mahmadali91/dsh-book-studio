import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LANGUAGES, normalizeLanguage, findLanguage, languageSummary } from '../scripts/languages.mjs';
import { getTargetLanguage, checkTargetScript, newTranslation, checkTranslation, parseTranslateCli } from '../scripts/translate.mjs';

async function withTemp(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'book-studio-translate-test-'));
  try { return await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

const EN = 'Translation is not a retelling. The translator keeps every paragraph, every heading, and the author tone. The goal is a clean text in the target language that a reader can trust. Each chapter should preserve the original order of ideas, examples, numbers and names. When a word has several meanings, choose the meaning that fits the context and record the decision in the glossary. A careful translator reads the whole paragraph before writing the sentence. Short sentences are easier to check, but rhythm matters too. If something cannot be translated directly, add a brief note instead of inventing a new idea. This sample paragraph exists only to test the validator and contains enough words for the limit.';

function translationMd({ source = 'ru', target = 'en', body = EN, status = 'done', sourceTitle = 'Книга', author = 'Автор' } = {}) {
  return ['---', 'source_title: "' + sourceTitle + '"', 'author: "' + author + '"', 'source_language: ' + source, 'target_language: ' + target, 'status: ' + status, '---', '', '# Book', '', '> Автор · перевод', '', '## Chapter 1. Beginning', '', body].join('\n');
}

test('language registry covers ru/en/zh/ar/fa and detects names and codes', () => {
  assert.deepEqual(Object.keys(LANGUAGES), ['ru', 'en', 'zh', 'ar', 'fa']);
  assert.match(languageSummary(), /Russian \(ru\).*Chinese \(zh\).*Arabic \(ar\).*Persian \(fa\)/);
  assert.equal(normalizeLanguage('English'), 'en');
  assert.equal(normalizeLanguage('китайский'), 'zh');
  assert.equal(findLanguage('переведи на персидский'), 'fa');
  assert.equal(findLanguage('translate to Arabic'), 'ar');
  assert.equal(getTargetLanguage('ru → en'), 'en');
  assert.equal(getTargetLanguage('переведи на английский: книга'), 'en');
  assert.equal(getTargetLanguage('zh Думай и богатей'), 'zh');
  assert.equal(getTargetLanguage('просто текст без языка'), '');
});

test('checkTargetScript recognizes the target alphabet', () => {
  assert.ok(checkTargetScript('This is a simple English sentence.', 'en').share > 0.95);
  assert.ok(checkTargetScript('Это простой русский текст для проверки.', 'ru').share > 0.95);
  assert.ok(checkTargetScript('这是用于测试的中文文本。', 'zh').share > 0.9);
  assert.ok(checkTargetScript('مرحبا بالعالم هذا اختبار', 'ar').share > 0.95);
  assert.ok(checkTargetScript('سلام دنیا این یک آزمایش است', 'fa').share > 0.95);
  assert.equal(checkTargetScript('This is English text only.', 'zh').share, 0);
});

test('translate new writes three files and check fails until they are completed', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'en');
    const r = await newTranslation(target, { target: 'en', source: 'ru', title: 'Книга', author: 'Автор' });
    assert.equal(r.target, 'en');
    for (const f of ['translation.md', 'glossary.md', 'progress.md']) await readFile(join(target, f), 'utf8');
    const rep = await checkTranslation(target);
    assert.equal(rep.ok, false);
    assert.ok(rep.errors.some(e => e.includes('заглушки')));
    assert.ok(rep.errors.some(e => e.includes('похож') || e.includes('короткий')));
    await assert.rejects(() => newTranslation(target, { target: 'en', source: 'ru' }), /уже существует/);
    await assert.rejects(() => newTranslation(join(dir, 'same'), { target: 'ru', source: 'ru' }), /совпадают/);
    await assert.rejects(() => newTranslation(join(dir, 'bad'), { target: 'xx' }), /Язык перевода обязателен/);
  });
});

test('valid English translation passes check', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'en');
    await newTranslation(target, { target: 'en', source: 'ru', title: 'Книга', author: 'Автор' });
    await writeFile(join(target, 'translation.md'), translationMd(), 'utf8');
    const r = await checkTranslation(target);
    assert.equal(r.ok, true, r.errors.join(' | '));
    assert.equal(r.stats.target, 'en');
    assert.equal(r.stats.source, 'ru');
    assert.ok(r.stats.words >= 80);
    assert.equal(r.stats.chapters, 1);
  });
});

test('Chinese target passes when body is actually Chinese', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'zh');
    await newTranslation(target, { target: 'zh', source: 'en', title: 'Book', author: 'Author' });
    const zh = '这是用于检验翻译质量的中文句子。'.repeat(100);
    await writeFile(join(target, 'translation.md'), translationMd({ source: 'en', target: 'zh', body: zh, sourceTitle: 'Book', author: 'Author' }), 'utf8');
    const r = await checkTranslation(target);
    assert.equal(r.ok, true, r.errors.join(' | '));
    assert.equal(r.stats.target, 'zh');
    assert.ok(r.stats.scriptShare > 0.8);
  });
});

test('translation check rejects wrong alphabet, missing chapter heading and placeholder text', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'en');
    await newTranslation(target, { target: 'en', source: 'ru', title: 'Книга', author: 'Автор' });
    await writeFile(join(target, 'translation.md'), translationMd({ body: 'Это русский текст, но он выбран как английский перевод. '.repeat(30) }), 'utf8');
    let r = await checkTranslation(target);
    assert.ok(r.errors.some(e => e.includes('не похож')));
    await writeFile(join(target, 'translation.md'), translationMd({ body: EN }).replace('## Chapter 1. Beginning', 'Chapter 1'), 'utf8');
    r = await checkTranslation(target);
    assert.ok(r.errors.some(e => e.includes('заголовка')));
    await writeFile(join(target, 'translation.md'), translationMd({ body: EN, status: 'draft' }) + '\nЗАПОЛНИТЕ: пример', 'utf8');
    r = await checkTranslation(target);
    assert.ok(r.errors.some(e => e.includes('заглушки')));
  });
});

test('translate CLI parser accepts new/check with language options', () => {
  const a = parseTranslateCli(['new', 'out/en', '--target', 'en', '--source', 'ru', '--title', 'Книга', '--author', 'Автор', '--force']);
  assert.equal(a.command, 'new');
  assert.equal(a.dir, 'out/en');
  assert.equal(a.force, true);
  assert.equal(a.opts.target, 'en');
  assert.equal(a.opts.source, 'ru');
  const b = parseTranslateCli(['check', 'out/en', '--json']);
  assert.equal(b.command, 'check');
  assert.equal(b.json, true);
  assert.throws(() => parseTranslateCli(['bad', 'x']), /Неизвестная подкоманда/);
});
