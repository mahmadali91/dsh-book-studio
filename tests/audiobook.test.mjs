import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFile(join(root, name), 'utf8');
const require = createRequire(import.meta.url);

test('Book Studio vendors dsh-audiobook 0.8.1 with its runtime deps and an adapted localized client export', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.dependencies['dsh-audiobook'], undefined);
  assert.equal(pkg.dependencies['sherpa-onnx-node'], '1.13.8');
  assert.equal(pkg.dependencies['unpdf'], '1.9.1');
  assert.ok(pkg.files.includes('vendor'));
  assert.equal(pkg.exports['./client'], './client.js');
  assert.equal(pkg.dsh.client.platform, 'web');
  assert.ok(pkg.files.includes('client.js'));
  assert.ok(pkg.files.includes('docs'));
  const upstream = JSON.parse(await read('vendor/dsh-audiobook/package.json'));
  assert.equal(upstream.name, 'dsh-audiobook');
  assert.equal(upstream.version, '0.8.1');
  assert.equal(upstream.license, 'MIT');
  assert.ok((await read('vendor/dsh-audiobook/LICENSE')).includes('Copyright (c) 2026 AIcivilization'));
  assert.equal((await read('vendor/dsh-audiobook/web/i18n-data.js')).includes('__AUDIOBOOK_I18N__'), true);
});

test('Book Studio host apply starts the full vendored audiobook plugin when the real DSH ctx has inject', async () => {
  const { apply } = await import('../index.js');
  const upstream = await import('../vendor/dsh-audiobook/plugin/index.js');
  assert.equal(upstream.PREFIX, '/api-dsh-audiobook');
  assert.equal(typeof upstream.apply, 'function');
  const source = await read('index.js');
  assert.match(source, /import \{ apply as applyAudiobook \} from '\.\/vendor\/dsh-audiobook\/plugin\/index\.js'/);
  assert.match(source, /if \(ctx && typeof ctx\.inject === 'function'\)[\s\S]{0,220}applyAudiobook\(ctx,/);
  const host = await read('vendor/dsh-audiobook/plugin/index.js');
  assert.ok(!host.includes('createManager('), 'embedded host must not self-manage upstream package');
  assert.ok(!host.includes("inject(['pluginManager']"), 'embedded host must not register pluginManager self-update controls');
  // A fake ctx without inject keeps the existing command-only unit tests working.
  let called = 0;
  const ctx = {
    commands: { register() { called++; return () => {}; } },
    effect(fn) { return fn(); },
  };
  apply(ctx);
  assert.ok(called > 5, 'Book Studio commands are registered');
  // With inject present, the apply function must reach upstream dsh-audiobook.apply.
  const sentinel = new Error('audiobook apply reached');
  const realish = { ...ctx, inject() { throw sentinel; } };
  assert.throws(() => apply(realish), sentinel, 'upstream apply is invoked from our apply');
});

test('manifest declares compatibility with the running DSH 0.4 line everywhere', async () => {
  const pkg = JSON.parse(await read('package.json'));
  const lock = JSON.parse(await read('package-lock.json'));
  assert.equal(pkg.version, '4.2.1');
  assert.equal(pkg.engines.dsh, '^0.4.0-rc.1');
  assert.equal(lock.version, '4.2.1');
  assert.equal(lock.packages[''].version, '4.2.1');
  assert.equal(lock.packages[''].engines.dsh, '^0.4.0-rc.1');
  for (const name of ['README.md', 'README.en.md', 'README.zh.md']) {
    const text = await read(name);
    assert.match(text, /4\.2\.1/);
    assert.match(text, /0\.4\.0-rc\.1/);
    assert.ok(!/0\.3\.0-rc\.5/.test(text), name + ' must not claim the old DSH test baseline');
  }
});

test('AI notes and discussions follow the UI language end to end', async () => {
  const { promptLanguage } = await import('../vendor/dsh-audiobook/lib/notes.js');
  assert.equal(promptLanguage('ru-RU'), '俄语');
  assert.equal(promptLanguage('en'), '英语');
  assert.equal(promptLanguage('zh-CN'), '中文');
  assert.equal(promptLanguage(undefined), '中文');
  const notes = await read('vendor/dsh-audiobook/lib/notes.js');
  assert.match(notes, /askSystem\(spoilers, lang\)/);
  assert.match(notes, /writeReview\(llm, id, lang = 'zh'\)/);
  assert.match(notes, /reflect\(llm, \{ days = 30, lang = 'zh' \} = \{\}\)/);
  assert.match(notes, /titleNotes\(llm, id, only, lang = 'zh'\)/);
  assert.match(notes, /保持第一人称和用户原话的语言，不要翻译/);
  const panel = await read('vendor/dsh-audiobook/web/panel.js');
  assert.match(panel, /'x-audiobook-lang': window\.__AUDIOBOOK_LANG__/);
  const server = await read('vendor/dsh-audiobook/lib/server.js');
  assert.match(server, /req\.headers\['x-audiobook-lang'\]/);
  assert.match(server, /ask\(model\(\), checkId\(body\.id\), \{[^\n]*lang: uiLang/);
  assert.match(server, /writeReview\(model\(\), checkId\(body\.id\), uiLang\)/);
  assert.match(server, /reflect\(model\(\), \{ days: Number\(body\.days\) \|\| 0, lang: uiLang \}\)/);
});

test('embedded audiobook UI uses the Book Studio module id, keeps audiobook endpoints, and carries MIT attribution', async () => {
  const client = await read('client.js');
  assert.match(client, /window\.__ModuleLoader__\.load\(\{\s*id: 'dsh-book-studio'/);
  assert.match(client, /module\.exports = \{ name: 'dsh-book-studio', inject: \['slots', 'locale'\], apply \}/);
  assert.match(client, /const PANEL = '\/api-dsh-audiobook\/panel'/);
  assert.match(client, /sidebar\.right\.pane\.tab/);
  assert.match(client, /settings\.section/);
  assert.match(client, /Adapted from dsh-audiobook 0\.8\.1/);
  assert.match(client, /Обновляется вместе с Book Studio/);
  assert.ok(!client.includes("api('update'"), 'no self-update of upstream audiobook');
  assert.ok(!client.includes("api('uninstall'"), 'no self-uninstall of upstream audiobook');
  assert.match(client, /const STR = \{\s+ru: \{/);
  assert.match(client, /en: \{\s+tab: 'Audiobooks'/);
  assert.match(client, /zh: \{\s+tab: '搜书听'/);
  assert.match(client, /useSyncExternalStore/);
  assert.match(client, /PANEL \+ '\?lang=' \+ encodeURIComponent\(lang\)/);
  assert.match(client, /inject: \['slots', 'locale'\]/);
  const notice = await read('docs/THIRD-PARTY.md');
  assert.match(notice, /dsh-audiobook 0\.8\.1/);
  assert.match(notice, /AIcivilization/);
  assert.match(notice, /MIT/);
  const license = await read('docs/licenses/dsh-audiobook.txt');
  assert.match(license, /MIT License/);
  assert.match(license, /Copyright \(c\) 2026 AIcivilization/);
  assert.equal(license.trim(), (await read('vendor/dsh-audiobook/LICENSE')).trim());
});

test('audiobook web panel is language-aware and protects book content from translation', async () => {
  const html = await read('vendor/dsh-audiobook/web/panel.html');
  assert.ok(html.indexOf('i18n-data.js') < html.indexOf('i18n.js'));
  assert.ok(html.indexOf('i18n.js') < html.indexOf('panel.js'));
  const runtime = await read('vendor/dsh-audiobook/web/i18n.js');
  assert.match(runtime, /__AUDIOBOOK_LANG__/);
  assert.match(runtime, /#reader, \.chapter-title, \.bubble, \.note-text/);
  assert.match(runtime, /function maskData\(raw\)/);
  assert.match(runtime, /remember\(raw\)/);
  assert.match(runtime, /phraseReplace\(masked\.text\)/);
  assert.match(runtime, /audiobook-i18n-ready/);
  const server = await read('vendor/dsh-audiobook/lib/server.js');
  assert.match(server, /'\/i18n\.js': \['web\/i18n\.js'/);
  assert.match(server, /'\/i18n-data\.js': \['web\/i18n-data\.js'/);
  const talk = await read('vendor/dsh-audiobook/web/talk.js');
  assert.match(talk, /__AUDIOBOOK_LANG__/);
  assert.match(talk, /Intl\.DateTimeFormat/);
  const panel = await read('vendor/dsh-audiobook/web/panel.js');
  assert.match(panel, /Intl\.RelativeTimeFormat/);
  const text = await read('vendor/dsh-audiobook/web/i18n-data.js');
  assert.ok(text.startsWith('window.__AUDIOBOOK_I18N__ = '));
  const dict = JSON.parse(text.replace(/^window\.__AUDIOBOOK_I18N__ = /, '').replace(/;\s*$/, ''));
  assert.ok(Object.keys(dict.ru).length >= 800);
  assert.ok(Object.keys(dict.en).length >= 800);
  assert.equal(Object.keys(dict.ru).length, Object.keys(dict.en).length);
  assert.ok(!Object.values(dict.ru).some(v => /[\u3400-\u9fff]/.test(v)), 'Russian dictionary has no Han values');
  const enHan = Object.entries(dict.en).filter(([, v]) => /[\u3400-\u9fff]/.test(v));
  assert.deepEqual(enHan.map(([k]) => k), ['灵小雅'], 'only the Ming voice id keeps its Chinese name');
  assert.match(dict.ru['搜索'], /[\u0400-\u04ff]/);
  assert.equal(dict.en['搜索'], 'Search');
  assert.ok(dict.ru['没有这本书'] && dict.en['没有这本书']);
  assert.match(dict.ru['一条心得'], /[\u0400-\u04ff]/);
  assert.match(dict.ru['未分章'], /[\u0400-\u04ff]/);
});

test('audiobook DSH client registers ru/en/zh dictionaries and follows the active DSH locale', async () => {
  const client = await read('client.js');
  assert.match(client, /normalizeLang\(value\)/);
  assert.match(client, /const STR = \{\s+ru: \{/);
  assert.match(client, /en: \{\s+tab: 'Audiobooks'/);
  assert.match(client, /zh: \{\s+tab: '搜书听'/);
  assert.match(client, /localeService\.getSnapshot\(\)\.active/);
  assert.match(client, /localeService\.subscribe\(onChange\)/);
  assert.match(client, /useSyncExternalStore\(subscribeLocale, readLang, readLang\)/);
  assert.match(client, /PANEL \+ '\?lang=' \+ encodeURIComponent\(lang\)/);
  assert.match(client, /src: panelUrl\(lang\)/);
  assert.match(client, /h\('iframe', \{[\s\S]{0,220}title: T\.tab/);
  assert.match(client, /module\.exports = \{ name: 'dsh-book-studio', inject: \['slots', 'locale'\], apply \}/);
  assert.match(client, /'Аудиокниги'/);
  assert.match(client, /'Audiobooks'/);
  assert.match(client, /'搜书听'/);
  assert.ok(!/title: \(\) => '搜书听'/.test(client), 'sidebar title is not hard-coded Chinese');
  assert.ok(!/label: \(\) => '搜书听'/.test(client), 'settings label is not hard-coded Chinese');
});
