import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_WEB, normalizeCustom } from '../vendor/dsh-audiobook/lib/custom.js';
import { SOURCES, DOWNLOADABLE_SOURCES, WIKISOURCE_LANGS, wikisourceLangsFor, parseOpenLibrary, parseGutenbergOpds, parseWikisourceSearch } from '../vendor/dsh-audiobook/lib/sources.js';
import { EDGE_VOICES } from '../vendor/dsh-audiobook/lib/edge.js';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = name => readFile(join(root, name), 'utf8');

test('default outbound search links are global: engines plus book catalogs, not China-only', () => {
  const ids = DEFAULT_WEB.map(x => x.id);
  for (const id of ['google','bing','duckduckgo','yandex','brave','googlebooks','openlibrary','worldcat','goodreads','gutenberg-web','ia-web','wikisource-web','baidu','douban','weread']) assert.ok(ids.includes(id), 'missing default link ' + id);
  const byId = Object.fromEntries(DEFAULT_WEB.map(x => [x.id, x]));
  assert.match(byId.google.url, /^https:\/\/www\.google\.com\/search\?q=\{q\}$/);
  assert.match(byId.bing.url, /^https:\/\/www\.bing\.com\/search\?q=\{q\}$/);
  assert.match(byId.yandex.url, /^https:\/\/yandex\.(ru|com)\/search\/\?/);
  assert.match(byId.googlebooks.url, /tbm=bks/);
  assert.match(byId.openlibrary.url, /^https:\/\/openlibrary\.org\/search\?q=\{q\}$/);
  assert.ok(DEFAULT_WEB.length <= 20, 'defaults fit normalizeCustom limit');
  assert.equal(normalizeCustom(DEFAULT_WEB).length, DEFAULT_WEB.length);
  assert.ok(!DEFAULT_WEB.some(x => /cn\.bing\.com/.test(x.url)), 'Bing default is the global endpoint');
  for (const x of DEFAULT_WEB) assert.ok(x.name && x.url.includes('{q}'), x.id + ' is usable');
});

test('book-source registry spans world languages and marks catalog-only discovery sources', () => {
  for (const code of ['en','ru','uk','de','fr','es','it','pt','pl','nl','sv','zh','ja','ko','ar','he','fa']) {
    assert.ok(WIKISOURCE_LANGS[code], 'Wikisource language ' + code);
    assert.ok(SOURCES['wikisource-' + code], 'downloadable Wikisource source ' + code);
    assert.ok(DOWNLOADABLE_SOURCES['wikisource-' + code]);
  }
  assert.ok(SOURCES.openlibrary && SOURCES.openlibrary.catalogOnly);
  assert.equal(DOWNLOADABLE_SOURCES.openlibrary, undefined);
  assert.ok(DOWNLOADABLE_SOURCES.gutenberg && DOWNLOADABLE_SOURCES.archive && DOWNLOADABLE_SOURCES.standardebooks);
  for (const x of Object.values(SOURCES)) assert.ok(x.label && !/[\u3400-\u9fff]/.test(x.label), 'source labels are language-neutral');
});

test('Wikisource search fan-out follows query script and UI language', () => {
  const ru = wikisourceLangsFor('Преступление и наказание', 'ru');
  assert.ok(ru.includes('ru') && ru.includes('uk'));
  const zh = wikisourceLangsFor('红楼梦', 'zh');
  assert.ok(zh.includes('zh'));
  assert.ok(!zh.includes('de'));
  const ja = wikisourceLangsFor('吾輩は猫である', 'ru');
  assert.ok(ja.includes('ja') && ja.includes('ru'));
  const en = wikisourceLangsFor('War and Peace', 'ru');
  for (const code of ['en','de','fr','es','ru']) assert.ok(en.includes(code), 'Latin query fans out to ' + code);
  const pl = wikisourceLangsFor('Pan Tadeusz — księga pierwsza', 'en');
  assert.ok(pl.includes('pl'));
  const fallback = wikisourceLangsFor('...', 'xx');
  assert.deepEqual(fallback, ['en']);
});

test('new parsers map languages and identify Open Library as catalog-only', () => {
  const pg = parseGutenbergOpds('<feed><entry><id>https://www.gutenberg.org/ebooks/986.opds</id><title>Война и мир (Russian)</title><content>Leo Tolstoy</content></entry></feed>');
  assert.equal(pg[0].title, 'Война и мир');
  assert.equal(pg[0].lang, 'ru');
  assert.equal(pg[0].snippet, 'Russian');
  const ws = parseWikisourceSearch({ query: { search: [{ title: 'Война и мир', snippet: '<span>роман</span>' }, { title: 'Война и мир/Том 1', snippet: 'x' }] } }, 'wikisource-ru');
  assert.equal(ws.length, 1);
  assert.equal(ws[0].lang, 'ru');
  assert.match(ws[0].link, /^https:\/\/ru\.wikisource\.org\/wiki\//);
  const ol = parseOpenLibrary({ docs: [{ key: '/works/OL1W', title: 'War and Peace', author_name: ['Leo Tolstoy'], language: ['rus'], first_publish_year: 1869 }, { key: '', title: 'broken' }] });
  assert.equal(ol.length, 1);
  assert.equal(ol[0].source, 'openlibrary');
  assert.equal(ol[0].lang, 'ru');
  assert.equal(ol[0].catalogOnly, true);
  assert.equal(ol[0].link, 'https://openlibrary.org/works/OL1W');
});

test('voice defaults are multilingual: no Chinese-only default, new Edge voices and exporters pick by book language', async () => {
  const langs = new Set(EDGE_VOICES.map(v => v.lang));
  for (const l of ['zh','en','ru','uk','de','fr','es','it','pt','pl','ja','ko','nl','sv']) assert.ok(langs.has(l), 'Edge voice language ' + l);
  for (const id of ['ru-RU-DmitryNeural','ru-RU-SvetlanaNeural','uk-UA-OstapNeural','de-DE-ChristophNeural','fr-FR-YvesNeural','es-ES-AlvaroNeural','it-IT-DiegoNeural','pt-BR-AntonioNeural','pl-PL-MarekNeural','nl-NL-MaartenNeural','sv-SE-MattiasNeural','ja-JP-NanamiNeural','ko-KR-SunHiNeural']) assert.ok(EDGE_VOICES.some(v => v.id === id), 'missing voice ' + id);
  assert.ok(EDGE_VOICES.every(v => !/[\u3400-\u9fff]/.test(v.label)), 'voice labels are readable without Chinese translation');
  const store = await read('vendor/dsh-audiobook/lib/store.js');
  assert.match(store, /voices: \{ browser: '', edge: '', kokoro: 'f01'/ , 'empty edge default allows per-book choice');
  const panel = await read('vendor/dsh-audiobook/web/panel.js');
  assert.match(panel, /ru-RU-DmitryNeural/);
  assert.match(panel, /uk-UA-OstapNeural/);
  assert.match(panel, /function bookLang\(\)/);
  assert.match(panel, /\[\\u0400-\\u04ff\]\/\.test\(sample\)/);
  assert.match(panel, /EDGE_DEFAULT_BY_LANG\[bookLang\(\)\]/);
  assert.match(panel, /bookLangName\(lang\)/);
  const exp = await read('vendor/dsh-audiobook/web/export.js');
  assert.match(exp, /d\.bookLang \? d\.bookLang\(\) : 'en'/);
  assert.match(exp, /voices\.edge\.voices/);
});
