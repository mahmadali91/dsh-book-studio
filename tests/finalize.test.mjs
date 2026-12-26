import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { scaffoldBook, cardsToCsv } from '../scripts/scaffold.mjs';
import {
  KINDS,
  validateBookHtml,
  validateFlashcardsCsv,
  parseCsv,
  parseCli,
  finalizeFile,
} from '../scripts/finalize.mjs';

async function withTemp(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'book-studio-test-'));
  try { return await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

const TEMPLATE_OPTS = {
  title: 'Книга-пример', author: 'Иван Автор', subtitle: 'Как всё устроено',
  original: 'Example Book', goal: 'сделать 10 дел за неделю',
  force: true,
};

test('scaffold creates every template kind (six materials and overview) and each passes validateBookHtml', async () => {
  await withTemp(async (dir) => {
    for (const kind of KINDS) {
      const r = await scaffoldBook(kind, join(dir, kind + '.html'), TEMPLATE_OPTS);
      const html = await readFile(r.file, 'utf8');
      const csvText = kind === 'flashcards' ? await readFile(r.csv, 'utf8') : undefined;
      const v = validateBookHtml(html, { kind, csvText });
      assert.equal(v.ok, true, kind + ': ' + v.errors.join(' | '));
      assert.ok(!html.includes('{{'), kind + ': all placeholders replaced');
      if (kind === 'mindmap') { assert.equal(v.stats.branches, 6); assert.equal(v.stats.subpoints, 30); assert.equal(v.stats.summaries, 6); assert.equal(v.stats.examples, 6); }
      if (kind === 'comic') assert.equal(v.stats.panels, 5);
      if (kind === 'onepager') assert.equal(v.stats.steps, 6);
      if (kind === 'weekplan') assert.equal(v.stats.stops, 6);
      if (kind === 'flashcards') { assert.equal(v.stats.cards, 30); assert.equal(v.stats.csvRows, 30); assert.equal(r.csv.endsWith('flashcards.csv'), true); assert.match(html, /id="srsReview"/); }
      if (kind === 'quiz') { assert.equal(v.stats.questions, 15); assert.ok(v.stats.options >= 30); }
    }
  });
});

test('validator reports missing document parts, external resources, wrong counts and broken balance', async () => {
  await withTemp(async (dir) => {
    const r = await scaffoldBook('mindmap', join(dir, 'mindmap.html'), TEMPLATE_OPTS);
    const good = await readFile(r.file, 'utf8');
    assert.equal(validateBookHtml(good, { kind: 'mindmap' }).ok, true);

    const noDoctype = good.replace('<!doctype html>', '');
    assert.match(validateBookHtml(noDoctype, { kind: 'mindmap' }).errors.join(' '), /doctype/i);

    const ext = good.replace('</head>', '<link rel="stylesheet" href="https://example.com/a.css"></head>');
    const extErrors = validateBookHtml(ext, { kind: 'mindmap' }).errors.join(' ');
    assert.match(extErrors, /Внешние URL|внешнюю таблицу|внешняя таблица/i);

    const tooFew = good.replace(/class="branch"/g, 'class="node"');
    assert.match(validateBookHtml(tooFew, { kind: 'mindmap' }).errors.join(' '), /5–7 ветвей/);

    const noSummary = good.replace(/class="branch__summary"/g, 'class="branch-summary-missing"');
    assert.match(validateBookHtml(noSummary, { kind: 'mindmap' }).errors.join(' '), /branch__summary/i);

    const threePoints = good.replace(/\s*<li>Тезис четвёртый<\/li>/g, '');
    assert.match(validateBookHtml(threePoints, { kind: 'mindmap' }).errors.join(' '), /5–6 тезисов/);

    const broken = good.replace('</header>', '');
    assert.match(validateBookHtml(broken, { kind: 'mindmap' }).errors.join(' '), /Несбалансированные|обрывается/i);

    const noPrint = good.replace(/@media print[\s\S]*$/, '</style></head><body>' + good.split('<body>')[1]);
    const noPrintResult = validateBookHtml(noPrint, { kind: 'mindmap' });
    assert.ok(noPrintResult.warnings.some(w => w.includes('@media print')) || noPrintResult.errors.length > 0);
  });
});

test('flashcards CSV validation: BOM, header, row count; mismatch with cards is caught', async () => {
  await withTemp(async (dir) => {
    const r = await scaffoldBook('flashcards', join(dir, 'flashcards.html'), TEMPLATE_OPTS);
    const html = await readFile(r.file, 'utf8');
    const csv = await readFile(r.csv, 'utf8');
    assert.equal(validateBookHtml(html, { kind: 'flashcards', csvText: csv }).ok, true);

    const rows = parseCsv(csv);
    assert.equal(rows.length, 31);
    assert.deepEqual(rows[0], ['Front', 'Back']);

    const mismatch = validateBookHtml(html, { kind: 'flashcards', csvText: csv.replace(/\r\n[^\r\n]+\r\n$/, '\r\n') });
    assert.ok(mismatch.errors.some(e => /CSV/.test(e)));

    const noBom = validateFlashcardsCsv(csv.replace(/^\uFEFF/, ''));
    assert.ok(noBom.errors.some(e => /BOM/.test(e)));

    const quoted = validateFlashcardsCsv('\uFEFFFront,Back\r\n"Вопрос, с запятой","Ответ ""в кавычках"""\r\n');
    assert.deepEqual(quoted.errors, []);
    assert.equal(quoted.rows, 1);
  });
});

test('parseCli understands file, kind, width and export switches', () => {
  const p = parseCli(['book-studio/x/mindmap.html', '--kind', 'mindmap', '--width', '1200', '--no-pdf', '--check']);
  assert.equal(p.file, 'book-studio/x/mindmap.html');
  assert.equal(p.opts.kind, 'mindmap');
  assert.equal(p.opts.width, 1200);
  assert.equal(p.opts.pdf, false);
  assert.equal(p.opts.png, true);
  assert.equal(p.opts.check, true);
  const q = parseCli(['--kind=comic', '--no-png', 'file.html']);
  assert.equal(q.opts.kind, 'comic');
  assert.equal(q.opts.png, false);
  assert.equal(q.file, 'file.html');
});

test('finalizeFile resolves relative paths against baseDir and validates without Chrome in export:false mode', async () => {
  await withTemp(async (dir) => {
    const r = await scaffoldBook('weekplan', join(dir, 'weekplan.html'), TEMPLATE_OPTS);
    const res = await finalizeFile('weekplan.html', { baseDir: dir, export: false });
    assert.equal(res.ok, true, res.errors.join(' | '));
    assert.equal(res.kind, 'weekplan');
    assert.equal(res.stats.stops, 6);
    assert.equal(res.file, r.file);
    const bad = await finalizeFile('nope.html', { baseDir: dir, export: false });
    assert.equal(bad.ok, false);
  });
});

test('scaffold refuses to overwrite without force and accepts --cards-like objects through its public function', async () => {
  await withTemp(async (dir) => {
    const target = join(dir, 'flashcards.html');
    await scaffoldBook('flashcards', target, TEMPLATE_OPTS);
    await assert.rejects(() => scaffoldBook('flashcards', target, { ...TEMPLATE_OPTS, force: false }), /уже существует/);
    const cards = Array.from({ length: 12 }, (_, i) => ({ q: 'Q' + i, a: 'A' + i, src: 'Гл. ' + i }));
    const csvPath = join(dir, 'cards.json'); // только для формы данных, не обязательный файл
    const r2 = await scaffoldBook('flashcards', join(dir, 'cards.html'), { ...TEMPLATE_OPTS, cards: undefined });
    assert.equal(r2.cards, 30);
    assert.match(cardsToCsv(cards), /^\uFEFFFront,Back\r\n/);
  });
});


test('quiz validator catches wrong answer indexes, too few questions and missing interactive IDs', async () => {
  await withTemp(async (dir) => {
    const r = await scaffoldBook('quiz', join(dir, 'quiz.html'), TEMPLATE_OPTS);
    let html = await readFile(r.file, 'utf8');
    assert.equal(validateBookHtml(html, { kind: 'quiz' }).ok, true);
    const badAnswer = html.replace(/"answer": 0/, '"answer": 99');
    assert.match(validateBookHtml(badAnswer, { kind: 'quiz' }).errors.join(' '), /answer/);
    const noButton = html.replace('id="checkBtn"', 'id="check-missing"');
    assert.match(validateBookHtml(noButton, { kind: 'quiz' }).errors.join(' '), /#checkBtn/);
    const m = html.match(/var questions = (\[[\s\S]*?\]);/);
    const qs = JSON.parse(m[1]);
    const tooFew = html.replace(m[0], 'var questions = ' + JSON.stringify(qs.slice(0, 3)) + ';');
    assert.match(validateBookHtml(tooFew, { kind: 'quiz' }).errors.join(' '), /10–20/);
    const sameAnswer = html.replace(m[0], 'var questions = ' + JSON.stringify(qs.map(q => ({ ...q, answer: 0 }))) + ';');
    assert.match(validateBookHtml(sameAnswer, { kind: 'quiz' }).errors.join(' '), /одной позиции/);
  });
});

test('SRS blocks are required in the flashcards template', async () => {
  await withTemp(async (dir) => {
    const r = await scaffoldBook('flashcards', join(dir, 'flashcards.html'), TEMPLATE_OPTS);
    const html = await readFile(r.file, 'utf8');
    assert.equal(validateBookHtml(html, { kind: 'flashcards', csvText: await readFile(r.csv, 'utf8') }).ok, true);
    const noSrs = html.replace('id="srsReview"', 'id="srs-missing"');
    assert.match(validateBookHtml(noSrs, { kind: 'flashcards', csvText: await readFile(r.csv, 'utf8') }).errors.join(' '), /srsReview/);
  });
});
