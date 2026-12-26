import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFile(join(root, name), 'utf8');
const require = createRequire(import.meta.url);

test('Book Studio bundles dsh-audiobook 0.8.1 as a runtime dependency with an adapted web client export', async () => {
  const pkg = JSON.parse(await read('package.json'));
  assert.equal(pkg.dependencies['dsh-audiobook'], '0.8.1');
  assert.equal(pkg.exports['./client'], './client.js');
  assert.equal(pkg.dsh.client.platform, 'web');
  assert.ok(pkg.files.includes('client.js'));
  assert.ok(pkg.files.includes('docs'));
  const own = require.resolve('dsh-audiobook/package.json');
  const upstream = JSON.parse(await readFile(own, 'utf8'));
  assert.equal(upstream.version, '0.8.1');
  assert.match(upstream.description, /audiobook/i);
  assert.equal(upstream.license, 'MIT');
});

test('Book Studio host apply starts the full upstream audiobook plugin when the real DSH ctx has inject', async () => {
  const { apply } = await import('../index.js');
  const upstream = await import('dsh-audiobook');
  assert.equal(upstream.PREFIX, '/api-dsh-audiobook');
  assert.equal(typeof upstream.apply, 'function');
  const source = await read('index.js');
  assert.match(source, /import \{ apply as applyAudiobook \} from 'dsh-audiobook'/);
  assert.match(source, /if \(ctx && typeof ctx\.inject === 'function'\)[\s\S]{0,220}applyAudiobook\(ctx,/);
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

test('embedded audiobook UI uses the Book Studio module id, keeps audiobook endpoints, and carries MIT attribution', async () => {
  const client = await read('client.js');
  assert.match(client, /window\.__ModuleLoader__\.load\(\{\s*id: 'dsh-book-studio'/);
  assert.match(client, /module\.exports = \{ name: 'dsh-book-studio', inject: \['slots'\], apply \}/);
  assert.match(client, /const PANEL = '\/api-dsh-audiobook\/panel'/);
  assert.match(client, /sidebar\.right\.pane\.tab/);
  assert.match(client, /settings\.section/);
  assert.match(client, /Adapted from dsh-audiobook 0\.8\.1/);
  assert.match(client, /Обновляется вместе с Book Studio/);
  assert.ok(!client.includes("api('update'"), 'no self-update of upstream audiobook');
  assert.ok(!client.includes("api('uninstall'"), 'no self-uninstall of upstream audiobook');
  const notice = await read('docs/THIRD-PARTY.md');
  assert.match(notice, /dsh-audiobook 0\.8\.1/);
  assert.match(notice, /AIcivilization/);
  assert.match(notice, /MIT/);
  const license = await read('docs/licenses/dsh-audiobook.txt');
  assert.match(license, /MIT License/);
  assert.match(license, /Copyright \(c\) 2026 AIcivilization/);
  assert.equal(license.trim(), (await readFile(join(dirname(require.resolve('dsh-audiobook/package.json')), 'LICENSE'), 'utf8')).trim());
});
