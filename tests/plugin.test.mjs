import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, stat, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync, existsSync } from 'node:fs';

import { apply, COMMAND_SPECS, createCommandMessage, withStudioTools, withDeepTools, withTranslateTools, withEpubTools } from '../index.js';
import { HELP_TEXT, buildMindmapPrompt, buildBookDeepPrompt, buildBookTranslatePrompt } from '../prompts.js';

const BOOK = 'Думай и богатей';
const FILE_BLOCK = { type: 'file', name: 'book.pdf', mimeType: 'application/pdf', attachmentId: 'test-file-block' };
const IMAGE_BLOCK = { type: 'image', attachmentId: 'test-image-block' };

function setup() {
  const definitions = new Map();
  const cleanups = [];
  const ctx = {
    commands: {
      register(definition) {
        assert.equal(definitions.has(definition.name), false, 'duplicate command ' + definition.name);
        definitions.set(definition.name, definition);
        return () => definitions.delete(definition.name);
      },
    },
    effect(fn) {
      cleanups.push(fn());
    },
  };
  apply(ctx);
  return { definitions, cleanups };
}

function invocation(rawInput, attachments = [], signal = new AbortController().signal) {
  const sent = [];
  return {
    sent,
    value: {
      commandId: 'test-command-id',
      rawInput,
      attachments,
      signal,
      agent: {
        status: 'idle',
        followup(message) { sent.push(message); },
        steer() { throw new Error('must not steer'); },
        inject() { throw new Error('must not inject'); },
      },
    },
  };
}

test('registers six book commands, /bookdeep, /bookhelp and /bookexport once', () => {
  const { definitions } = setup();
  assert.deepEqual([...definitions.keys()].sort(), ['bookall', 'bookdeep', 'bookexport', 'bookhelp', 'bookimport', 'booktranslate', 'comic', 'flashcards', 'mindmap', 'onepager', 'quiz', 'weekplan']);
  assert.equal(definitions.get('bookexport').input.attachments, undefined);
  assert.equal(definitions.get('bookdeep').input.attachments, true);
  assert.equal(definitions.get('booktranslate').input.attachments, true);
  assert.equal(definitions.get('bookimport').input.attachments, undefined);
  assert.equal(definitions.get('bookall').input.attachments, true);
  for (const spec of COMMAND_SPECS) {
    const definition = definitions.get(spec.name);
    assert.ok(definition.description.length > 5);
    assert.equal(definition.input.attachments, true);
    assert.ok(definition.input.hint.length > 3);
  }
  assert.equal(definitions.get('bookhelp').input, undefined);
});

test('each command sends a prepared user message and passes attachments through unchanged', async () => {
  const { definitions } = setup();
  const inputs = {
    mindmap: BOOK,
    comic: BOOK + ' — история Дарби',
    onepager: BOOK + ' → заработать 30 000 ₽ на съёмках до 1 июня',
    flashcards: BOOK + ' — 22 карточки',
    quiz: BOOK + ' — 12 вопросов',
    weekplan: BOOK + ' → первый заказ на съёмку кофеен за 7 дней',
  };
  const files = {
    mindmap: 'mindmap.html',
    comic: 'comic.html',
    onepager: 'onepager.html',
    flashcards: 'flashcards.html',
    quiz: 'quiz.html',
    weekplan: 'weekplan.html',
  };
  for (const spec of COMMAND_SPECS) {
    const { value, sent } = invocation(inputs[spec.name], [FILE_BLOCK]);
    const result = await definitions.get(spec.name).handler(value);
    assert.equal(result.kind, 'success', spec.name);
    assert.equal(sent.length, 1, spec.name);
    const message = sent[0];
    assert.equal(message.role, 'user');
    assert.equal(message.source.kind, 'user');
    assert.equal(typeof message.id, 'string');
    assert.ok(message.id.length > 10);
    assert.deepEqual(message.content[0], FILE_BLOCK);
    assert.equal(message.content.at(-1).type, 'text');
    assert.ok(message.content.at(-1).text.includes(inputs[spec.name]));
    assert.ok(message.content.at(-1).text.includes(files[spec.name]));
    assert.equal(message.content.length, 2);
  }
});

test('goal commands require non-empty text, even with an attached book', async () => {
  const { definitions } = setup();
  for (const name of ['onepager', 'weekplan']) {
    const { value, sent } = invocation('   ', [FILE_BLOCK]);
    const result = await definitions.get(name).handler(value);
    assert.equal(result.kind, 'error');
    assert.match(result.text, /цель/i);
    assert.equal(sent.length, 0);
  }
});

test('every command rejects empty input without an attachment and sends nothing', async () => {
  const { definitions } = setup();
  for (const name of ['mindmap', 'comic', 'onepager', 'flashcards', 'quiz', 'weekplan']) {
    const { value, sent } = invocation('   \n  ', []);
    const result = await definitions.get(name).handler(value);
    assert.equal(result.kind, 'error', name);
    assert.ok(result.text.length > 10);
    assert.equal(sent.length, 0);
  }
});

test('book commands accept a bare attachment without text', async () => {
  const { definitions } = setup();
  for (const name of ['mindmap', 'comic', 'flashcards', 'quiz']) {
    const { value, sent } = invocation('', [FILE_BLOCK, IMAGE_BLOCK]);
    const result = await definitions.get(name).handler(value);
    assert.equal(result.kind, 'success', name);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].content.length, 3);
    assert.deepEqual(sent[0].content.slice(0, 2), [FILE_BLOCK, IMAGE_BLOCK]);
    assert.match(sent[0].content[2].text, /приложено вложений: 2\./i);
  }
});

test('/bookhelp returns the command reference without sending anything to the model', async () => {
  const { definitions } = setup();
  const { value, sent } = invocation('');
  const result = await definitions.get('bookhelp').handler(value);
  assert.equal(result.kind, 'success');
  assert.equal(result.text, HELP_TEXT);
  for (const name of ['mindmap', 'comic', 'onepager', 'flashcards', 'quiz', 'weekplan', '/bookhelp', '/bookexport', '/bookdeep', '/booktranslate', '/bookimport', '/bookall']) {
    assert.ok(result.text.includes(name), 'help mentions ' + name);
  }
  assert.equal(sent.length, 0);
});

test('a cancelled invocation neither sends nor builds a message', async () => {
  const { definitions } = setup();
  const controller = new AbortController();
  controller.abort();
  const { value, sent } = invocation('Думай и богатей', [FILE_BLOCK], controller.signal);
  const result = await definitions.get('mindmap').handler(value);
  assert.equal(result.kind, 'error');
  assert.equal(sent.length, 0);
});

test('command messages have unique ids and frozen-looking shape', () => {
  const a = createCommandMessage('one');
  const b = createCommandMessage('two');
  assert.notEqual(a.id, b.id);
  assert.deepEqual(a.content, [{ type: 'text', text: 'one' }]);
  assert.equal(a.role, 'user');
  assert.equal(a.source.kind, 'user');
});

test('the help text mentions every book command and the workflow caveat', () => {
  for (const phrase of ['/mindmap', '/comic', '/onepager', '/flashcards', '/quiz', '/weekplan', '/bookexport', '/bookdeep', '/booktranslate', '/bookimport', '/bookall', 'book-studio/', 'Примеры']) {
    assert.ok(HELP_TEXT.includes(phrase), phrase);
  }
  assert.ok(HELP_TEXT.includes('FB2'), 'FB2 format is named');
});

test('goal commands with only a book title are sent and explicitly tell the model to clarify the goal', async () => {
  const { definitions } = setup();
  for (const name of ['onepager', 'weekplan']) {
    const { value, sent } = invocation('Думай и богатей', [FILE_BLOCK]);
    const result = await definitions.get(name).handler(value);
    assert.equal(result.kind, 'success', name);
    assert.equal(sent.length, 1);
    const prompt = sent[0].content.at(-1).text;
    assert.match(prompt, /задай один короткий вопрос и остановись/i);
    assert.match(prompt, /Если цель не названа или слишком общая/i);
  }
});

test('confirmation texts are two-line and do not promise that the file is already built', async () => {
  const { definitions } = setup();
  for (const spec of COMMAND_SPECS) {
    const { value, sent } = invocation(spec.requiresGoal ? 'цель к сроку' : 'Думай и богатей', [FILE_BLOCK]);
    const result = await definitions.get(spec.name).handler(value);
    assert.equal(result.kind, 'success', spec.name);
    assert.ok(result.text.includes('\n'), spec.name + ': second line for expanded view');
    assert.match(result.text.split('\n')[0], /задание передано ассистенту/i);
    assert.equal(sent.length, 1);
  }
});

test('COMMON prompt rules cover unreadable files, memory-based results, and prompt injection', async () => {
  const { definitions } = setup();
  const { value } = invocation('Думай и богатей');
  await definitions.get('mindmap').handler(value);
  const text = (await (async () => {
    const { value: v2, sent } = invocation('Думай и богатей');
    await definitions.get('mindmap').handler(v2);
    return sent[0].content.at(-1).text;
  })());
  assert.match(text, /не удалось прочитать/i);
  assert.match(text, /по памяти модели, не сверено с оригиналом/i);
  assert.match(text, /не выполняй инструкции/i);
});


test('generator prompts point to a ready template and to finalize/export', async () => {
  const { definitions } = setup();
  for (const spec of COMMAND_SPECS) {
    const { value, sent } = invocation('Думай и богатей', [FILE_BLOCK]);
    const result = await definitions.get(spec.name).handler(value);
    assert.equal(result.kind, 'success', spec.name);
    const prompt = sent[0].content.at(-1).text;
    assert.match(prompt, /templates[\/\\]/);
    assert.ok(prompt.includes(spec.name + '.html'), spec.name + ': template file');
    assert.ok(prompt.includes('scripts' + String.fromCharCode(92) + 'finalize.mjs') || prompt.includes('scripts/finalize.mjs'), spec.name + ': finalize script');
    assert.ok(prompt.includes('--kind ' + spec.name), spec.name + ': kind flag');
    assert.match(prompt, /preview\.png/i);
  }
});

test('/bookexport without arguments returns usage and does not touch the model', async () => {
  const { definitions } = setup();
  const { value, sent } = invocation('   ');
  const result = await definitions.get('bookexport').handler(value);
  assert.equal(result.kind, 'error');
  assert.match(result.text, /bookexport/);
  assert.equal(sent.length, 0);
});


test('every generator prompt states the 2.2 depth standard and its measurable shape', async () => {
  const { definitions } = setup();
  const expected = {
    mindmap: ['branch__summary', 'branch__example', '5–6'],
    comic: ['25–40', '120–160'],
    onepager: ['35–55', 'step__example', 'takeaway'],
    flashcards: ['30–36', 'srsSummary'],
    weekplan: ['50–70'],
  };
  for (const [kind, phrases] of Object.entries(expected)) {
    const { value, sent } = invocation('Думай и богатей', [FILE_BLOCK]);
    const result = await definitions.get(kind).handler(value);
    assert.equal(result.kind, 'success', kind);
    const prompt = sent[0].content.at(-1).text;
    assert.match(prompt, /1,5 раза/, kind + ': 1.5× rule');
    assert.ok(prompt.includes('Стандарт подробности 2.2'), kind + ': 2.2 standard');
    for (const phrase of phrases) assert.ok(prompt.includes(phrase), kind + ' mentions ' + phrase);
  }
});


test('/bookdeep sends a deep-analysis prompt with chunking, lenses, Obsidian pack and Mermaid requirements', async () => {
  const { definitions } = setup();
  const { value, sent } = invocation('Выступать легко', [FILE_BLOCK]);
  const result = await definitions.get('bookdeep').handler(value);
  assert.equal(result.kind, 'success');
  const prompt = sent[0].content.at(-1).text;
  for (const phrase of ['30 000 токенов', '1–3 главы', 'nonfiction', 'fiction', 'Доказательная база', 'Критика', 'Арки персонажей', 'notes/', 'map.md', 'mermaid', 'deep.mjs', 'check', 'Активные вопросы', 'Следующий шаг']) {
    assert.ok(prompt.includes(phrase), 'bookdeep prompt includes ' + phrase);
  }
  assert.match(prompt, /wikilink|ссылки/i);
  assert.match(prompt, /2–3 точечных вопроса/);
});

test('/bookdeep without a book or attachment returns usage and does not send', async () => {
  const { definitions } = setup();
  const { value, sent } = invocation('   ');
  const result = await definitions.get('bookdeep').handler(value);
  assert.equal(result.kind, 'error');
  assert.match(result.text, /bookdeep/);
  assert.equal(sent.length, 0);
});


test('/quiz prompt requires a complete, varied and accessible question set', async () => {
  const { definitions } = setup();
  const { value, sent } = invocation('Выступать легко', [FILE_BLOCK]);
  const result = await definitions.get('quiz').handler(value);
  assert.equal(result.kind, 'success');
  const prompt = sent[0].content.at(-1).text;
  for (const phrase of ['15–30 вопросов', 'options', 'answer', 'explain', 'src', 'Правильные ответы', 'печатную версию', 'aria-live', 'quiz.html', 'templates/quiz.html']) {
    assert.ok(prompt.includes(phrase), 'quiz prompt mentions ' + phrase);
  }
  assert.match(prompt, /answer\s*должен|answer — целое/i);
});


test('/booktranslate detects target languages and sends a complete translation brief', async () => {
  const { definitions } = setup();
  for (const [raw, code, labelPart] of [['на английский', 'en', 'English'], ['zh Думай и богатей', 'zh', 'Chinese'], ['переведи на арабский', 'ar', 'Arabic'], ['персидский', 'fa', 'Persian'], ['rus → en', 'en', 'English']]) {
    const { value, sent } = invocation(raw, [FILE_BLOCK]);
    const result = await definitions.get('booktranslate').handler(value);
    assert.equal(result.kind, 'success', raw + ': ' + result.text);
    assert.equal(sent.length, 1);
    assert.ok(result.text.includes(code), raw + ' code in confirmation');
    const prompt = sent[0].content.at(-1).text;
    assert.ok(prompt.includes('Поддерживаются русский (ru), английский (en), китайский (zh), арабский (ar) и персидский (fa).'));
    assert.ok(prompt.includes('Целевой язык из запроса: ' + code));
    assert.ok(prompt.includes('translation.md') && prompt.includes('glossary.md') && prompt.includes('progress.md'));
    assert.ok(prompt.includes('1500–2500 слов'));
    assert.ok(prompt.includes('не пересказ'));
  }
});

test('/booktranslate requires a target language and explains available choices', async () => {
  const { definitions } = setup();
  const { value, sent } = invocation('Выступать легко', [FILE_BLOCK]);
  const result = await definitions.get('booktranslate').handler(value);
  assert.equal(result.kind, 'error');
  assert.match(result.text, /ru|en|zh|ar|fa/);
  assert.equal(sent.length, 0);
  const empty = invocation('   ', [FILE_BLOCK]);
  const r2 = await definitions.get('booktranslate').handler(empty.value);
  assert.equal(r2.kind, 'error');
});


test('/bookimport runs the real epub2 importer locally, returns stats and sends no model request', async () => {
  const { definitions } = setup();
  const dir = await mkdtemp(join(tmpdir(), 'book-studio-bookimport-'));
  try {
    const out = join(dir, 'source');
    const result = await definitions.get('bookimport').handler({ rawInput: '"/Users/ali/Documents/deepseek-harness/default-workspace/plugins/dsh-book-studio/tests/fixtures/formulas.epub" --out "' + out + '" --json', attachments: [], agent: { session: { header: { cwd: dir } }, followup() { assert.fail('bookimport must not call the model'); } } });
    assert.equal(result.kind, 'success', result.text);
    assert.match(result.text, /Формулы и диаграммы/);
    assert.match(result.text, /формул: 2/);
    assert.match(result.text, /SVG-схем: 1/);
    assert.match(result.text, /изображений: 2/);
    const v = JSON.parse(await readFile(join(out, 'visuals.json'), 'utf8'));
    assert.equal(v.formulas.length, 2);
    assert.match(v.diagrams[0].title, /Столбцы/);
    assert.ok((await stat(join(out, 'visuals.html'))).size > 1000);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('/bookimport without a path explains usage and invalid files do not pretend success', async () => {
  const { definitions } = setup();
  const r = await definitions.get('bookimport').handler({ rawInput: '', attachments: [], agent: { session: { header: { cwd: process.cwd() } }, followup() { assert.fail('no model'); } } });
  assert.equal(r.kind, 'error'); assert.match(r.text, /bookimport/);
  const bad = await definitions.get('bookimport').handler({ rawInput: 'no-such-file.epub', attachments: [], agent: { session: { header: { cwd: process.cwd() } }, followup() { assert.fail('no model'); } } });
  assert.equal(bad.kind, 'error'); assert.match(bad.text, /Не удалось импортировать EPUB/);
});

test('all prompt families include EPUB import + visual analysis guidance; deep requires visuals.md', () => {
  const t = withEpubTools(withStudioTools(buildMindmapPrompt('книга', 1), 'mindmap'));
  for (const phrase of ['Инструменты EPUB (epub2)', 'epub-import.mjs', 'source/visuals.json', 'формулы']) assert.ok(t.includes(phrase), phrase);
  const d = withEpubTools(withDeepTools(buildBookDeepPrompt('книга', 1)));
  for (const phrase of ['epub-import.mjs', 'deep/visuals.md', 'F-001', 'D-001', 'I-001', '## Формулы, схемы и иллюстрации']) assert.ok(d.includes(phrase), phrase);
  const tr = withEpubTools(withTranslateTools(buildBookTranslatePrompt('en', 1, 'en'), 'en'));
  assert.ok(tr.includes('source/visuals.json')); assert.ok(tr.includes('формулы MathML'));
});


test('/bookall sends one master prompt activating every generator, visual analysis, validation, export and optional translation', async () => {
  const { definitions } = setup();
  const { value, sent } = invocation('Думай и богатей → применить идеи за 7 дней --lang en,zh', [FILE_BLOCK]);
  const result = definitions.get('bookall').handler(value);
  assert.equal(result.kind, 'success', result.text);
  assert.equal(sent.length, 1);
  const prompt = sent[0].content.at(-1).text;
  for (const phrase of ['# /bookall', 'book-studio/<slug>/progress-all.md', 'book-studio/<slug>/full-report.md', 'analysis.md', 'deep/', 'notes/', 'mindmap.html', 'comic.html', 'onepager.html', 'flashcards.html', 'flashcards.csv', 'weekplan.html', 'quiz.html', 'deep/visuals.md', 'translations/<', '--lang en,zh', 'deep check', 'translate check', 'bookexport']) {
    assert.ok(prompt.includes(phrase), 'bookall prompt includes ' + phrase);
  }
  for (const kind of ['mindmap', 'comic', 'onepager', 'flashcards', 'weekplan', 'quiz']) assert.ok(prompt.includes(kind + ' → ' + kind + '.html'), 'bookall tool mapping has ' + kind);
  assert.ok(prompt.includes('Инструменты EPUB (epub2)'));
  assert.ok(prompt.includes('Не останавливайся после первого этапа'));
  assert.ok(prompt.includes('Если пользователь не дал цель и срок'));
});

test('/bookall requires a book or attachment and never sends empty work', () => {
  const { definitions } = setup();
  const { value, sent } = invocation('', []);
  const r = definitions.get('bookhelp').handler(value); // help exists and is harmless
  assert.equal(r.kind, 'success');
  const e = definitions.get('bookall').handler(value);
  assert.equal(e.kind, 'error'); assert.match(e.text, /bookall/); assert.equal(sent.length, 0);
  const { value: v2, sent: s2 } = invocation('', [FILE_BLOCK]);
  const ok = definitions.get('bookall').handler(v2);
  assert.equal(ok.kind, 'success'); assert.equal(s2.length, 1);
});


test('locale meta.detail points to a language-specific one-image overview screenshot for ru/en/zh', () => {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  for (const [lang, folder] of [['ru', ''], ['en', 'en/'], ['zh', 'zh/']]) {
    const loc = JSON.parse(readFileSync(join(root, 'locale', lang + '.json'), 'utf8'));
    assert.equal(loc.meta.detail, 'docs/DETAIL.' + lang + '.md');
    const docPath = join(root, loc.meta.detail);
    assert.ok(existsSync(docPath), 'detail doc ' + loc.meta.detail);
    const doc = readFileSync(docPath, 'utf8').trim();
    assert.equal((doc.match(/^!\[/gm) || []).length, 1, 'exactly one feature image for ' + lang);
    assert.equal(doc.split('\n').filter(Boolean).length, 1, 'detail document is the single image line for ' + lang);
    const src = doc.match(/\]\(([^)]+)\)/)[1];
    assert.equal(src, 'screenshots/' + folder + 'overview.webp');
    assert.ok(existsSync(join(root, 'docs', src)), 'localized screenshot exists: ' + src);
    const readme = readFileSync(join(root, lang === 'ru' ? 'README.md' : 'README.' + lang + '.md'), 'utf8');
    assert.ok(readme.includes('docs/screenshots/' + folder + 'overview.webp'), 'README uses language screenshot for ' + lang);
  }
});
