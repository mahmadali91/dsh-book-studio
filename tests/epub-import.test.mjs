import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, stat, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { importEpub, parseEpubImportCli, htmlToText } from '../scripts/epub-import.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const FIXTURE = join(HERE, 'fixtures', 'formulas.epub');

async function withTemp(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'book-studio-epub-test-'));
  try { return await fn(dir); } finally { await rm(dir, { recursive: true, force: true }); }
}

test('epub-import CLI parser accepts file, out dir, force/json/no-gallery', () => {
  const a = parseEpubImportCli(['book.epub', '--out', 'book-studio/x/source', '--force', '--json', '--no-gallery']);
  assert.equal(a.file, 'book.epub'); assert.equal(a.outDir, 'book-studio/x/source');
  assert.equal(a.force, true); assert.equal(a.json, true); assert.equal(a.gallery, false);
  assert.throws(() => parseEpubImportCli(['book.epub', '--bogus']), /Неизвестная опция/);
});

test('htmlToText strips markup and keeps readable paragraphs', () => {
  const text = htmlToText('<head><style>x{}</style></head><body><h1>Заголовок</h1><p>Первый &amp; второй.</p><script>alert(1)</script><ul><li>Пункт</li></ul></body>');
  assert.match(text, /Заголовок/); assert.match(text, /Первый & второй/); assert.match(text, /- Пункт/); assert.doesNotMatch(text, /alert|style/);
});

test('epub2 import extracts metadata, TOC, chapters, MathML formulas, inline SVG, images and gallery', async () => {
  await withTemp(async (dir) => {
    const out = join(dir, 'source');
    const r = await importEpub(FIXTURE, { outDir: out });
    assert.equal(r.ok, true);
    assert.equal(r.counts.chapters, 2);
    assert.equal(r.counts.formulas, 2);
    assert.equal(r.counts.diagrams, 1);
    assert.equal(r.counts.images, 2);
    assert.equal(r.metadata.title, 'Формулы и диаграммы');
    assert.equal(r.metadata.author, 'Анна Примерова');
    assert.equal(r.metadata.language, 'ru');
    assert.equal(r.tocEntries, 3);
    assert.equal(r.gallery, 'visuals.html');

    const metadata = JSON.parse(await readFile(join(out, 'metadata.json'), 'utf8'));
    assert.equal(metadata.publisher, undefined); // not invented
    assert.equal(metadata.description, 'Книга с формулой, диаграммой и графиком.');
    const toc = JSON.parse(await readFile(join(out, 'toc.json'), 'utf8'));
    assert.equal(toc.length, 3); assert.equal(toc[1].level, 1); assert.match(toc[1].href, /#area$/);
    const rawMeta = JSON.parse(await readFile(join(out, 'metadata.raw.json'), 'utf8'));
    assert.ok(rawMeta['dc:title']);

    const visuals = JSON.parse(await readFile(join(out, 'visuals.json'), 'utf8'));
    assert.deepEqual(visuals.counts, r.counts);
    assert.equal(visuals.formulas[0].id, 'F-001');
    assert.equal(visuals.formulas[0].display, true);
    assert.match(visuals.formulas[0].text, /S.*π/);
    assert.match(visuals.formulas[0].context, /Площадь круга/);
    assert.equal(visuals.formulas[1].display, false);
    assert.equal(visuals.diagrams[0].title, 'Столбцы');
    assert.match(visuals.diagrams[0].svg, /<rect/);
    assert.equal(visuals.images[0].alt, 'Схема площади круга');
    assert.equal(visuals.images[0].occurrences[0].chapter, 1);
    assert.equal(visuals.images[1].occurrences[0].chapter, 2);
    assert.ok(visuals.images[1].bytes > 5000, 'revenue chart must be a real, non-blank test image');

    const txt1 = await readFile(join(out, 'chapters', '01.txt'), 'utf8');
    const txt2 = await readFile(join(out, 'chapters', '02.txt'), 'utf8');
    assert.ok(txt1.includes('[[Формула F-001]]')); assert.ok(txt1.includes('[[Иллюстрация I-001: Схема площади круга]]'));
    assert.ok(txt2.includes('[[Диаграмма D-001: Столбцы]]'));
    assert.ok((await stat(join(out, 'assets', 'diagrams', 'D-001.svg'))).size > 40);
    assert.ok((await stat(join(out, 'assets', 'images', 'I-001.svg'))).size > 40);
    assert.ok((await stat(join(out, 'chapters', '01.html'))).size > 40);
    const gallery = await readFile(join(out, 'visuals.html'), 'utf8');
    assert.ok(gallery.includes('F-001')); assert.ok(gallery.includes('<math')); assert.ok(gallery.includes('Столбцы')); assert.ok(gallery.includes('data:image/svg+xml;base64'));
  });
});

test('epub-import refuses a non-empty out dir without force and supports --no-gallery', async () => {
  await withTemp(async (dir) => {
    const out = join(dir, 'source');
    await importEpub(FIXTURE, { outDir: out, gallery: false });
    await assert.rejects(() => importEpub(FIXTURE, { outDir: out }), /уже не пуста/);
    await assert.rejects(() => readFile(join(out, 'visuals.html'), 'utf8'));
    const again = await importEpub(FIXTURE, { outDir: out, force: true, gallery: true });
    assert.equal(again.ok, true);
    await readFile(join(out, 'visuals.html'), 'utf8');
  });
});
