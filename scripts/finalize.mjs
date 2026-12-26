#!/usr/bin/env node
/**
 * book-studio finalize: проверяет готовый HTML «Книжной мастерской»
 * и экспортирует его в PNG-превью и PDF через локальный Chrome.
 *
 * Использование:
 *   node scripts/finalize.mjs <файл.html> [--kind mindmap|comic|onepager|flashcards|weekplan|quiz|overview]
 *                             [--width 1440] [--no-png] [--no-pdf] [--check] [--json]
 */

import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { mkdtemp, rm, readFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, basename, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import net from 'node:net';

export const KINDS = ['mindmap', 'comic', 'onepager', 'flashcards', 'weekplan', 'quiz', 'overview'];

export const DEFAULT_WIDTHS = {
  mindmap: 1440,
  comic: 1200,
  onepager: 900,
  flashcards: 900,
  weekplan: 900,
  quiz: 900,
  overview: 1280,
};

const VOID_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const BALANCED_TAGS = ['div', 'section', 'article', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'figure', 'figcaption', 'p', 'blockquote', 'main', 'header', 'footer', 'span', 'button'];

export function kindFromPath(filePath) {
  const base = basename(String(filePath)).toLowerCase();
  if (base === 'index.html' || base === 'overview.html') return 'overview';
  for (const kind of KINDS) {
    if (base.includes(kind) || (kind === 'flashcards' && base.includes('flashcard'))) return kind;
  }
  return '';
}

function count(html, re) { return (html.match(re) || []).length; }

function attrValue(html, re) {
  const m = html.match(re);
  return m ? m[1] : '';
}

function textOf(html) {
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function countWords(text) {
  return (String(text).match(/[\p{L}\p{N}]+(?:[-–—][\p{L}\p{N}]+)*/gu) || []).length;
}

function hasClass(html, className) {
  return new RegExp('class\\s*=\\s*"[^"]*\\b' + className + '\\b', 'i').test(html);
}

/** Простой CSV-парсер (RFC 4180-подобный), достаточный для flashcards.csv. */
export function parseCsv(text) {
  const src = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += ch;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows;
}

export function validateFlashcardsCsv(csvText) {
  const errors = [];
  const rows = parseCsv(csvText);
  if (rows.length === 0) return { errors: ['CSV пуст'], rows: 0 };
  const head = rows[0].map(s => s.trim().toLowerCase());
  if (head[0] !== 'front' || head[1] !== 'back' || head.length !== 2) {
    errors.push('CSV: первая строка должна быть Front,Back (две колонки).');
  }
  if (!csvText.startsWith('\uFEFF')) errors.push('CSV: нет UTF-8 BOM — Excel/Anki могут неверно определить кодировку.');
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].length !== 2 || !rows[i][0].trim() || !rows[i][1].trim()) {
      errors.push('CSV: пустая или неполная строка ' + (i + 1) + '.');
      break;
    }
  }
  return { errors, rows: Math.max(0, rows.length - 1) };
}

/**
 * Проверить HTML на самодостаточность и структуру, соответствующую виду книжного материала.
 * @returns {{ok:boolean, errors:string[], warnings:string[], stats:object}}
 */
export function validateBookHtml(html, opts = {}) {
  const kind = opts.kind || '';
  const errors = [];
  const warnings = [];
  const stats = {};

  if (!KINDS.includes(kind)) {
    return { ok: false, errors: ['Неизвестный вид: ' + String(kind) + '. Допустимо: ' + KINDS.join(', ')], warnings, stats };
  }
  if (typeof html !== 'string' || html.length < 2000) errors.push('HTML слишком короткий: документ не похож на готовый материал.');
  if (!/^\s*<!doctype html>/i.test(html)) errors.push('Нет <!doctype html>.');
  if (!/<html\b[^>]*\blang\s*=\s*["']ru["']/i.test(html)) errors.push('Нет <html lang="ru">.');
  if (!/<meta\b[^>]*name\s*=\s*["']viewport["']/i.test(html)) errors.push('Нет <meta name="viewport"> для мобильного экрана.');
  const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
  stats.title = title.trim();
  if (title.trim().length < 3) errors.push('Нет содержательного <title>.');
  if (!/<body\b/i.test(html) || !/<\/body>/i.test(html) || !/<\/html>/i.test(html)) errors.push('Документ обрывается: нет закрывающего </body> или </html>.');

  // Внешние ресурсы: любые http(s) кроме XML-неймспейсов W3C.
  const withoutNs = html.replace(/https?:\/\/www\.w3\.org\/[A-Za-z0-9/#._-]+/g, '');
  const urls = [...new Set((withoutNs.match(/https?:\/\/[^\s"'<>)]+/g) || []))].slice(0, 5);
  if (urls.length) errors.push('Внешние URL в самодостаточном HTML: ' + urls.join(' , ') + '. Уберите внешние шрифты, картинки, скрипты и ссылки.');
  const srcs = [...html.matchAll(/\bsrc\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]).filter(v => !v.startsWith('data:') && !v.startsWith('#'));
  if (srcs.length) errors.push('Найдены src на внешние/локальные файлы: ' + [...new Set(srcs)].slice(0, 4).join(' , ') + '. Встройте ресурсы в HTML.');
  if (/@import\s+(?:url\()?\s*["']?https?:/i.test(html) || /url\(\s*["']?https?:/i.test(html)) errors.push('CSS подгружает внешний ресурс через @import/url().');
  if (/<link\b[^>]*rel\s*=\s*["']stylesheet["']/i.test(html)) errors.push('Подключена внешняя таблица <link rel="stylesheet"> — стили должны быть внутри файла.');
  if (/<script\b[^>]*\bsrc\s*=/i.test(html)) errors.push('Подключён внешний <script src=...> — скрипты должны быть внутри файла.');

  // Баланс основных тегов (вне script/style). SVG-элементы не входят в список.
  if (opts.checkBalance !== false) {
    const noCode = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<!--[\s\S]*?-->/g, ' ');
    for (const tag of BALANCED_TAGS) {
      const opens = (noCode.match(new RegExp('<' + tag + '(?=\\s|>)[^>]*>', 'gi')) || []).length;
      const closes = (noCode.match(new RegExp('</' + tag + '\\s*>', 'gi')) || []).length;
      if (opens !== closes) { errors.push('Несбалансированные теги <' + tag + '>: открыто ' + opens + ', закрыто ' + closes + '. Проверьте, что HTML не оборван.'); }
    }
  }
  if (!/@media\s+print/i.test(html)) warnings.push('Нет @media print — материал может плохо печататься.');
  if (!/@page\b/i.test(html)) warnings.push('Нет правила @page — размер печатной страницы не задан.');

  const branchRe = /<article\b[^>]*class="[^"]*\bbranch\b[^"]*"[^>]*>([\s\S]*?)<\/article>/gi;
  const branches = [...html.matchAll(branchRe)];
  stats.words = countWords(textOf(html));

  if (kind === 'mindmap') {
    stats.branches = branches.length;
    if (branches.length < 5 || branches.length > 7) errors.push('Mindmap: нужно 5–7 ветвей (.branch), найдено: ' + branches.length + '. Используйте templates/mindmap.html.');
    const per = branches.map(m => count(m[1], /<li\b/gi));
    stats.subpoints = per.reduce((a, b) => a + b, 0);
    stats.practices = count(html, /class="[^"]*\bpractice\b/g);
    const withSummary = branches.filter(m => /class="[^"]*\bbranch__summary\b[^"]*"/.test(m[1])).length;
    stats.summaries = withSummary;
    if (withSummary !== branches.length) errors.push('Mindmap: у каждой ветви должно быть пояснение .branch__summary. Найдено ' + withSummary + ' из ' + branches.length + '.');
    const withExample = branches.filter(m => /class="[^"]*\bbranch__example\b[^"]*"/.test(m[1])).length;
    stats.examples = withExample;
    if (withExample !== branches.length) errors.push('Mindmap: у каждой ветви должен быть конкретный пример .branch__example (стандарт 2.2 — подробнее на 50%). Найдено ' + withExample + ' из ' + branches.length + '.');
    if (per.some(n => n < 5 || n > 6)) errors.push('Mindmap: в каждой ветви должно быть 5–6 тезисов <li> (стандарт 2.2 — ещё +50%); сейчас: ' + per.join(', ') + '.');
    if (stats.words < 490) warnings.push('Mindmap: ' + stats.words + ' слов — меньше стандарта подробности 2.2 (ориентир ~500+). Добавьте объяснения и примеры.');
    if (!hasClass(html, 'book')) errors.push('Mindmap: нет карточки книги в центре (.book).');
    if (!hasClass(html, 'thesis')) errors.push('Mindmap: нет блока главной мысли внизу (.thesis).');
    if (!hasClass(html, 'wires')) warnings.push('Mindmap: не найден слой связей .wires — проверьте, что ветви соединены с центром.');
    if (!/<svg\b/i.test(html)) errors.push('Mindmap: нет ни одного inline SVG.');
    if (!/drawWires|\.wires/.test(html)) warnings.push('Mindmap: не найден скрипт отрисовки линий.');
  } else if (kind === 'comic') {
    const panels = count(html, /<(?:figure|article|section)\b[^>]*class="[^"]*\bpanel\b[^"]*"/gi);
    stats.panels = panels;
    if (panels < 4 || panels > 6) errors.push('Comic: нужно 4–6 панелей (.panel), найдено: ' + panels + '. Используйте templates/comic.html.');
    const caps = count(html, /class="[^"]*\bpanel__caption\b/g);
    if (caps !== panels) errors.push('Comic: у каждой панели должна быть подпись .panel__caption (' + caps + ' на ' + panels + ').');
    if (count(html, /<svg\b/gi) < 1) errors.push('Comic: нет иллюстраций SVG — вёрстка пустая.');
    if (!/panel__num|class="[^"]*\bpanel\b/.test(html)) warnings.push('Comic: не найдена нумерация панелей.');
    if (stats.words < 500) warnings.push('Comic: ' + stats.words + ' слов — меньше стандарта подробности 2.2 (ориентир ~515+). Расширьте подписи, разбор и вывод.');
  } else if (kind === 'onepager') {
    const steps = count(html, /<li\b[^>]*class="[^"]*\bstep\b[^"]*"/gi);
    stats.steps = steps;
    if (steps < 5 || steps > 7) errors.push('Onepager: нужно 5–7 шагов (<li class="step">), найдено: ' + steps + '. Используйте templates/onepager.html.');
    if (!hasClass(html, 'goal')) errors.push('Onepager: нет блока цели (.goal).');
    const h1 = textOf((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
    if (!/шаг/i.test(h1)) warnings.push('Onepager: заголовок H1 не содержит слова «шагов» — проверьте «N шагов к цели».');
    if (count(html, /<svg\b/gi) < 3) warnings.push('Onepager: мало иконок SVG (найдено ' + count(html, /<svg\b/gi) + ').');
    const examples = count(html, /class="[^"]*\bstep__example\b/g);
    stats.examples = examples;
    if (examples !== steps) errors.push('Onepager: у каждого шага должен быть конкретный пример .step__example (стандарт 2.2 — ещё +50%); найдено ' + examples + ' на ' + steps + ' шагов.');
    if (stats.words < 350) warnings.push('Onepager: ' + stats.words + ' слов — меньше стандарта подробности 2.2 (ориентир ~360+). Распишите шаги и примеры подробнее.');
  } else if (kind === 'weekplan') {
    const stops = count(html, /<li\b[^>]*class="[^"]*\bstop\b[^"]*"/gi);
    stats.stops = stops;
    if (stops < 5 || stops > 7) errors.push('Weekplan: нужно 5–7 шагов (<li class="stop">), найдено: ' + stops + '. Используйте templates/weekplan.html.');
    const plain = textOf(html).toLowerCase();
    if (!plain.includes('критерий успеха')) errors.push('Weekplan: нет блока «Критерий успеха».');
    if (!plain.includes('если не получилось')) errors.push('Weekplan: нет страховочной строки «Если не получилось».');
    if (stats.words < 510) warnings.push('Weekplan: ' + stats.words + ' слов — меньше стандарта подробности 2.2 (ориентир ~520+). Распишите шаги и добавьте примеры.');
  } else if (kind === 'flashcards') {
    const cardsMatch = html.match(/(?:var|let|const)\s+cards\s*=\s*(\[[\s\S]*?\])\s*;/);
    let cards = null;
    if (!cardsMatch) errors.push('Flashcards: не найден массив cards = [...] в <script> (используйте templates/flashcards.html).');
    else {
      try { cards = JSON.parse(cardsMatch[1]); } catch (e) { errors.push('Flashcards: массив cards не является валидным JSON: ' + String(e.message)); }
    }
    if (Array.isArray(cards)) {
      stats.cards = cards.length;
      if (cards.length < 30 || cards.length > 36) errors.push('Flashcards: нужно 30–36 карточек (стандарт 2.2 — ещё +50%; было 20–25), найдено: ' + cards.length + '.');
      stats.cardWords = cards.reduce((n, c) => n + countWords((c && c.q) || '') + countWords((c && c.a) || ''), 0);
      const bad = cards.findIndex(c => !c || typeof c.q !== 'string' || typeof c.a !== 'string' || !c.q.trim() || !c.a.trim());
      if (bad >= 0) errors.push('Flashcards: карточка ' + (bad + 1) + ' без непустых q и a.');
    }
    if (!/id\s*=\s*["']reveal["']/.test(html) || !/id\s*=\s*["']answer["']/.test(html)) errors.push('Flashcards: нет интерактивных элементов #reveal и #answer.');
    for (const id of ['srsSummary', 'srsReview', 'srsReset', 'srsGrades']) {
      if (!new RegExp('id\\s*=\\s*["\']' + id + '["\']').test(html)) errors.push('Flashcards: нет блока интервального повторения #' + id + ' — используйте templates/flashcards.html.');
    }
    if (opts.csvText !== undefined) {
      const c = validateFlashcardsCsv(opts.csvText);
      stats.csvRows = c.rows;
      errors.push(...c.errors);
      if (Array.isArray(cards) && c.rows !== cards.length) errors.push('Flashcards: в CSV ' + c.rows + ' строк, а в HTML ' + cards.length + ' карточек — списки должны совпадать.');
    } else warnings.push('Flashcards: рядом не найден flashcards.csv — проверьте экспорт для Anki.');
  } else if (kind === 'quiz') {
    const qMatch = html.match(/(?:var|let|const)\s+questions\s*=\s*(\[[\s\S]*?\])\s*;/);
    let questions = null;
    if (!qMatch) errors.push('Quiz: не найден массив questions = [...] в <script> (используйте templates/quiz.html).');
    else {
      try { questions = JSON.parse(qMatch[1]); } catch (e) { errors.push('Quiz: массив questions не является валидным JSON: ' + String(e.message)); }
    }
    if (Array.isArray(questions)) {
      stats.questions = questions.length;
      stats.options = questions.reduce((n, q) => n + (q && Array.isArray(q.options) ? q.options.length : 0), 0);
      stats.quizWords = questions.reduce((n, q) => n + countWords((q && q.q) || '') + ((q && Array.isArray(q.options)) ? q.options.reduce((a, o) => a + countWords(o || ''), 0) : 0) + countWords((q && q.explain) || '') + countWords((q && q.src) || ''), 0);
      if (questions.length < 15 || questions.length > 30) errors.push('Quiz: нужно 15–30 вопросов (стандарт 2.2 — ещё +50%; было 10–20), найдено: ' + questions.length + '.');
      let bad = 0;
      questions.forEach((q, i) => {
        const where = 'Quiz: вопрос ' + (i + 1) + ':';
        if (!q || typeof q.q !== 'string' || !q.q.trim()) { bad++; errors.push(where + ' пустой текст вопроса.'); return; }
        if (!Array.isArray(q.options) || q.options.length < 2 || q.options.length > 5) { bad++; errors.push(where + ' нужно 2–5 вариантов ответа.'); return; }
        if (q.options.some(o => typeof o !== 'string' || !o.trim())) { bad++; errors.push(where + ' пустой вариант ответа.'); }
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) { bad++; errors.push(where + ' answer должен быть индексом правильного варианта.'); }
        if (typeof q.explain !== 'string' || !q.explain.trim()) { bad++; errors.push(where + ' нет объяснения explain.'); }
        if (new Set(q.options.map(o => String(o).trim().toLowerCase())).size !== q.options.length) { bad++; errors.push(where + ' варианты ответа повторяются.'); }
      });
      if (bad === 0) { const answers = questions.map(q => q.answer); if (new Set(answers).size < 2) errors.push('Quiz: все правильные ответы стоят на одной позиции — перемешайте их.'); }
    }
    for (const id of ['quiz', 'questionText', 'options', 'checkBtn', 'nextBtn', 'feedback', 'result', 'progressFill']) {
      if (!new RegExp('id\\s*=\\s*["\']' + id + '["\']').test(html)) errors.push('Quiz: нет элемента #' + id + ' — проверьте интерактивную разметку.');
    }
  } else if (kind === 'overview') {
    const cardRe = /<article\b[^>]*class="[^"]*\bcard\b[^"]*"[^>]*>([\s\S]*?)<\/article>/gi;
    const cards = [...html.matchAll(cardRe)];
    stats.materials = cards.length;
    if (cards.length !== 6) errors.push('Overview: нужна ровно 6 карточек материалов-статей (<article class="card">), найдено: ' + cards.length + '. Используйте templates/overview.html.');
    let withLink = 0, withIcon = 0, withTitle = 0, clickableWhole = 0;
    for (const m of cards) {
      const blockHtml = m[1];
      const open = blockHtml.match(/<a\b[^>]*class="[^"]*\bcard__open\b[^"]*"[^>]*href="([^"]+\.html)"[^>]*>([\s\S]*?)<\/a>/i);
      if (open) {
        withLink++;
        const iconAt = open[2].search(/class="[^"]*\bcard__icon\b[^"]*"/i);
        const titleAt = open[2].search(/class="[^"]*\bcard__title\b[^"]*"/i);
        const hasSvg = /<span\b[^>]*class="[^"]*\bcard__icon\b[^"]*"[^>]*>\s*<svg\b/i.test(open[2]);
        if (hasSvg && iconAt >= 0) withIcon++;
        if (titleAt >= 0) withTitle++;
        if (hasSvg && iconAt >= 0 && titleAt > iconAt) clickableWhole++;
      }
    }
    stats.linkCards = withLink; stats.iconCards = withIcon; stats.iconBeforeTitle = clickableWhole;
    if (withLink !== cards.length) errors.push('Overview: в каждой карточке нужна ссылка .card__open на HTML-материал (' + withLink + ' из ' + cards.length + ').');
    if (withIcon !== cards.length) errors.push('Overview: перед заголовком каждой карточки нужна иконка .card__icon с inline SVG (' + withIcon + ' из ' + cards.length + ').');
    if (withTitle !== cards.length) errors.push('Overview: в каждой карточке нужен заголовок .card__title.');
    if (clickableWhole !== cards.length) errors.push('Overview: иконка .card__icon должна стоять перед .card__title внутри той же ссылки .card__open.');
    const stretched = /\.card\s*\{[^}]*position\s*:\s*relative/s.test(html) && /\.card__open::after\s*\{[^}]*content\s*:[^}]*position\s*:\s*absolute[^}]*inset\s*:\s*0/s.test(html);
    if (!stretched) errors.push('Overview: ссылка .card__open должна растягиваться на всю карточку (position: relative у .card и ::after с position:absolute; inset:0).');
    if (!/\.card__links\s*\{[^}]*z-index\s*:\s*[2-9]/s.test(html)) errors.push('Overview: .card__links должны иметь z-index выше растянутой ссылки, чтобы PDF/PNG/CSV оставались кликабельными.');
    if (withLink >= 1 && clickableWhole === withLink && stretched) stats.clickableCards = clickableWhole;
  }
  if (kind !== 'overview' && KINDS.includes(kind)) {
    const hasHomeLink = /<a\b[^>]*class="[^"]*\bbs-home\b[^"]*"[^>]*href="index\.html"/i.test(html);
    const hasHomeStyle = html.includes('id="bs-home-style"');
    if (!hasHomeLink || !hasHomeStyle) warnings.push('Навигация: добавьте закреплённую кнопку «← К обзору» на index.html (scaffold/theme.mjs вставляют её автоматически: .bs-homebar + стиль #bs-home-style).');
  }
  return { ok: errors.length === 0, errors, warnings, stats };
}

export function findChrome() {
  if (process.env.BOOK_STUDIO_CHROME) return process.env.BOOK_STUDIO_CHROME;
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Google Chrome Beta.app/Contents/MacOS/Google Chrome Beta',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    process.env.PROGRAMFILES && join(process.env.PROGRAMFILES, 'Google/Chrome/Application/chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].filter(Boolean);
  for (const c of candidates) { try { if (existsSync(c)) return c; } catch {} }
  // Fallback: искать в PATH.
  for (const dir of (process.env.PATH || '').split(':')) {
    for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome']) {
      const c = join(dir, name);
      try { if (existsSync(c)) return c; } catch {}
    }
  }
  return '';
}

export function getFreePort() {
  return new Promise((resolvePort, reject) => {
    const srv = net.createServer();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => { const port = srv.address().port; srv.close(() => resolvePort(port)); });
  });
}

export async function waitForDevtools(port, deadlineMs) {
  while (Date.now() < deadlineMs) {
    try { const r = await fetch('http://127.0.0.1:' + port + '/json'); if (r.ok) { const tabs = await r.json(); if (tabs.length) return tabs; } } catch {}
    await sleep(150);
  }
  throw new Error('Chrome не запустил DevTools-порт вовремя.');
}

/**
 * Экспортировать HTML в <stem>-preview.png и <stem>.pdf.
 * @returns {{preview:string|null, pdf:string|null, width:number, height:number}}
 */
export async function exportAssets(htmlPath, opts = {}) {
  const abs = resolve(htmlPath);
  const kind = opts.kind || kindFromPath(abs);
  const width = Number(opts.width) || DEFAULT_WIDTHS[kind] || 1200;
  const wantPng = opts.png !== false;
  const wantPdf = opts.pdf !== false;
  if (!wantPng && !wantPdf) return { preview: null, pdf: null, width, height: 0 };
  const chrome = findChrome();
  if (!chrome) throw new Error('Не найден Google Chrome/Chromium для экспорта. Установите Chrome или задайте BOOK_STUDIO_CHROME=/путь/к/браузеру.');
  if (typeof WebSocket === 'undefined') throw new Error('Экспорт требует Node.js 22+ (нужен встроенный WebSocket).');

  const port = await getFreePort();
  const profile = await mkdtemp(join(tmpdir(), 'book-studio-chrome-'));
  const proc = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-crash-reporter', '--disable-breakpad', '--hide-scrollbars', '--remote-debugging-port=' + port, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  let ws;
  let timer;
  try {
    const deadline = Date.now() + 20000;
    const tabs = await waitForDevtools(port, deadline);
    const target = tabs.find(t => t.type === 'page') || tabs[0];
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error('Не удалось подключиться к Chrome DevTools.')); });
    let id = 0; const pending = new Map();
    ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); } };
    const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
    const evaluate = async (expression, awaitPromise = false) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise })).result.value;
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width <= 500 });
    await send('Page.navigate', { url: pathToFileURL(abs).href });
    const loadDeadline = Date.now() + 15000;
    while (Date.now() < loadDeadline) {
      try { if (await evaluate('document.readyState') === 'complete') break; } catch {}
      await sleep(120);
    }
    await sleep(350);
    try { await evaluate('document.fonts && document.fonts.ready ? document.fonts.ready.then(function(){return true;}) : true', true); } catch {}
    await sleep(250);
    const metricsRaw = await evaluate('JSON.stringify({sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,iw:innerWidth,ih:innerHeight})');
    const metrics = JSON.parse(metricsRaw);
    const result = { preview: null, pdf: null, width, height: metrics.sh };
    const stem = basename(abs, extname(abs));
    const dir = dirname(abs);
    if (wantPng) {
      const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: Math.max(metrics.sw, metrics.iw), height: metrics.sh, scale: 1 } });
      const previewPath = join(dir, stem + '-preview.png');
      writeFileSync(previewPath, Buffer.from(shot.data, 'base64'));
      result.preview = previewPath;
    }
    if (wantPdf) {
      await send('Emulation.setEmulatedMedia', { media: 'print' });
      await sleep(250);
      try { await evaluate("window.dispatchEvent(new Event('beforeprint')); true"); } catch {}
      await sleep(350);
      const pdf = await send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, displayHeaderFooter: false });
      const pdfPath = join(dir, stem + '.pdf');
      writeFileSync(pdfPath, Buffer.from(pdf.data, 'base64'));
      result.pdf = pdfPath;
    }
    return result;
  } finally {
    if (timer) clearTimeout(timer);
    try { if (ws) ws.close(); } catch {}
    try { proc.kill('SIGTERM'); } catch {}
    await sleep(150);
    try { proc.kill('SIGKILL'); } catch {}
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}

/**
 * Проверить и (по умолчанию) экспортировать материал книжной команды.
 * @param {string} filePath путь к HTML
 * @param {{kind?:string,width?:number,png?:boolean,pdf?:boolean,export?:boolean}} options
 */
export async function finalizeFile(filePath, options = {}) {
  const abs = resolve(options.baseDir || process.cwd(), String(filePath || ''));
  const opt = { ...options };
  const kind = opt.kind || kindFromPath(abs);
  const fmt = k => ({ mindmap: 'mindmap.html', comic: 'comic.html', onepager: 'onepager.html', flashcards: 'flashcards.html', weekplan: 'weekplan.html', quiz: 'quiz.html' })[k] || '';
  if (!KINDS.includes(kind)) {
    return { ok: false, file: abs, kind: kind || '', errors: ['Не удалось определить вид материала. Передайте --kind mindmap|comic|onepager|flashcards|weekplan.'], warnings: [], stats: {} };
  }
  if (fmt(kind) && basename(abs) !== fmt(kind)) {
    // Не ошибка: пользователь мог переименовать файл. Подсказываем.
    var nameHint = 'Ожидаемое имя для этого вида: ' + fmt(kind) + '.';
  }
  let html;
  try { html = await readFile(abs, 'utf8'); } catch (e) { return { ok: false, file: abs, kind, errors: ['Не могу прочитать HTML: ' + e.message], warnings: [], stats: {} }; }
  let csvText;
  if (kind === 'flashcards') {
    const csvPath = join(dirname(abs), basename(abs, extname(abs)) + '.csv');
    try { csvText = await readFile(csvPath, 'utf8'); } catch {}
  }
  const v = validateBookHtml(html, { kind, csvText });
  const out = { ok: v.ok, file: abs, kind, errors: v.errors, warnings: v.warnings, stats: v.stats };
  if (nameHint) out.warnings.push(nameHint);
  if (!v.ok) return out;
  if (opt.export === false) return out;
  try {
    const ex = await exportAssets(abs, { kind, width: opt.width, png: opt.png, pdf: opt.pdf });
    out.preview = ex.preview; out.pdf = ex.pdf; out.width = ex.width; out.height = ex.height;
  } catch (e) {
    out.ok = false;
    out.errors.push('Экспорт не выполнен: ' + e.message);
  }
  return out;
}

function usage() {
  return [
    'book-studio finalize — проверка и экспорт материалов «Книжной мастерской»',
    '',
    '  node scripts/finalize.mjs <файл.html> [опции]',
    '',
    'Опции:',
    '  --kind <mindmap|comic|onepager|flashcards|weekplan>  вид (по умолчанию — из имени файла)',
    '  --width <px>        ширина превью (по умолчанию 1440 для mindmap, 1200 для comic, 900 для остальных)',
    '  --no-png            не создавать <имя>-preview.png',
    '  --no-pdf            не создавать <имя>.pdf',
    '  --check             только проверить, без экспорта',
    '  --json              вывести результат в JSON',
    '  --help              эта справка',
    '',
    'Экспорт использует локальный Google Chrome (headless) и не подключается к сети.',
  ].join('\n');
}

export function parseCli(argv) {
  const opts = { png: true, pdf: true };
  let file = '';
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--check') opts.check = true;
    else if (a === '--no-png') opts.png = false;
    else if (a === '--no-pdf') opts.pdf = false;
    else if (a === '--kind') opts.kind = argv[++i] || '';
    else if (a.startsWith('--kind=')) opts.kind = a.slice(7);
    else if (a === '--width') opts.width = Number(argv[++i]);
    else if (a.startsWith('--width=')) opts.width = Number(a.slice(8));
    else if (a.startsWith('-')) throw new Error('Неизвестная опция: ' + a);
    else if (!file) file = a;
    else throw new Error('Лишний аргумент: ' + a);
  }
  return { opts, file };
}

async function main() {
  let parsed;
  try { parsed = parseCli(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n\n' + usage()); process.exitCode = 2; return; }
  if (parsed.opts.help || !parsed.file) { console.log(usage()); process.exitCode = parsed.opts.help ? 0 : 2; return; }
  const res = await finalizeFile(parsed.file, { kind: parsed.opts.kind, width: parsed.opts.width, png: parsed.opts.png, pdf: parsed.opts.pdf, export: !parsed.opts.check });
  if (parsed.opts.json) { console.log(JSON.stringify(res, null, 2)); process.exitCode = res.ok ? 0 : 1; return; }
  console.log('\nbook-studio · ' + res.kind + ' · ' + res.file);
  if (res.title) console.log('  ' + res.title);
  const st = res.stats || {};
  const bits = [];
  if (res.kind === 'mindmap') bits.push('ветвей: ' + st.branches, 'тезисов: ' + st.subpoints, 'практик: ' + st.practices);
  if (st.panels !== undefined) bits.push('панелей: ' + st.panels);
  if (st.steps !== undefined) bits.push('шагов: ' + st.steps);
  if (st.stops !== undefined) bits.push('остановок: ' + st.stops);
  if (st.cards !== undefined) bits.push('карточек: ' + st.cards, 'CSV-строк: ' + st.csvRows, 'слов в карточках: ' + st.cardWords);
  if (st.questions !== undefined) bits.push('вопросов: ' + st.questions, 'вариантов: ' + st.options, 'слов: ' + st.quizWords);
  if (st.words !== undefined && res.kind !== 'flashcards' && res.kind !== 'quiz') bits.push('слов: ' + st.words);
  if (bits.length) console.log('  ' + bits.join(' · '));
  for (const w of res.warnings) console.log('  ! ' + w);
  if (!res.ok) { console.log('\nОШИБКИ (' + res.errors.length + '):'); for (const e of res.errors) console.log('  ✗ ' + e); console.log('\nПроверка не пройдена. Исправьте HTML и повторите.'); process.exitCode = 1; return; }
  console.log('  ✓ структура и самодостаточность в порядке');
  if (res.preview) console.log('  PNG: ' + res.preview + (res.width ? ' (' + res.width + '×' + res.height + ')' : ''));
  if (res.pdf) console.log('  PDF: ' + res.pdf);
  if (parsed.opts.check) console.log('  экспорт пропущен (--check)');
  console.log('\nГотово.');
}

const isDirect = (() => { try { return process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url); } catch { return false; } })();
if (isDirect) { main().catch(e => { console.error('book-studio finalize: ' + (e && e.stack || e)); process.exitCode = 1; }); }
