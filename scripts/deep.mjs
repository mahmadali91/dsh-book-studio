#!/usr/bin/env node
/**
 * book-studio deep.mjs — каркас и проверка пакета глубокого разбора книги
 * для Obsidian: analysis.md, map.md (Mermaid), notes/*.md, reading-plan.md.
 *
 *   node scripts/deep.mjs new <папка> --title "…" --author "…" [--genre nonfiction|fiction] [--force]
 *   node scripts/deep.mjs check <папка> [--json]
 */

import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATES = fileURLToPath(new URL('../templates/deep/', import.meta.url));

export const MIN_NOTES = 10;
export const GENRES = ['nonfiction', 'fiction'];

export function normalizeGenre(value, fallback = '') {
  const s = String(value ?? '').trim().toLowerCase().replace(/ё/g, 'е').replace(/[–—]/g, '-');
  if (!s) return fallback;
  if (['fiction', 'художественная', 'художественное', 'художка', 'проза', 'роман'].includes(s)) return 'fiction';
  if (['nonfiction', 'non-fiction', 'нонфикшн', 'нон-фикшн', 'нон фикшн', 'нонфикшен', 'нон-фикшен', 'нон-фикшн Literat'].includes(s)) return 'nonfiction';
  return fallback;
}

export function countWords(text) {
  return (String(text).match(/[\p{L}\p{N}]+(?:[-–—][\p{L}\p{N}]+)*/gu) || []).length;
}

export function parseFrontMatter(text) {
  const m = String(text).replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split(/\r?\n/)) {
    const mm = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (mm) fields[mm[1]] = mm[2].trim();
  }
  return { raw: m[1], fields, body: text.replace(/^\uFEFF/, '').slice(m[0].length) };
}

export function extractWikilinks(text) {
  const out = [];
  for (const m of String(text).matchAll(/\[\[([^\]]+)\]\]/g)) {
    const inner = m[1];
    const target = inner.split('|')[0].split('#')[0].trim();
    if (target && target !== '...' && target !== '…') out.push({ raw: m[0], target });
  }
  return out;
}

function placeholderTokens(text) {
  return [...new Set((String(text).match(/ЗАПОЛНИТЕ|ЗАМЕНИТЕ|\{\{[A-Z_]+\}\}/g) || []))];
}

function hasHeading(body, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('^##\\s+' + escaped + '\\s*$', 'mi').test(body);
}

function checkMeta(fm, label, errors, required = ['tags', 'author', 'status']) {
  if (!fm) { errors.push(label + ': нет YAML frontmatter (--- ... ---) в начале файла.'); return; }
  for (const key of required) {
    if (!fm.fields[key]) errors.push(label + ': в YAML frontmatter нет поля ' + key + '.');
  }
}

function replaceTokens(text, map) {
  return text.replace(/\{\{([A-Z_]+)\}\}/g, (m, k) => Object.prototype.hasOwnProperty.call(map, k) ? map[k] : m);
}

/** Создать каркас папки глубокого разбора. */
export async function newDeepPack(targetDir, opts = {}) {
  const genre = normalizeGenre(opts.genre, 'nonfiction');
  if (!GENRES.includes(genre)) throw new Error('Жанр должен быть nonfiction или fiction.');
  const title = String(opts.title || 'Книга');
  const author = String(opts.author || 'Автор');
  const abs = resolve(process.cwd(), String(targetDir));
  try {
    const st = await stat(abs);
    if (st.isDirectory()) {
      const entries = await readdir(abs);
      if (entries.length > 0 && !opts.force) throw new Error('Папка уже существует и не пуста: ' + abs + '. Добавьте --force, чтобы перезаписать каркас (заметки в notes/ останутся).');
    }
  } catch (e) {
    if (!(e && e.code === 'ENOENT')) {
      if (e.message && e.message.startsWith('Папка уже')) throw e;
      if (e.code !== 'ENOENT') throw e;
    }
  }
  await mkdir(join(abs, 'notes'), { recursive: true });
  const map = { TITLE: title, AUTHOR: author, GENRE: genre };
  const analysisTpl = await readFile(join(TEMPLATES, 'analysis-' + genre + '.md'), 'utf8');
  const files = [];
  for (const [tpl, out] of [['analysis-' + genre + '.md', 'analysis.md'], ['map.md', 'map.md'], ['reading-plan.md', 'reading-plan.md']]) {
    let text = await readFile(join(TEMPLATES, tpl), 'utf8');
    text = replaceTokens(text, map);
    await writeFile(join(abs, out), text, 'utf8');
    files.push(join(abs, out));
  }
  return { dir: abs, files, notesDir: join(abs, 'notes'), genre, title, author };
}

/** Проверить готовый пакет глубокого разбора. */
export async function checkDeepPack(targetDir) {
  const abs = resolve(process.cwd(), String(targetDir));
  const errors = [];
  const warnings = [];
  const stats = { notes: 0, wikiLinks: 0, analysisWords: 0, noteWords: 0, mermaidLines: 0 };
  let st;
  try { st = await stat(abs); } catch { return { ok: false, errors: ['Папка не найдена: ' + abs], warnings, stats }; }
  if (!st.isDirectory()) return { ok: false, errors: ['Это не папка: ' + abs], warnings, stats };

  async function readRequired(name) {
    try { return await readFile(join(abs, name), 'utf8'); }
    catch { errors.push(name + ': файл не найден.'); return null; }
  }
  const analysis = await readRequired('analysis.md');
  const mapText = await readRequired('map.md');
  let fm = null;
  let body = '';
  let noteFiles = [];
  try { noteFiles = (await readdir(join(abs, 'notes'), { withFileTypes: true })).filter(e => e.isFile() && e.name.endsWith('.md') && !e.name.startsWith('_') && e.name.toLowerCase() !== 'readme.md').map(e => e.name).sort(); }
  catch { errors.push('notes/: папка с атомарными заметками не найдена.'); }
  stats.notes = noteFiles.length;
  if (noteFiles.length < MIN_NOTES) errors.push('notes/: нужно не менее ' + MIN_NOTES + ' атомарных заметок .md, найдено ' + noteFiles.length + '.');

  if (analysis !== null) {
    fm = parseFrontMatter(analysis);
    checkMeta(fm, 'analysis.md', errors, ['tags', 'author', 'status', 'genre']);
    if (fm) {
      body = fm.body;
      stats.analysisWords = countWords(body);
      const genre = normalizeGenre(fm.fields.genre, '');
      if (!GENRES.includes(genre)) errors.push('analysis.md: genre должен быть nonfiction или fiction, сейчас: ' + (fm.fields.genre || '—') + '.');
      const universal = ['Доказательная база', 'Активные вопросы', 'Следующий шаг'];
      for (const h of universal) if (!hasHeading(body, h)) errors.push('analysis.md: нет раздела «## ' + h + '».');
      const specific = genre === 'fiction' ? ['Арки персонажей', 'Символы и мотивы', 'Темы'] : genre === 'nonfiction' ? ['Главная гипотеза', 'Критика и ограничения'] : [];
      for (const h of specific) if (!hasHeading(body, h)) errors.push('analysis.md: для жанра ' + genre + ' нужен раздел «## ' + h + '».');
      if (!/(?:глав[аыуе]|главой|гл\.|стр\.|страниц[аы]?|с\.)\s*\d/i.test(body)) errors.push('analysis.md: в доказательствах не видно ссылок на главу или страницу (например «глава 3, стр. 45»).');
      const links = extractWikilinks(body);
      stats.wikiLinks += links.length;
      if (links.length < 3) errors.push('analysis.md: нужно минимум 3 wikilink-ссылки [[...]], найдено ' + links.length + '.');
      const noteBases = new Set(noteFiles.map(n => n.replace(/\.md$/i, '')));
      const linkedNotes = new Set(links.map(l => l.target.split('/').pop()).filter(t => noteBases.has(t)));
      if (linkedNotes.size < 1) errors.push('analysis.md: ни одна ссылка [[...]] не ведёт к заметке из notes/.');
      if (!links.some(l => l.target.split('/').pop() === 'map')) warnings.push('analysis.md: нет ссылки [[map]] на схему.');
      const ph = placeholderTokens(analysis);
      if (ph.length) errors.push('analysis.md: остались шаблонные заглушки (' + ph.join(', ') + '). Заполните их.');
      if (stats.analysisWords < 350) errors.push('analysis.md: слишком короткий разбор (' + stats.analysisWords + ' слов, нужно не меньше 350).');
      else if (stats.analysisWords < 1200) warnings.push('analysis.md: ' + stats.analysisWords + ' слов — для глубокого разбора лучше от 1200 (стандарт 2.2).');
    }
  }

  if (mapText !== null) {
    const mapFm = parseFrontMatter(mapText);
    checkMeta(mapFm, 'map.md', errors);
    const mapBody = mapFm ? mapFm.body : mapText;
    const blocks = [...mapBody.matchAll(/```mermaid\s*\n([\s\S]*?)\n```/g)].map(m => m[1].trim()).filter(Boolean);
    if (!blocks.length) errors.push('map.md: нет блока кода ```mermaid ... ``` с непустой схемой.');
    else {
      const first = blocks[0].split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      stats.mermaidLines = first.length;
      if (!/^(?:mindmap|graph\s+(?:TD|TB|LR|RL|BT)|flowchart\s+(?:TD|TB|LR|RL|BT))\b/i.test(first[0] || '')) errors.push('map.md: Mermaid должен начинаться с mindmap, graph TD/LR или flowchart. Сейчас: ' + (first[0] || '—'));
      if (first.length < 3) errors.push('map.md: Mermaid-схема слишком короткая — добавьте ветви и связи.');
    }
    const ph = placeholderTokens(mapText);
    if (ph.length) errors.push('map.md: остались шаблонные заглушки (' + ph.join(', ') + '). Постройте схему по книге.');
  }

  for (const name of noteFiles) {
    const label = 'notes/' + name;
    let text;
    try { text = await readFile(join(abs, 'notes', name), 'utf8'); }
    catch { errors.push(label + ': не читается.'); continue; }
    const nf = parseFrontMatter(text);
    checkMeta(nf, label, errors);
    const nb = nf ? nf.body : text;
    const words = countWords(nb);
    stats.noteWords += words;
    const links = extractWikilinks(nb);
    stats.wikiLinks += links.length;
    if (!links.length) errors.push(label + ': нет ни одной wikilink-связи [[...]].');
    if (words < 25) errors.push(label + ': слишком короткая заметка (' + words + ' слов, нужно от 25).');
    const ph = placeholderTokens(text);
    if (ph.length) errors.push(label + ': остались шаблонные заглушки (' + ph.join(', ') + ').');
  }

  let plan = null;
  try { plan = await readFile(join(abs, 'reading-plan.md'), 'utf8'); } catch {}
  if (plan === null) warnings.push('reading-plan.md не найден — для длинной книги полезно вести карту глав и прогресс.');
  else if (placeholderTokens(plan).length) warnings.push('reading-plan.md: остались заглушки — заполните карту глав по оглавлению.');
  else stats.planBoxes = (plan.match(/^\s*[-*] \[[xX ]\]/gm) || []).length;

  return { ok: errors.length === 0, errors, warnings, stats };
}

const HELP = [
  'book-studio deep — пакет глубокого разбора книги для Obsidian',
  '',
  '  node scripts/deep.mjs new <папка> --title "…" --author "…" [--genre nonfiction|fiction] [--force]',
  '  node scripts/deep.mjs check <папка> [--json]',
  '',
  'Создаёт analysis.md, map.md (Mermaid), reading-plan.md и папку notes/.',
  'Затем заполните разбор и создайте 10–16 атомарных заметок в notes/ (см. templates/deep/note.md).',
  'check требует YAML-поля tags/author/status (, genre для analysis.md), разделы по жанру, ссылки [[...]], Mermaid и не менее 10 заметок.',
].join('\n');

export function parseDeepCli(argv) {
  const out = { command: '', dir: '', json: false, force: false, help: false, opts: {} };
  if (!argv.length) { out.help = true; return out; }
  if (argv[0] === '--help' || argv[0] === '-h' || argv[0] === 'help') { out.help = true; return out; }
  out.command = argv[0];
  if (out.command !== 'new' && out.command !== 'check') throw new Error('Неизвестная подкоманда: ' + out.command);
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json' && out.command === 'check') out.json = true;
    else if (a === '--force' && out.command === 'new') out.force = true;
    else if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--title') out.opts.title = argv[++i];
    else if (a === '--author') out.opts.author = argv[++i];
    else if (a === '--genre') out.opts.genre = argv[++i];
    else if (a.startsWith('-')) throw new Error('Неизвестная опция: ' + a);
    else if (!out.dir) out.dir = a;
    else throw new Error('Лишний аргумент: ' + a);
  }
  return out;
}

async function main() {
  let a;
  try { a = parseDeepCli(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n\n' + HELP); process.exitCode = 2; return; }
  if (a.help || !a.command) { console.log(HELP); process.exitCode = a.help ? 0 : 2; return; }
  if (!a.dir) { console.error('Нужна папка.\n' + HELP); process.exitCode = 2; return; }
  if (a.command === 'new') {
    try {
      const r = await newDeepPack(a.dir, { ...a.opts, force: a.force });
      console.log('Каркас глубокого разбора: ' + r.dir + ' (' + r.genre + ')');
      for (const f of r.files) console.log('  ' + f);
      console.log('  ' + r.notesDir + '/ — создайте здесь 10–16 атомарных заметок (образец: templates/deep/note.md)');
      console.log('Заполните заглушки [ЗАПОЛНИТЕ]/[ЗАМЕНИТЕ], затем: node "' + fileURLToPath(new URL('./deep.mjs', import.meta.url)) + '" check "' + r.dir + '"');
    } catch (e) { console.error('deep new: ' + (e && e.message || e)); process.exitCode = 1; }
    return;
  }
  const r = await checkDeepPack(a.dir);
  if (a.json) { console.log(JSON.stringify(r, null, 2)); }
  else {
    console.log('book-studio · deep · ' + resolve(process.cwd(), a.dir));
    console.log('  заметок: ' + r.stats.notes + ' · слов в разборе: ' + r.stats.analysisWords + ' · слов в заметках: ' + r.stats.noteWords + ' · wikilinks: ' + r.stats.wikiLinks + ' · строк Mermaid: ' + r.stats.mermaidLines);
    if (r.ok) console.log('  ✓ глубокий разбор и Obsidian-пакет в порядке');
    for (const e of r.errors) console.log('  ✗ ' + e);
    for (const w of r.warnings) console.log('  ! ' + w);
    if (!r.ok) console.log('\nИсправьте ошибки и повторите check.');
    else console.log('\nГотово.');
  }
  process.exitCode = r.ok ? 0 : 1;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
