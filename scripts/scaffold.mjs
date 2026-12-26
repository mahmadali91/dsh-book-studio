#!/usr/bin/env node
/**
 * book-studio scaffold: создать HTML-каркас из templates/<kind>.html.
 *
 *   node scripts/scaffold.mjs <mindmap|comic|onepager|flashcards|weekplan|quiz|overview> <target.html> [--theme <id>]
 *        [--title "Название книги"] [--author "Автор"] [--subtitle "..."] [--original "..."]
 *        [--goal "цель и срок"] [--kicker "..."] [--cards cards.json] [--force]
 */

import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { dirname, resolve, basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyTheme, normalizeTheme, THEME_IDS, DEFAULT_THEME } from './themes.mjs';

export const KINDS = ['mindmap', 'comic', 'onepager', 'flashcards', 'weekplan', 'quiz', 'overview'];
const TEMPLATES = fileURLToPath(new URL('../templates/', import.meta.url));

function usage() {
  return [
    'book-studio scaffold — создать каркас HTML по готовому шаблону',
    '',
    '  node scripts/scaffold.mjs <mindmap|comic|onepager|flashcards|weekplan|quiz|overview> <файл.html> [опции]',
    '',
    'Опции:',
    '  --theme <id>       тема книги: editorial (по умолчанию), children, science, medical, fiction, business',
    '                    (синонимы: kids, детская, научная, медицинская, художественная, деловая; auto = editorial)',
    '  --title "..."      название книги',
    '  --author "..."     автор',
    '  --subtitle "..."   подзаголовок / расшифровка',
    '  --original "..."   оригинальное название (для обложки)',
    '  --goal "..."       цель и срок (для onepager/weekplan)',
    '  --kicker "..."     верхняя строка-эйбрау',
    '  --cards file.json  для flashcards: массив [{ "q": "…", "a": "…", "src": "Глава 1" }]',
    '  --questions file.json для quiz: массив [{ "q": "…", "options": ["…"], "answer": 0, "explain": "…", "src": "Глава 1" }]',
    '  --quiz-title "..."    заголовок викторины',
    '  --theme children      жанровая тема оформления (для overview — тоже)',
    '  --force            перезаписать существующий файл',
    '',
    'После заполнения каркаса запустите: node scripts/finalize.mjs <файл.html> --kind <вид>',
  ].join('\n');
}

function parseArgs(argv) {
  const out = { kind: '', target: '', force: false, opts: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') out.help = true;
    else if (a === '--force') out.force = true;
    else if (a === '--title') out.opts.title = argv[++i];
    else if (a === '--author') out.opts.author = argv[++i];
    else if (a === '--subtitle') out.opts.subtitle = argv[++i];
    else if (a === '--original') out.opts.original = argv[++i];
    else if (a === '--goal') out.opts.goal = argv[++i];
    else if (a === '--kicker') out.opts.kicker = argv[++i];
    else if (a === '--cards') out.opts.cards = argv[++i];
    else if (a === '--questions') out.opts.questions = argv[++i];
    else if (a === '--quiz-title') out.opts.quizTitle = argv[++i];
    else if (a === '--theme') out.opts.theme = argv[++i];
    else if (a.startsWith('--theme=')) out.opts.theme = a.slice(8);
    else if (a.startsWith('-')) throw new Error('Неизвестная опция: ' + a);
    else if (!out.kind) out.kind = a;
    else if (!out.target) out.target = a;
    else throw new Error('Лишний аргумент: ' + a);
  }
  return out;
}

function csvCell(s) {
  const v = String(s ?? '');
  return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

export function cardsToCsv(cards) {
  const rows = ['Front,Back'];
  for (const c of cards) rows.push(csvCell(c.q) + ',' + csvCell(c.a));
  return '\uFEFF' + rows.join('\r\n') + '\r\n';
}

function defaultCards() {
  return Array.from({ length: 30 }, (_, i) => ({
    q: 'Вопрос ' + (i + 1) + ': о чём эта идея?',
    a: 'Ответ ' + (i + 1) + ': сформулируйте главную мысль кратко.',
    src: 'Глава ' + (i + 1),
  }));
}

/** Создать каркас. Возвращает {file,csv?,kind,cards?}. */
export async function scaffoldBook(kind, target, opts = {}) {
  if (!KINDS.includes(kind)) throw new Error('Неизвестный вид: ' + kind + '. Допустимо: ' + KINDS.join(', '));
  const themeRaw = opts.theme === undefined || opts.theme === '' || String(opts.theme).toLowerCase() === 'auto' ? DEFAULT_THEME : opts.theme;
  const themeId = normalizeTheme(themeRaw);
  if (!themeId) throw new Error('Неизвестная тема: ' + opts.theme + '. Допустимо: ' + THEME_IDS.join(', ') + '.');
  const templatePath = join(TEMPLATES, kind + '.html');
  let html = await readFile(templatePath, 'utf8');
  const abs = resolve(process.cwd(), String(target));
  if (!opts.force) {
    try { await access(abs); throw new Error('Файл уже существует: ' + abs + '. Добавьте --force, чтобы перезаписать.'); } catch (e) { if (e && e.message && e.message.startsWith('Файл уже')) throw e; }
  }
  const title = String(opts.title || 'Название книги');
  const author = String(opts.author || 'Автор');
  const subtitle = String(opts.subtitle || 'Подзаголовок книги');
  const original = String(opts.original || 'Original title');
  const goal = String(opts.goal || 'ваша цель и срок');
  const kicker = String(opts.kicker || '6 ветвей · 30 тезисов · 6 примеров · 6 практик');

  let cards = null;
  if (kind === 'flashcards') {
    if (opts.cards) {
      const raw = await readFile(resolve(process.cwd(), opts.cards), 'utf8');
      try { cards = JSON.parse(raw); } catch (e) { throw new Error('--cards: не JSON: ' + e.message); }
      if (!Array.isArray(cards) || cards.length === 0) throw new Error('--cards: нужен непустой массив карточек.');
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (!c || typeof c.q !== 'string' || typeof c.a !== 'string' || !c.q.trim() || !c.a.trim()) throw new Error('--cards: карточка ' + (i + 1) + ' должна иметь непустые q и a.');
        if (c.src === undefined) c.src = '';
      }
      const countOk = cards.length >= 30 && cards.length <= 36;
      if (!countOk) console.error('Внимание: в --cards ' + cards.length + ' шт.; стандарт 2.2 — 30–36 карточек.');
    } else cards = defaultCards();
    html = html.replace(/var cards = \[[\s\S]*?\];/, 'var cards = ' + JSON.stringify(cards, null, 2).replace(/\$/g, '$$$$') + ';');
  }

  let quizCount = 12;
  if (kind === 'quiz') {
    const qm = html.match(/var questions = (\[[\s\S]*?\]);/);
    if (!qm) throw new Error('В шаблоне quiz не найден массив questions.');
    let quiz = JSON.parse(qm[1]);
    if (opts.questions) {
      const raw = await readFile(resolve(process.cwd(), opts.questions), 'utf8');
      try { quiz = JSON.parse(raw); } catch (e) { throw new Error('--questions: не JSON: ' + e.message); }
      if (!Array.isArray(quiz) || quiz.length === 0) throw new Error('--questions: нужен непустой массив вопросов.');
      if (quiz.length < 15 || quiz.length > 30) console.error('Внимание: в --questions ' + quiz.length + ' вопр.; стандарт 2.2 — 15–30.');
      html = html.replace(/var questions = \[[\s\S]*?\];/, () => 'var questions = ' + JSON.stringify(quiz, null, 2) + ';');
    }
    quizCount = quiz.length;
  }

  const map = {
    BOOK_TITLE: title, AUTHOR: author, SUBTITLE: subtitle, ORIGINAL_TITLE: original, GOAL: goal,
    KICKER: kind === 'weekplan' ? String(opts.kicker || 'Цель-пример · 7 дней') : kicker,
    MAIN_THESIS: 'Главная мысль книги — одним предложением.',
    ONEPAGER_TITLE: '6 шагов к цели',
    TAKEAWAY: 'После выступления сверьтесь с целью: достигнут ли результат, что понял зал и какой один шаг вы измените в следующий раз.',
    CRITERION: 'Опишите измеримый критерий успеха.',
    PLAN_TITLE: 'План на 7 дней',
    SUCCESS_CRITERION: 'Опишите измеримый критерий успеха.',
    FALLBACK: 'Опишите запасной ход.',
    ASSUMPTIONS: 'Допущения: опишите ограничения и цель-пример.',
    DECK_TITLE: 'Карточки для повторения',
    DECK_KICKER: String(opts.kicker || (String(cards ? cards.length : 30) + ' карточек · ключевые идеи')),
    DECK_INTRO: 'Вспомните ответ — потом проверьте себя. Листайте стрелками, перемешайте колоду, возвращайтесь к тому, что забылось.',
    CARD_COUNT: String(cards ? cards.length : 30),
    COMIC_TITLE: 'История из книги',
    COMIC_KICKER: String(opts.kicker || 'Комикс по книге'),
    COMIC_SUBTITLE: 'Ключевая история книги — в пяти панелях',
    CHAPTER: 'Глава 1',
    OUTRO_LABEL: 'Вывод',
    OUTRO_LEAD: 'Чему учит эта история',
    OUTRO_TEXT: 'Опишите главный вывод истории в одном-двух предложениях.',
    OUTRO_QUOTE: 'Одна яркая история сильнее длинного объяснения.',
    OUTRO_EXTRA_1: 'Разберите, почему история сработала: какие чувства, контрасты и ритм она использует и как это связано с главной мыслью книги.',
    OUTRO_EXTRA_2: 'Добавьте границы: что этот эпизод не доказывает, какие есть ограничения и как читатель может проверить приём на собственном опыте.',
    QUIZ_TITLE: String(opts.quizTitle || 'Викторина по книге'),
    QUIZ_KICKER: String(opts.kicker || (quizCount + ' вопросов · проверка понимания')),
    QUIZ_INTRO: 'Выберите ответ, проверьте себя и прочитайте объяснение со ссылкой на главу. В конце — результат и возможность пройти заново.',
    QUIZ_COUNT: String(quizCount),
  };
  if (kind === 'overview') {
    Object.assign(map, {
      OVERVIEW_DESCRIPTION: 'Полный комплект материалов по книге «' + title + '»: глубокий разбор, карта идей, комикс, одностраничник, карточки, план на неделю и викторина.',
      OVERVIEW_TOP_LEFT: 'Книжная мастерская · полный комплект',
      OVERVIEW_TOP_RIGHT: author + ' · ' + title,
      OVERVIEW_EYEBROW: '/bookall · весь цикл',
      OVERVIEW_HERO_SUB: 'Полный комплект по книге: глубокий разбор для Obsidian, шесть интерактивных материалов, печатные версии и итоговый отчёт.',
      OVERVIEW_HERO_META: '6 HTML-материалов · 6 PDF · 6 PNG-превью · 30+ карточек · 15+ вопросов · 10+ заметок',
      OVERVIEW_ASSUMPTION: 'Учебная цель по умолчанию: понять книгу и применить её главные идеи за 7 дней.',
      CARD_01_TITLE: 'Карта идей', CARD_01_DESC: 'Ключевые ветви книги, тезисы, примеры и практические шаги на одной странице.', CARD_01_METRIC: '6 ветвей · 30+ тезисов · PDF',
      CARD_02_TITLE: 'История из книги', CARD_02_DESC: 'Яркий эпизод или идея книги в комиксе с разбором приёмов и выводом.', CARD_02_METRIC: '5 панелей · 1 история · PDF',
      CARD_03_TITLE: 'Один лист — шаги к цели', CARD_03_DESC: 'Пошаговый план по книге: что делать, как именно и зачем.', CARD_03_METRIC: '6 шагов · примеры · PDF',
      CARD_04_TITLE: 'Карточки для повторения', CARD_04_DESC: 'Вопросы и ответы с главами, листание, перемешивание и интервальное повторение.', CARD_04_METRIC: '30+ карточек · CSV · PDF',
      CARD_05_TITLE: 'План на неделю', CARD_05_DESC: 'Семь дней действий с результатами, критерием успеха и запасным планом.', CARD_05_METRIC: '6 остановок · 7 дней · PDF',
      CARD_06_TITLE: 'Викторина', CARD_06_DESC: 'Вопросы с вариантами, мгновенной проверкой, объяснением и итоговым счётом.', CARD_06_METRIC: '15+ вопросов · объяснения · PDF',
      DEEP_LABEL: '07 · /bookdeep', DEEP_TITLE: 'Глубокий разбор и Obsidian',
      DEEP_SUMMARY: 'Доказательный разбор книги, карта аргументов, заметки, план чтения и Mermaid-схема.',
      OVERVIEW_NOTES: '      <li><a href="deep/notes/note-1.md">Заметка 1</a></li>\n      <li><a href="deep/notes/note-2.md">Заметка 2</a></li>\n      <li><a href="deep/notes/note-3.md">Заметка 3</a></li>',
      OVERVIEW_CHECKS: '        <li><a href="progress-all.md">progress-all.md</a> — чекбоксы этапов и результаты.</li>\n        <li><a href="full-report.md">full-report.md</a> — статусы, выводы и ограничения.</li>',
      OVERVIEW_LIMITS: '        <li>Перевод не запрашивался: --lang не указан.</li>\n        <li>Укажите здесь ограничения источника и проверки.</li>',
      OVERVIEW_FOOTNOTE: 'Начните с глубокого разбора, затем откройте план на неделю и проверьте понимание в викторине.',
      OVERVIEW_FOOTER_LEFT: 'Книжная мастерская · /bookall · полный комплект',
      OVERVIEW_FOOTER_RIGHT: 'Стандарт подробности 2.2 · без API',
    });
  }
  html = html.replace(/\{\{([A-Z0-9_]+)\}\}/g, (m, key) => Object.prototype.hasOwnProperty.call(map, key) ? map[key] : m);
  const left = [...new Set((html.match(/\{\{[A-Z0-9_]+\}\}/g) || []))];
  if (left.length) throw new Error('В шаблоне остались незаполненные placeholder: ' + left.join(', '));
  html = html.replace(/<!-- ШАБЛОН book-studio[\s\S]*?-->\s*/g, '');
  html = applyTheme(html, themeId, kind);
  await mkdir(dirname(abs), { recursive: true });
  await writeFile(abs, html, 'utf8');
  let csv = null;
  if (kind === 'flashcards' && cards) {
    csv = join(dirname(abs), basename(abs, extname(abs)) + '.csv');
    await writeFile(csv, cardsToCsv(cards), 'utf8');
  }
  return { file: abs, csv, kind, cards: cards ? cards.length : undefined, theme: themeId };
}

async function main() {
  let a;
  try { a = parseArgs(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n\n' + usage()); process.exitCode = 2; return; }
  if (a.help || !a.kind || !a.target) { console.log(usage()); process.exitCode = a.help ? 0 : 2; return; }
  try {
    const r = await scaffoldBook(a.kind, a.target, { ...a.opts, force: a.force });
    console.log('Создан каркас: ' + r.file);
    if (r.csv) console.log('CSV: ' + r.csv);
    console.log('Заполните тексты (сейчас там шаблонные заглушки), затем проверьте:');
    console.log('  node "' + fileURLToPath(new URL('./finalize.mjs', import.meta.url)) + '" "' + r.file + '" --kind ' + r.kind);
  } catch (e) {
    console.error('book-studio scaffold: ' + (e && e.message || e));
    process.exitCode = 1;
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
