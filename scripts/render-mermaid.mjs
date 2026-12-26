#!/usr/bin/env node
/**
 * book-studio render-mermaid — локально отрисовать Mermaid из Markdown/.mmd
 * в SVG и PNG через уже установленный Chrome и вендоренный mermaid.min.js.
 * Никаких API-ключей и сетевых запросов.
 *
 *   node scripts/render-mermaid.mjs <map.md|diagram.mmd> [--out <папка>] [--name map]
 *        [--width 1400] [--no-png] [--no-svg] [--json]
 */

import { readFile, writeFile, mkdtemp, rm, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, extname, basename, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';

import { findChrome, getFreePort, waitForDevtools } from './finalize.mjs';

export const MERMAID_JS = fileURLToPath(new URL('../vendor/mermaid/mermaid.min.js', import.meta.url));

export function extractMermaidBlocks(text) {
  const blocks = [];
  const re = /```mermaid[^\n]*\r?\n([\s\S]*?)\r?\n```/gi;
  let m;
  while ((m = re.exec(String(text))) !== null) {
    const code = m[1].trim();
    if (code) blocks.push(code);
  }
  return blocks;
}

export function getMermaidSource(text, inputPath) {
  const ext = extname(String(inputPath || '')).toLowerCase();
  if (ext === '.md' || ext === '.markdown') {
    const blocks = extractMermaidBlocks(text);
    if (!blocks.length) throw new Error('В файле нет блока с языком mermaid (ожидается ```mermaid ... ```).');
    return { source: blocks[0], blocks: blocks.length };
  }
  const source = String(text).trim();
  if (!source) throw new Error('Пустой файл Mermaid.');
  return { source, blocks: 1 };
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function chromeHtml(source, width) {
  return [
    '<!doctype html>',
    '<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Mermaid — Книжная мастерская</title>',
    '<style>',
    '* { box-sizing: border-box; }',
    'html, body { margin: 0; background: #f6f1e7; color: #172a33; font-family: Georgia, "Times New Roman", serif; }',
    'body { padding: 34px 40px 38px; }',
    '#out { width: 100%; max-width: ' + (width - 80) + 'px; margin: 0 auto; }',
    '#out svg { display: block; width: 100% !important; max-width: 100% !important; height: auto !important; }',
    '#error { white-space: pre-wrap; padding: 16px; background: #fff1ed; border: 1px solid #c45b47; border-radius: 8px; font: 14px/1.4 system-ui, sans-serif; color: #702414; }',
    '</style></head><body>',
    '<main id="out"><pre id="src" class="mermaid">' + escapeHtml(source) + '</pre></main>',
    '<pre id="error" hidden></pre>',
    '<script src="' + pathToFileURL(MERMAID_JS).href + '"></script>',
    '<script>',
    'window.__bookStudioMermaid = (async function () {',
    '  try {',
    '    if (!window.mermaid) throw new Error("Не загрузился локальный mermaid.min.js");',
    '    window.mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "base", themeVariables: {',
    '      fontFamily: "Georgia, Times New Roman, serif", fontSize: "16px",',
    '      primaryColor: "#f6f1e7", primaryTextColor: "#172a33", primaryBorderColor: "#0f766e",',
    '      lineColor: "#0f766e", secondaryColor: "#e9f2ef", tertiaryColor: "#fff9ee",',
    '      clusterBkg: "#ffffff", clusterBorder: "#bed4ce", edgeLabelBackground: "#ffffff"',
    '    } });',
    '    var code = document.getElementById("src").textContent;',
    '    var rendered = await window.mermaid.render("bookStudioDiagram", code);',
    '    document.getElementById("out").innerHTML = rendered.svg;',
    '    var svg = document.querySelector("#out svg");',
    '    if (!svg) throw new Error("Mermaid не создал SVG.");',
    '    svg.setAttribute("role", "img");',
    '    if (document.fonts && document.fonts.ready) await document.fonts.ready;',
    '    return JSON.stringify({ ok: true, svg: svg.outerHTML });',
    '  } catch (e) {',
    '    var err = document.getElementById("error"); err.hidden = false; err.textContent = String(e && e.stack || e);',
    '    return JSON.stringify({ ok: false, error: String(e && e.message || e) });',
    '  }',
    '})();',
    '</script></body></html>',
  ].join('\n');
}

/** Отрисовать Mermaid из файла. Возвращает пути к SVG/PNG и размеры. */
export async function renderMermaidFile(inputPath, opts = {}) {
  const abs = resolve(opts.baseDir || process.cwd(), String(inputPath || ''));
  const raw = await readFile(abs, 'utf8');
  const { source, blocks } = getMermaidSource(raw, abs);
  if (opts.check) {
    // Проверку делает сам Mermaid в браузере ниже; файлы не пишем.
  }
  const chrome = findChrome();
  if (!chrome) throw new Error('Не найден Google Chrome/Chromium. Установите Chrome или задайте BOOK_STUDIO_CHROME=/путь/к/браузеру.');
  if (typeof WebSocket === 'undefined') throw new Error('Нужен Node.js 22+ (встроенный WebSocket).');
  const width = Math.max(480, Number(opts.width) || 1400);
  const wantSvg = opts.svg !== false && !opts.check;
  const wantPng = opts.png !== false && !opts.check;
  const outDir = opts.outDir ? resolve(opts.baseDir || process.cwd(), String(opts.outDir)) : dirname(abs);
  if (!opts.check) await mkdir(outDir, { recursive: true });
  const name = opts.name || basename(abs, extname(abs));
  const port = await getFreePort();
  const profile = await mkdtemp(join(tmpdir(), 'book-studio-mermaid-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--hide-scrollbars', '--remote-debugging-port=' + port, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  let ws;
  try {
    const deadline = Date.now() + 20000;
    const tabs = await waitForDevtools(port, deadline);
    const target = tabs.find(t => t.type === 'page') || tabs[0];
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('Не удалось подключиться к Chrome DevTools.')); });
    let id = 0; const pending = new Map();
    ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
    const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
    const evaluate = async (expression, awaitPromise = false) => { const out = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise }); if (out.exceptionDetails) throw new Error(out.exceptionDetails.text || 'Ошибка выполнения в браузере'); return out.result.value; };
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false });
    const tmpDir = await mkdtemp(join(tmpdir(), 'book-studio-mermaid-page-'));
    try {
      const htmlPath = join(tmpDir, 'diagram.html');
      await writeFile(htmlPath, chromeHtml(source, width), 'utf8');
      await send('Page.navigate', { url: pathToFileURL(htmlPath).href });
      const loadDeadline = Date.now() + 20000;
      while (Date.now() < loadDeadline) {
        try { if (await evaluate('document.readyState') === 'complete') break; } catch {}
        await sleep(120);
      }
      await sleep(250);
      let rendered;
      try { rendered = await evaluate('window.__bookStudioMermaid', true); }
      catch (e) { throw new Error('Не удалось выполнить Mermaid в браузере: ' + e.message); }
      if (!rendered) throw new Error('Mermaid не вернул результат.');
      let info; try { info = JSON.parse(rendered); } catch { throw new Error('Некорректный ответ Mermaid.'); }
      if (!info.ok) throw new Error('Mermaid: ' + (info.error || 'не удалось построить схему'));
      await sleep(200);
      const metrics = JSON.parse(await evaluate('JSON.stringify({sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,iw:innerWidth,ih:innerHeight})'));
      if (opts.check) return { ok: true, file: abs, source, blocks, width: metrics.sw, height: metrics.sh, checked: true };
      const result = { ok: true, file: abs, source, blocks, width: metrics.sw, height: metrics.sh, svgPath: null, pngPath: null };
      if (wantSvg) {
        const svgPath = join(outDir, name + '.svg');
        await writeFile(svgPath, '<?xml version="1.0" encoding="UTF-8"?>\n' + info.svg + '\n', 'utf8');
        result.svgPath = svgPath;
      }
      if (wantPng) {
        const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.max(metrics.sw, metrics.iw), height: metrics.sh, scale: 1 } });
        const pngPath = join(outDir, name + '.png');
        await writeFile(pngPath, Buffer.from(shot.data, 'base64'));
        result.pngPath = pngPath;
      }
      return result;
    } finally {
      await rm(tmpDir, { recursive: true, force: true }).catch(() => {});
    }
  } finally {
    try { if (ws) ws.close(); } catch {}
    try { proc.kill('SIGTERM'); } catch {}
    await sleep(150);
    try { proc.kill('SIGKILL'); } catch {}
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}

const HELP = [
  'book-studio render-mermaid — Mermaid → SVG/PNG локально, без API',
  '',
  '  node scripts/render-mermaid.mjs <map.md|diagram.mmd> [--out <папка>] [--name <имя>] [--width 1400]',
  '        [--no-png] [--no-svg] [--json] [--help]',
  '',
  'Из Markdown берётся первый блок ```mermaid ... ```. Нужен Chrome/Chromium.',
  'Выход: <имя>.svg и <имя>.png рядом с файлом (или в --out).',
].join('\n');

export function parseRenderCli(argv) {
  const out = { input: '', opts: { svg: true, png: true, width: 1400 }, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--json') out.json = true;
    else if (a === '--no-png') out.opts.png = false;
    else if (a === '--no-svg') out.opts.svg = false;
    else if (a === '--out') out.opts.outDir = argv[++i];
    else if (a === '--name') out.opts.name = argv[++i];
    else if (a === '--width') out.opts.width = Number(argv[++i]);
    else if (a === '--check') out.opts.check = true;
    else if (a.startsWith('-')) throw new Error('Неизвестная опция: ' + a);
    else if (!out.input) out.input = a;
    else throw new Error('Лишний аргумент: ' + a);
  }
  return out;
}

async function main() {
  let a;
  try { a = parseRenderCli(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n\n' + HELP); process.exitCode = 2; return; }
  if (a.help || !a.input) { console.log(HELP); process.exitCode = a.help ? 0 : 2; return; }
  if (!Number.isFinite(a.opts.width) || a.opts.width < 480) { console.error('--width должен быть числом от 480.'); process.exitCode = 2; return; }
  try {
    const r = await renderMermaidFile(a.input, a.opts);
    if (a.json) console.log(JSON.stringify(r, null, 2));
    else {
      console.log('book-studio · mermaid · ' + r.file);
      console.log('  ' + r.width + '×' + r.height + ' px · строк исходника: ' + r.source.split(/\r?\n/).length + (r.blocks > 1 ? ' · найдено блоков: ' + r.blocks + ', отрисован первый' : ''));
      if (r.checked) console.log('  ✓ Mermaid успешно разобран (проверка, файлы не записаны)');
      if (r.svgPath) console.log('  SVG: ' + r.svgPath);
      if (r.pngPath) console.log('  PNG: ' + r.pngPath);
      if (!r.checked) console.log('\nГотово.');
    }
  } catch (e) { console.error('book-studio render-mermaid: ' + (e && e.message || e)); process.exitCode = 1; }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
