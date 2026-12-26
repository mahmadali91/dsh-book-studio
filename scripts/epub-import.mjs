#!/usr/bin/env node
/**
 * book-studio epub-import — детерминированный импорт EPUB через epub2.
 * Достаёт метаданные, оглавление, главы, изображения, формулы MathML,
 * встроенные SVG-диаграммы и делает самодостаточную галерею visuals.html.
 *
 *   node scripts/epub-import.mjs <book.epub> --out book-studio/<slug>/source [--force] [--json] [--no-gallery]
 */

import { EPub, SYMBOL_RAW_DATA } from 'epub2';
import { readFile, writeFile, mkdir, rm, stat } from 'node:fs/promises';
import { resolve, dirname, basename, extname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

export const EPUB_IMPORT_VERSION = '1.0';
const MIME_EXT = {
  'image/png': '.png', 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/gif': '.gif',
  'image/webp': '.webp', 'image/svg+xml': '.svg', 'image/avif': '.avif',
};

function pad3(n) { return String(n).padStart(3, '0'); }
function collapse(s) { return String(s ?? '').replace(/\s+/g, ' ').trim(); }
function decodeEntities(s) {
  const named = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", laquo: '«', raquo: '»', mdash: '—', ndash: '–', hellip: '…' };
  return String(s ?? '')
    .replace(/&#x([0-9a-f]+);/gi, (m, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return m; } })
    .replace(/&#(\d+);/g, (m, d) => { try { return String.fromCodePoint(Number(d)); } catch { return m; } })
    .replace(/&([a-z]+);/gi, (m, n) => named[n.toLowerCase()] ?? m);
}
function escapeHtml(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function safeName(s, fallback = 'book') {
  const x = String(s || '').toLowerCase().replace(/[^a-zа-яё0-9]+/gi, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  return x || fallback;
}
function attr(tag, name) {
  const m = String(tag).match(new RegExp('\\b' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
  return m ? decodeEntities(m[1] ?? m[2] ?? m[3] ?? '') : '';
}
function attrs(tag) {
  const out = {};
  const re = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g; let m;
  while ((m = re.exec(tag))) out[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  return out;
}
function cleanSnippet(html, max = 9000) { return collapse(decodeEntities(String(html).replace(/<[^>]+>/g, ' '))).slice(0, max); }
function contextAround(html, start, end, max = 220) {
  const a = cleanSnippet(html.slice(Math.max(0, start - max * 2), start));
  const b = cleanSnippet(html.slice(end, end + max * 2));
  return [a.slice(-max), b.slice(0, max)].filter(Boolean).join(' … ');
}

export function htmlToText(html) {
  let t = String(html ?? '');
  t = t.replace(/<\s*(script|style|head|noscript)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  t = t.replace(/<\s*br\b[^>]*>/gi, '\n');
  t = t.replace(/<\s*li\b[^>]*>/gi, '\n- ');
  t = t.replace(/<\s*(?:\/\s*)?(?:p|div|section|article|header|footer|h[1-6]|li|tr|blockquote|pre|figure|figcaption|caption|table)\b[^>]*>/gi, '\n');
  t = t.replace(/<\s*\/?\s*t[dh]\b[^>]*>/gi, ' | ');
  t = t.replace(/<[^>]*>/g, '');
  t = decodeEntities(t).replace(/\u00a0/g, ' ');
  t = t.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return t;
}
function plainWords(text) { return (String(text).match(/[\p{L}\p{N}]+/gu) || []).length; }

function mathToPlain(markup) {
  const m = String(markup).match(/<annotation\b[^>]*encoding\s*=\s*["'](?:application\/x-tex|text\/x-tex)["'][^>]*>([\s\S]*?)<\/annotation>/i);
  if (m) return decodeEntities(m[1]).trim();
  let s = String(markup).replace(/^<math\b[^>]*>/i, '').replace(/<\/math>\s*$/i, '');
  s = s.replace(/<annotation\b[\s\S]*?<\/annotation>/gi, '');
  s = s.replace(/<m(?:space)\b[^>]*>/gi, ' ');
  s = s.replace(/<\/?(?:mrow|mi|mn|mo|ms|mtext|msup|msub|msubsup|mfrac|msqrt|mroot|mtable|mtr|mtd|semantics)\b[^>]*>/gi, ' ');
  s = s.replace(/<[^>]*>/g, ' ');
  return collapse(decodeEntities(s));
}
function mathTex(markup) {
  const m = String(markup).match(/<annotation\b[^>]*encoding\s*=\s*["'](?:application\/x-tex|text\/x-tex)["'][^>]*>([\s\S]*?)<\/annotation>/i);
  return m ? decodeEntities(m[1]).trim() : '';
}
function sanitizeGalleryMath(markup) { return String(markup).replace(/<\s*script\b[\s\S]*?<\s*\/\s*script\s*>/gi, '').replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/javascript:/gi, ''); }

function resolveHref(src, chapterHref) {
  let s = String(src || '').trim().split('#')[0].split('?')[0];
  try { s = decodeURIComponent(s); } catch {}
  if (!s) return '';
  if (s.startsWith('/')) return s.replace(/^\/+/, '');
  return posix.normalize(posix.join(posix.dirname(String(chapterHref || '')), s));
}
function figureFor(raw, index) {
  const st = raw.lastIndexOf('<figure', index); const en = raw.indexOf('</figure', index);
  if (st >= 0 && en > index) {
    const chunk = raw.slice(st, en);
    const cap = chunk.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i);
    if (cap) return cleanSnippet(cap[1], 600);
  }
  return '';
}

export function parseEpubImportCli(argv) {
  const out = { file: '', outDir: '', force: false, json: false, gallery: true, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--json') out.json = true;
    else if (a === '--force') out.force = true;
    else if (a === '--no-gallery') out.gallery = false;
    else if (a === '--out' || a === '-o') out.outDir = argv[++i] || '';
    else if (a.startsWith('-')) throw new Error('Неизвестная опция: ' + a);
    else if (!out.file) out.file = a;
    else throw new Error('Лишний аргумент: ' + a);
  }
  return out;
}

function extFor(mediaType, href) { return MIME_EXT[String(mediaType || '').toLowerCase()] || extname(String(href || '')).toLowerCase() || '.bin'; }
function displayStatus(text) { return text; }

export async function importEpub(inputFile, opts = {}) {
  const cwd = opts.cwd || process.cwd();
  const inputAbs = resolve(cwd, String(inputFile));
  let st; try { st = await stat(inputAbs); } catch { throw new Error('Файл EPUB не найден: ' + inputAbs); }
  if (!st.isFile()) throw new Error('Это не файл EPUB: ' + inputAbs);
  const outAbs = resolve(cwd, opts.outDir || join('book-studio', safeName(basename(inputAbs).replace(/\.epub$/i, ''), 'book'), 'source'));
  try { const o = await stat(outAbs); if (o.isDirectory() && !opts.force) { const { readdir } = await import('node:fs/promises'); const entries = await readdir(outAbs); if (entries.length) throw new Error('Папка уже не пуста: ' + outAbs + '. Укажите другое имя или --force.'); } } catch (e) { if (e.code !== 'ENOENT') throw e; }
  if (opts.force) await rm(outAbs, { recursive: true, force: true });
  await mkdir(outAbs, { recursive: true });
  for (const d of ['chapters', 'assets/images', 'assets/diagrams']) await mkdir(join(outAbs, d), { recursive: true });

  let epub;
  try { epub = await EPub.createAsync(inputAbs); } catch (e) { throw new Error('epub2 не смог разобрать EPUB: ' + (e && e.message || e)); }

  const metadataRaw = epub.metadata && epub.metadata[SYMBOL_RAW_DATA] ? JSON.parse(JSON.stringify(epub.metadata[SYMBOL_RAW_DATA], (k, v) => k === '@' ? undefined : v)) : null;
  const md = {};
  for (const k of ['title','creator','creatorFileAs','language','subject','date','description','publisher','ISBN','UUID','rights']) {
    if (epub.metadata && epub.metadata[k] !== undefined) md[k] = epub.metadata[k];
  }
  const metadata = { ...md, title: md.title || basename(inputAbs).replace(/\.epub$/i, ''), author: md.creator || '', sourceFile: inputAbs, epubVersion: epub.version || '', importedAt: new Date().toISOString(), importer: 'epub-import ' + EPUB_IMPORT_VERSION };
  const flow = Array.from(epub.flow || []);
  const toc = (Array.isArray(epub.toc) ? epub.toc : []).map(t => ({ order: t.order ?? null, level: t.level ?? 0, title: t.title || '', href: t.href || '', id: t.id || '' }));
  const manifest = {}; for (const [k, v] of Object.entries(epub.manifest || {})) manifest[k] = { href: v.href || '', mediaType: v['media-type'] || v.mediaType || '' };
  const tocMd = ['# Оглавление', '', ...toc.map(t => '  '.repeat(Math.max(0, t.level || 0)) + '- ' + (t.title || 'Без названия') + (t.href ? ' — ' + t.href : '')), ''].join('\n');

  const images = [], imageByHref = new Map(), imageByManifestId = new Map();
  let listImages = [];
  try { if (typeof epub.listImage === 'function') listImages = epub.listImage(); } catch {}
  if (!listImages.length) listImages = Object.entries(epub.manifest || {}).filter(([,v]) => String(v['media-type'] || v.mediaType || '').startsWith('image/')).map(([id,v]) => ({ id, href: v.href, 'media-type': v['media-type'] || v.mediaType, mediaType: v.mediaType }));
  for (const it of listImages) {
    const id = it.id; if (!id) continue;
    const manifestId = id;
    let data, mime;
    try { [data, mime] = await epub.getImageAsync(id); } catch (e) { continue; }
    const mediaType = mime || it['media-type'] || it.mediaType || 'image/png';
    const iid = 'I-' + pad3(images.length + 1);
    const file = 'assets/images/' + iid + extFor(mediaType, it.href);
    await writeFile(join(outAbs, file), data);
    const rec = { id: iid, manifestId, href: it.href || '', mediaType, file, bytes: data.length, isLikelyCover: String(epub.metadata?.cover || '') === manifestId || /cover/i.test(manifestId) || /cover/i.test(it.href || ''), occurrences: [] };
    images.push(rec); imageByHref.set(rec.href, rec); imageByHref.set(resolveHref(rec.href, ''), rec); imageByManifestId.set(manifestId, rec);
  }

  const formulas = [], diagrams = [], chapters = [];
  let totalWords = 0, totalTables = 0;
  for (let ix = 0; ix < flow.length; ix++) {
    const item = flow[ix]; let raw;
    try { raw = await epub.getChapterRawAsync(item.id); } catch (e) { chapters.push({ index: ix + 1, id: item.id || '', title: item.title || '', href: item.href || '', error: String(e && e.message || e) }); continue; }
    raw = String(raw ?? '');
    const title = item.title || cleanSnippet((raw.match(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/i) || [])[1] || '') || 'Глава ' + (ix + 1);
    const fIds = [], dIds = [], iIds = [];
    let work = raw.replace(/<math\b[^>]*>[\s\S]*?<\/math>/gi, (m, offset, whole) => {
      const id = 'F-' + pad3(formulas.length + 1);
      const rec = { id, chapter: ix + 1, chapterTitle: title, display: /\bdisplay\s*=\s*["']block["']/i.test(m.slice(0, m.indexOf('>') + 1)), mathml: m, text: mathToPlain(m), context: contextAround(whole, offset, offset + m.length), ...(mathTex(m) ? { tex: mathTex(m) } : {}) };
      formulas.push(rec); fIds.push(id); return '[[Формула ' + id + ']]';
    });
    work = work.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, (m, offset, whole) => {
      const id = 'D-' + pad3(diagrams.length + 1);
      const tt = m.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
      const dTitle = cleanSnippet(tt ? tt[1] : '', 500) || figureFor(whole, offset) || 'Диаграмма ' + id;
      const file = 'assets/diagrams/' + id + '.svg';
      diagrams.push({ id, chapter: ix + 1, chapterTitle: title, title: dTitle, file, svg: m, context: contextAround(whole, offset, offset + m.length) });
      dIds.push(id); return '[[Диаграмма ' + id + ': ' + dTitle + ']]';
    });
    const figRefs = [];
    work = work.replace(/<img\b[^>]*>/gi, (m, offset, whole) => {
      const a = attrs(m); const rawSrc = a.src || a['data-src'] || '';
      const href = resolveHref(rawSrc, item.href);
      let rec = imageByHref.get(href) || imageByHref.get(String(rawSrc).replace(/^\//, '')) || imageByManifestId.get(a['data-image-id'] || '');
      const alt = a.alt || ''; const caption = figureFor(whole, offset);
      if (!rec) { return alt ? '[' + alt + ']' : ''; }
      let occ = rec.occurrences.find(o => o.chapter === ix + 1 && o.alt === alt && o.caption === caption);
      if (!occ) { occ = { chapter: ix + 1, chapterTitle: title, alt, caption }; rec.occurrences.push(occ); }
      if (!rec.alt && alt) rec.alt = alt; if (!rec.caption && caption) rec.caption = caption;
      if (!iIds.includes(rec.id)) iIds.push(rec.id);
      const captionText = caption || alt || rec.file;
      return '[[Иллюстрация ' + rec.id + ': ' + captionText + ']]';
    });
    const bodyText = htmlToText(work);
    const htmlFile = 'chapters/' + String(ix + 1).padStart(2, '0') + '.html';
    const textFile = 'chapters/' + String(ix + 1).padStart(2, '0') + '.txt';
    await writeFile(join(outAbs, htmlFile), '<!doctype html>\n<html lang="' + escapeHtml(metadata.language || '') + '"><head><meta charset="utf-8"><title>' + escapeHtml(title) + '</title></head><body>\n' + raw + '\n</body></html>\n', 'utf8');
    await writeFile(join(outAbs, textFile), '# ' + title + '\n\n' + bodyText + '\n', 'utf8');
    const w = plainWords(bodyText); totalWords += w;
    const tbl = (raw.match(/<table\b/gi) || []).length; totalTables += tbl;
    chapters.push({ index: ix + 1, id: item.id || '', title, href: item.href || '', htmlFile, textFile, words: w, tables: tbl, formulaIds: fIds, diagramIds: dIds, imageIds: iIds });
  }

  for (const d of diagrams) await writeFile(join(outAbs, d.file), d.svg, 'utf8');

  const counts = { chapters: chapters.filter(c => !c.error).length, words: totalWords, images: images.length, formulas: formulas.length, diagrams: diagrams.length, tables: totalTables };
  const readme = ['# EPUB-источник — ' + metadata.title, '', '- Автор: ' + (metadata.author || 'не указан'), '- Язык: ' + (metadata.language || 'не указан'), '- Глав: ' + counts.chapters + ' · слов: ' + counts.words + ' · формул: ' + counts.formulas + ' · SVG-диаграмм: ' + counts.diagrams + ' · изображений: ' + counts.images + ' · таблиц: ' + counts.tables, '', '## Что здесь есть', '- metadata.json — метаданные EPUB; metadata.raw.json — исходный OPF/Dublin Core.', '- toc.json / toc.md — оглавление; manifest.json — item-ы и их href; chapters.json — карта глав и визуальных объектов.', '- chapters/*.html — исходная XHTML-разметка глав; chapters/*.txt — читаемый текст с маркерами [[Формула F-001]], [[Диаграмма D-001]], [[Иллюстрация I-001: подпись]].', '- visuals.json — все найденные формулы MathML, диаграммы SVG и изображения вместе с контекстом; formulas.json / diagrams.json / images.json — те же списки по отдельности.', '- visuals.html — самодостаточная галерея исходных визуалов; assets/images — извлечённые изображения, assets/diagrams — встроенные SVG.', '', '## Для ассистента', 'Сначала прочитай metadata.json, toc.json, chapters.json и visuals.json. Текст глав — в chapters/*.txt; исходная разметка — в chapters/*.html. Просмотри важные изображения и диаграммы (в DSH — доступным инструментом просмотра изображений) и интерпретируй формулы по MathML или полю tex. Не выдумывай содержание картинок, если не смог их увидеть; ссылайся на ID вида F-001 / D-001 / I-001.', ''].join('\n');
  await writeFile(join(outAbs, 'README.md'), readme, 'utf8');
  await writeFile(join(outAbs, 'metadata.json'), JSON.stringify({ ...metadata, stats: counts }, null, 2) + '\n');
  if (metadataRaw) await writeFile(join(outAbs, 'metadata.raw.json'), JSON.stringify(metadataRaw, null, 2) + '\n');
  await writeFile(join(outAbs, 'toc.json'), JSON.stringify(toc, null, 2) + '\n');
  await writeFile(join(outAbs, 'toc.md'), tocMd, 'utf8');
  await writeFile(join(outAbs, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  await writeFile(join(outAbs, 'chapters.json'), JSON.stringify(chapters, null, 2) + '\n');
  const visuals = { counts, formulas, diagrams, images };
  await writeFile(join(outAbs, 'visuals.json'), JSON.stringify(visuals, null, 2) + '\n');
  await writeFile(join(outAbs, 'formulas.json'), JSON.stringify(formulas, null, 2) + '\n');
  await writeFile(join(outAbs, 'diagrams.json'), JSON.stringify(diagrams, null, 2) + '\n');
  await writeFile(join(outAbs, 'images.json'), JSON.stringify(images, null, 2) + '\n');

  let gallery = '';
  if (opts.gallery !== false) { gallery = 'visuals.html'; await writeFile(join(outAbs, gallery), await buildGallery(metadata, counts, formulas, diagrams, images, outAbs), 'utf8'); }
  const result = { ok: true, input: inputAbs, outDir: outAbs, metadata, counts, gallery: gallery || null, tocEntries: toc.length, chapters: chapters.length };
  return result;
}

const GALLERY_CSS = [
  ':root{--paper:#f6f1e7;--ink:#172a33;--muted:#5c7378;--teal:#0f766e;--gold:#c9952e;--line:rgba(23,42,51,.16);--white:#fffdf7}',
  '*{box-sizing:border-box}body{margin:0;padding:30px 20px 50px;background:#ebe6da;color:var(--ink);font-family:Georgia,"Times New Roman",serif}',
  '.wrap{max-width:1120px;margin:0 auto;padding:30px 42px;border:1px solid var(--line);border-radius:6px;background:var(--paper)}',
  '.eyebrow{font:700 11px/1.3 "Helvetica Neue",Arial,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--teal);margin:0 0 9px}',
  'h1{margin:0;font-weight:400;font-size:clamp(36px,6vw,64px);line-height:1.02;letter-spacing:-.03em}',
  '.byline{margin:10px 0 0;color:var(--muted);font-size:18px;font-style:italic}',
  '.stats{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0 0;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);font:600 11px/1.3 "Helvetica Neue",Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}',
  '.stats span{padding:8px 11px;border:1px solid #bfd0cb;border-radius:999px;background:#fffdf7}',
  'h2{margin:32px 0 12px;font-weight:400;font-size:31px;line-height:1.15}',
  '.note{color:var(--muted);font-size:16px;line-height:1.5;margin:0 0 16px}',
  '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px}',
  '.card{border:1px solid #cad8d3;border-radius:12px;background:rgba(255,253,247,.83);padding:17px;overflow:hidden}',
  '.id{font:700 11px/1.3 "Helvetica Neue",Arial,sans-serif;color:var(--gold);letter-spacing:.12em;text-transform:uppercase}',
  '.card h3{margin:8px 0 8px;font-weight:400;font-size:23px;line-height:1.2}',
  '.where{margin:0 0 10px;color:var(--muted);font-size:13px;line-height:1.4}',
  '.visual{display:block;width:100%;height:auto;max-height:420px;object-fit:contain;background:#fff;border:1px solid var(--line);border-radius:6px;padding:8px}',
  '.formula{display:block;font-size:24px;overflow-x:auto;padding:18px 12px;background:#fff;border:1px solid var(--line);border-radius:6px}',
  '.formula math{font-size:24px}',
  '.context{margin:10px 0 0;color:#3e5b61;font-size:15px;line-height:1.48}',
  '.plain{margin:8px 0 0;font:600 12px/1.5 "Helvetica Neue",Arial,sans-serif;color:var(--teal)}',
  '.file{display:block;margin-top:9px;font:11px/1.4 "Helvetica Neue",Arial,sans-serif;color:var(--muted);word-break:break-all}',
  'footer{margin-top:32px;padding-top:14px;border-top:1px solid var(--line);color:var(--muted);font:11px/1.5 "Helvetica Neue",Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase}',
  '@media(max-width:600px){body{padding:0}.wrap{padding:22px 18px;border:0;border-radius:0}}',
  '@media print{@page{size:A4 portrait;margin:12mm}body{background:#fff;padding:0}.wrap{max-width:none;border:0;padding:0;background:#fff}.card{break-inside:avoid}}'
].join('\n');

async function dataUri(absFile, mime) { try { const b = await readFile(absFile); return 'data:' + (mime || 'application/octet-stream') + ';base64,' + b.toString('base64'); } catch { return ''; } }

export async function buildGallery(metadata, counts, formulas, diagrams, images, outAbs) {
  const cards = [];
  for (const f of formulas) {
    const body = f.mathml ? sanitizeGalleryMath(f.mathml) : escapeHtml(f.text || '');
    cards.push('<article class="card" id="' + f.id + '"><div class="id">' + f.id + ' · формула ' + (f.display ? 'выключная' : 'встроенная') + '</div><h3>' + escapeHtml(f.chapterTitle || 'Глава ' + f.chapter) + '</h3><div class="formula">' + body + '</div><p class="context">' + escapeHtml(f.context || '') + '</p>' + (f.text ? '<p class="plain">' + escapeHtml(f.text) + '</p>' : '') + '</article>');
  }
  for (const d of diagrams) {
    let src = ''; try { const b = await readFile(join(outAbs, d.file)); src = 'data:image/svg+xml;base64,' + b.toString('base64'); } catch {}
    cards.push('<article class="card" id="' + d.id + '"><div class="id">' + d.id + ' · схема SVG</div><h3>' + escapeHtml(d.title || 'Диаграмма') + '</h3><p class="where">Глава ' + d.chapter + ' · ' + escapeHtml(d.chapterTitle || '') + '</p>' + (src ? '<img class="visual" alt="' + escapeHtml(d.title || d.id) + '" src="' + src + '">' : '') + '<p class="context">' + escapeHtml(d.context || '') + '</p></article>');
  }
  for (const i of images) {
    let src = ''; try { const b = await readFile(join(outAbs, i.file)); src = 'data:' + i.mediaType + ';base64,' + b.toString('base64'); } catch {}
    const where = i.occurrences && i.occurrences.length ? i.occurrences.map(o => 'Глава ' + o.chapter + (o.caption ? ' — ' + escapeHtml(o.caption) : '') ).join('; ') : 'вне глав или обложка';
    cards.push('<article class="card" id="' + i.id + '"><div class="id">' + i.id + ' · ' + escapeHtml(i.mediaType || 'изображение') + (i.isLikelyCover ? ' · обложка' : '') + '</div><h3>' + escapeHtml(i.alt || i.caption || 'Изображение') + '</h3>' + (src ? '<img class="visual" alt="' + escapeHtml(i.alt || i.caption || i.id) + '" src="' + src + '">' : '') + '<p class="where">' + where + '</p>' + (i.caption ? '<p class="context">' + escapeHtml(i.caption) + '</p>' : '') + '<span class="file">' + escapeHtml(i.file) + '</span></article>');
  }
  const cardsHtml = cards.length ? cards.join('\n') : '<p class="note">В этом EPUB не найдено ни формул MathML, ни SVG-диаграмм, ни изображений в манифесте.</p>';
  return '<!doctype html>\n<html lang="' + escapeHtml(metadata.language || '') + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Визуалы книги — ' + escapeHtml(metadata.title || '') + '</title><style>' + GALLERY_CSS + '</style></head><body><main class="wrap">\n<header><p class="eyebrow">Книжная мастерская · исходные визуалы</p><h1>' + escapeHtml(metadata.title || 'Книга') + '</h1><p class="byline">' + escapeHtml(metadata.author || 'автор не указан') + '</p></header>\n<div class="stats"><span>Глав: ' + counts.chapters + '</span><span>Формул: ' + counts.formulas + '</span><span>SVG-схем: ' + counts.diagrams + '</span><span>Изображений: ' + counts.images + '</span><span>Таблиц: ' + counts.tables + '</span></div>\n<p class="note">Это инвентарь исходных визуалов из EPUB: формулы MathML, встроенные SVG-схемы и изображения с подписями из книги. Для смысловой интерпретации просмотрите важные карточки по ID.</p>\n<h2>Формулы, схемы и изображения</h2>\n<section class="grid">\n' + cardsHtml + '\n</section>\n<footer>book-studio · epub-import · визуалы из исходного EPUB · ' + counts.chapters + ' глав · ' + counts.images + ' изображений · ' + counts.formulas + ' формул</footer>\n</main></body></html>\n';
}

const HELP = [
  'book-studio epub-import — разобрать EPUB через epub2 без модели',
  '',
  '  node scripts/epub-import.mjs <файл.epub> --out book-studio/<slug>/source [--force] [--json] [--no-gallery]',
  '',
  'Результат: metadata.json, metadata.raw.json, toc.json, toc.md, manifest.json, chapters.json,',
  'chapters/*.html, chapters/*.txt, visuals.json, formulas.json, diagrams.json, images.json,',
  'assets/images/*, assets/diagrams/*, visuals.html (самодостаточная галерея по умолчанию).',
  '',
  'Скрипт использует epub2 4.0.0: разбирает контейнер/OPF/NCX/spine, достаёт метаданные, TOC,',
  'главы, встроенные изображения и SVG. Формулы — только MathML (и TeX из annotation, если есть).',
].join('\n');

async function main() {
  let a; try { a = parseEpubImportCli(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n\n' + HELP); process.exitCode = 2; return; }
  if (a.help || !a.file) { console.log(HELP); if (!a.help) process.exitCode = 2; return; }
  try {
    const r = await importEpub(a.file, { outDir: a.outDir, force: a.force, gallery: a.gallery });
    if (a.json) console.log(JSON.stringify(r, null, 2));
    else { console.log('book-studio · epub-import · ' + r.outDir); console.log('  ' + (r.metadata.title || '') + ' — ' + (r.metadata.author || 'автор не указан')); console.log('  глав: ' + r.counts.chapters + ' · слов: ' + r.counts.words + ' · формул: ' + r.counts.formulas + ' · SVG-схем: ' + r.counts.diagrams + ' · изображений: ' + r.counts.images + ' · таблиц: ' + r.counts.tables); if (r.gallery) console.log('  галерея: ' + join(r.outDir, r.gallery)); console.log('  следующие шаги: chapters.json, visuals.json, chapters/*.txt'); }
  } catch (e) { console.error('epub-import: ' + (e && e.message || e)); console.error('Подсказка: ' + HELP.split('\n')[2].trim()); process.exitCode = 1; }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
