/**
 * «Книжная мастерская» — DSH-плагин для разбора книг.
 *
 * Шесть визуальных команд (mindmap, comic, onepager, flashcards, weekplan, quiz),
 * /bookdeep (глубокий разбор), /booktranslate (перевод ru/en/zh/ar/fa),
 * /bookimport (детерминированный EPUB через epub2), /bookall (полный цикл всех функций),
 * /bookexport (проверка и экспорт HTML/Mermaid), /bookhelp.
 * Задания отправляются через agent.followup().
 */

import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, extname, join } from 'node:path';
import {
  HELP_TEXT,
  buildMindmapPrompt,
  buildComicPrompt,
  buildOnepagerPrompt,
  buildFlashcardsPrompt,
  buildWeekplanPrompt,
  buildBookDeepPrompt,
  buildBookQuizPrompt,
  buildBookTranslatePrompt,
  buildBookAllPrompt,
} from './prompts.js';
import { getTargetLanguage } from './scripts/translate.mjs';
import { LANGUAGES } from './scripts/languages.mjs';
import { finalizeFile, parseCli } from './scripts/finalize.mjs';
import { renderMermaidFile } from './scripts/render-mermaid.mjs';
import { importEpub, parseEpubImportCli } from './scripts/epub-import.mjs';
import { apply as applyAudiobook } from './vendor/dsh-audiobook/plugin/index.js';

export const name = 'book-studio';
export const inject = ['commands'];

const PLUGIN_DIR = dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = join(PLUGIN_DIR, 'templates');
const FINALIZE_SCRIPT = join(PLUGIN_DIR, 'scripts', 'finalize.mjs');
const DEEP_SCRIPT = join(PLUGIN_DIR, 'scripts', 'deep.mjs');
const DEEP_TEMPLATES_DIR = join(TEMPLATES_DIR, 'deep');
const RENDER_MERMAID_SCRIPT = join(PLUGIN_DIR, 'scripts', 'render-mermaid.mjs');
const TRANSLATE_SCRIPT = join(PLUGIN_DIR, 'scripts', 'translate.mjs');
const TRANSLATE_TEMPLATES_DIR = join(TEMPLATES_DIR, 'translation');
const EPUB_IMPORT_SCRIPT = join(PLUGIN_DIR, 'scripts', 'epub-import.mjs');
const SCAFFOLD_SCRIPT = join(PLUGIN_DIR, 'scripts', 'scaffold.mjs');
const THEME_SCRIPT = join(PLUGIN_DIR, 'scripts', 'theme.mjs');
const OVERVIEW_TEMPLATE = join(TEMPLATES_DIR, 'overview.html');

export const STUDIO_FILES = {
  mindmap: 'mindmap.html',
  comic: 'comic.html',
  onepager: 'onepager.html',
  flashcards: 'flashcards.html',
  weekplan: 'weekplan.html',
  quiz: 'quiz.html',
};

export const COMMAND_SPECS = [
  {
    name: 'mindmap',
    description: 'Карта идей книги — визуальная схема в HTML',
    input: { hint: '[книга или файл] [--theme <id>]', attachments: true },
    requiresGoal: false,
    buildPrompt: buildMindmapPrompt,
    usage: 'Нужна книга: прикрепите файл или напишите название. Пример: /mindmap Думай и богатей',
    accepted: 'Карта идей: задание передано ассистенту.\nДальше — обычный ответ в чате: HTML-карта или уточняющий вопрос.',
  },
  {
    name: 'comic',
    description: 'Книга в комиксе — сценарий и иллюстрации',
    input: { hint: '[книга или эпизод + файл] [--theme <id>]', attachments: true },
    requiresGoal: false,
    buildPrompt: buildComicPrompt,
    usage: 'Нужна книга или эпизод: прикрепите файл или напишите после команды. Пример: /comic Думай и богатей — история Дарби',
    accepted: 'Комикс: задание передано ассистенту.\nДальше — обычный ответ в чате: HTML-комикс или уточняющий вопрос.',
  },
  {
    name: 'onepager',
    description: 'Один лист: шаги к цели по книге',
    input: { hint: '<цель и срок> — книгу прикрепите файлом [--theme <id>]', attachments: true },
    requiresGoal: true,
    buildPrompt: buildOnepagerPrompt,
    usage: 'Нужны цель и срок. Пример: /onepager Думай и богатей → заработать 30 000 ₽ на съёмках до 1 июня. Книгу можно прикрепить файлом.',
    accepted: 'Одностраничник: задание передано ассистенту.\nДальше — обычный ответ в чате: шаги к цели или уточнение цели и срока.',
  },
  {
    name: 'flashcards',
    description: 'Карточки для повторения: HTML и CSV для Anki',
    input: { hint: '[книга или файл] [— N карточек] [--theme <id>]', attachments: true },
    requiresGoal: false,
    buildPrompt: buildFlashcardsPrompt,
    usage: 'Нужна книга: прикрепите файл или напишите название. Пример: /flashcards Думай и богатей — 22 карточки',
    accepted: 'Карточки: задание передано ассистенту.\nДальше — обычный ответ в чате: HTML-колода и CSV или уточняющий вопрос.',
  },
  {
    name: 'quiz',
    description: 'Викторина по книге: интерактивный HTML-тест с объяснениями',
    input: { hint: '[книга или файл] [--theme <id>]', attachments: true },
    requiresGoal: false,
    buildPrompt: buildBookQuizPrompt,
    usage: 'Нужна книга: прикрепите файл или напишите название. Пример: /quiz Думай и богатей',
    accepted: 'Викторина: задание передано ассистенту.\nДальше — обычный ответ в чате: HTML-викторина или уточняющий вопрос.',
  },
  {
    name: 'weekplan',
    description: 'План на неделю: пошаговый план действий по книге',
    input: { hint: '<цель и срок> — книгу прикрепите файлом [--theme <id>]', attachments: true },
    requiresGoal: true,
    buildPrompt: buildWeekplanPrompt,
    usage: 'Нужны цель и срок. Пример: /weekplan Думай и богатей → первый заказ на съёмку кофеен за 7 дней. Книгу можно прикрепить файлом.',
    accepted: 'План на неделю: задание передано ассистенту.\nДальше — обычный ответ в чате: шаги по дням или уточнение цели.',
  },
];

export const BOOKTRANSLATE_SPEC = {
  name: 'booktranslate',
  description: 'Перевод книги: русский, английский, китайский, арабский, персидский',
  input: { hint: '<язык: ru|en|zh|ar|fa> [книга или файл]', attachments: true },
  requiresGoal: false,
  buildPrompt: buildBookTranslatePrompt,
  usage: 'Укажите язык перевода: /booktranslate <ru|en|zh|ar|fa> [книга или файл]. Например: /booktranslate на английский — с файлом книги.',
  accepted: 'Перевод книги: задание передано ассистенту.\nДальше — пакет translation.md, glossary.md и progress.md.'
};

export const BOOKALL_SPEC = {
  name: 'bookall',
  description: 'Полный цикл одной командой: глубокий разбор, 6 материалов, index.html, визуалы, тема и перевод по --lang',
  input: { hint: '[книга или файл] [→ цель и срок] [--theme <id>] [--lang en,zh]', attachments: true },
  usage: 'Запустите полный цикл: /bookall <книга или файл> [→ цель и срок] [--theme <id>] [--lang en,zh]. Пример: /bookall Думай и богатей → применить идеи за 7 дней. PDF/EPUB можно прикрепить файлом.',
  accepted: 'Полный цикл: задание передано ассистенту.\nДальше — book-studio/<slug>/full-report.md и все материалы Мастерской.',
};

export const BOOKIMPORT_SPEC = {
  name: 'bookimport',
  description: 'EPUB → метаданные, оглавление, главы, формулы MathML, SVG-схемы и изображения',
  input: { hint: '<файл.epub> [--out папка] [--force] [--no-gallery]' },
  usage: 'Импорт EPUB: /bookimport "путь/к/книге.epub" [--out "book-studio/<slug>/source"] [--force] [--no-gallery]. Например: /bookimport book.epub --out book-studio/moya-kniga/source',
};

export const BOOKDEEP_SPEC = {
  name: 'bookdeep',
  description: 'Глубокий разбор книги: доказательства, критика, Obsidian-заметки и Mermaid',
  input: { hint: '[книга или файл]', attachments: true },
  requiresGoal: false,
  buildPrompt: buildBookDeepPrompt,
  usage: 'Нужна книга: прикрепите файл или напишите название. Пример: /bookdeep Думай и богатей',
  accepted: 'Глубокий разбор: задание передано ассистенту.\nДальше — пакет для Obsidian: analysis.md, map.md, reading-plan.md и заметки.'
};

/** Дописать к заданию инструкции по шаблону, проверке и экспорту. */
export function withStudioTools(prompt, kind) {
  const file = STUDIO_FILES[kind];
  const template = join(TEMPLATES_DIR, kind + '.html');
  return prompt + [
    '',
    '## Тема, каркас, проверка и экспорт (инструменты «Книжной мастерской»)',
    '- Сначала выбери ОДНУ тему из раздела «Тематическое оформление» и запомни её id: editorial, children, science, medical, fiction, business.',
    '- Создай основу в выбранной теме командой (не копируй сырой шаблон вручную):',
    '  node "' + SCAFFOLD_SCRIPT + '" ' + kind + ' "book-studio/<slug>/' + file + '" --title "<название>" --author "<автор>" --theme <id>',
    '- Готовый шаблон: ' + template + ' — его использует scaffold; заполни содержанием книги и сохрани разметку, классы, data-theme и <style id="bs-theme">.',
    '- Если файл уже готов без темы: node "' + THEME_SCRIPT + '" apply <id> "book-studio/<slug>/' + file + '" --kind ' + kind + ' — тема добавится без изменения текста; детская тема добавляет цветной SVG-баннер и игровой отклик.',
    '- После сохранения HTML обязательно запусти в рабочей папке:',
    '  node "' + FINALIZE_SCRIPT + '" "book-studio/<slug>/' + file + '" --kind ' + kind,
    '- Скрипт проверит структуру и самодостаточность HTML и создаст рядом <имя>-preview.png и <имя>.pdf. Если он нашёл ошибки — исправь файл и повтори.',
    '- Если Chrome недоступен и экспорт не удался, проверка всё равно выполнится: сообщи об ошибке экспорта в финальном ответе и не выдавай PDF/PNG за созданные.',
    '- В финальном ответе дай ссылки на HTML, PNG-превью и PDF (а для /flashcards — ещё и на CSV).',
  ].join('\n');
}

/** Дописать к /bookall инструменты всех генераторов. */
export function withBookAllTools(prompt) {
  return prompt + [
    '',
    '## Инструменты полного цикла (book-studio)',
    '- HTML-шаблоны: ' + Object.values(STUDIO_FILES).map(f => join(TEMPLATES_DIR, f)).join(' | ') + '. Проверка и экспорт: node "' + FINALIZE_SCRIPT + '" "book-studio/<slug>/<файл>" --kind <kind>, где kind: mindmap → mindmap.html, comic → comic.html, onepager → onepager.html, flashcards → flashcards.html, weekplan → weekplan.html, quiz → quiz.html. Скрипт создаст PNG/PDF; при ошибке исправь и повтори.',
    '- Тема едина для всех материалов: сначала выбери id темы (см. «Тематическое оформление»), затем создавай каждый каркас командой node "' + SCAFFOLD_SCRIPT + '" <kind> "book-studio/<slug>/<файл>" --title "<название>" --author "<автор>" --theme <id>. Готовый HTML можно перекрасить командой node "' + THEME_SCRIPT + '" apply <id> "<файл>" --kind <kind> — текст не изменится, а детская тема добавит цветной SVG-баннер и игровой отклик.',
    '- Обзорная страница: шаблон ' + OVERVIEW_TEMPLATE + ' → book-studio/<slug>/index.html. Создай: node "' + SCAFFOLD_SCRIPT + '" overview "book-studio/<slug>/index.html" --title "<название>" --author "<автор>" --theme <id>. Заполни шесть карточек реальными названиями, описаниями и метриками. У каждой карточки должны остаться: .card__icon с inline SVG перед .card__title, .card__open с href на HTML-материал, CSS .card__open::after (вся карточка кликабельна), .card__links с z-index выше неё (PDF/PNG/CSV кликабельны отдельно). Проверь и экспортируй index.html.',
    '- Глубокий разбор: node "' + DEEP_SCRIPT + '" new "book-studio/<slug>/deep" --title "<название>" --author "<автор>" --genre nonfiction|fiction; заполни analysis.md, map.md, reading-plan.md, notes/*.md и visuals.md (шаблон ' + join(DEEP_TEMPLATES_DIR, 'visuals.md') + '); затем node "' + DEEP_SCRIPT + '" check "book-studio/<slug>/deep" и node "' + RENDER_MERMAID_SCRIPT + '" "book-studio/<slug>/deep/map.md".',
    '- Перевод (только если указан --lang или пользователь просит язык): для каждого кода node "' + TRANSLATE_SCRIPT + '" new "book-studio/<slug>/translations/<код>" --target <код> --source auto --title "<название>" --author "<автор>"; заполни translation.md, glossary.md, progress.md по шаблонам ' + TRANSLATE_TEMPLATES_DIR + '; затем node "' + TRANSLATE_SCRIPT + '" check "book-studio/<slug>/translations/<код>".',
    '- EPUB-источник: см. раздел «Инструменты EPUB (epub2)». Повторный импорт без --force в непустую папку запрещён.',
    '- Итоговый отчёт: шаблон ' + join(TEMPLATES_DIR, 'full-report.md') + ' → book-studio/<slug>/full-report.md. Также веди book-studio/<slug>/progress-all.md.',
    '- Все проверки должны быть зелёными. В финале перечисли ключевые файлы и итоговый full-report.md; не дублируй содержимое в чате.',
  ].join('\n');
}

/** Дописать к любому книжному заданию инструкции по детерминированному импорту EPUB (epub2). */
export function withEpubTools(prompt) {
  return prompt + [
    '',
    '## Инструменты EPUB (epub2)',
    '- Если источник — файл .epub: сначала выполни локальный импорт: node "' + EPUB_IMPORT_SCRIPT + '" "<путь-к-файлу.epub>" --out "book-studio/<slug>/source" --json',
    '- Импорт создаёт source/metadata.json, toc.json, chapters.json, chapters/*.txt, chapters/*.html, visuals.json, visuals.html, formulas.json, diagrams.json, images.json и assets/. Прочитай chapters.json, visuals.json и нужные главы.',
    '- Формулы MathML ищи в formulas.json (поля mathml, text, tex), схемы — в diagrams.json, изображения — в images.json и assets/images; подписи и контекст уже собраны. Для значимых изображений используй доступный инструмент просмотра; если не можешь увидеть — опирайся на подпись и честно пометь границу.',
    '- Если в книге есть формулы, графики, схемы, таблицы или диаграммы — обязательно разбери ключевые: что показывают, обозначения, единицы, вывод, глава. Для /bookdeep сохрани их в deep/visuals.md и упомяни в analysis.md; для остальных команд используй там, где это усиливает ответ. Не выдумывай.',
    '- Не запускай импорт в ту же непустую папку без --force (перезапись). Если epub-import не сработал — сообщи ошибку, не подменяй разбор выдумкой.',
    '- Для PDF/DOCX/FB2 действуют обычные доступные инструменты чтения; для EPUB используй именно этот импорт.',
  ].join('\n');
}

/** Собрать сообщение пользователя для agent.followup(). */
/** Дописать к заданию глубокого разбора инструкции по каркасу Obsidian-пакета и его проверке. */
export function withDeepTools(prompt) {
  return prompt + [
    '',
    '## Инструменты глубокого разбора (book-studio)',
    '- Создай каркас пакета: node "' + DEEP_SCRIPT + '" new "book-studio/<slug>/deep" --title "<название>" --author "<автор>" --genre nonfiction|fiction',
    '- Заполни analysis.md, map.md, reading-plan.md и notes/*.md; при наличии формул, схем, графиков и картинок — ещё deep/visuals.md. Образец атомарной заметки: ' + join(DEEP_TEMPLATES_DIR, 'note.md') + '; образец visuals.md: ' + join(DEEP_TEMPLATES_DIR, 'visuals.md'),
    '- После заполнения обязательно запусти: node "' + DEEP_SCRIPT + '" check "book-studio/<slug>/deep"',
    '- Скрипт проверит YAML (tags, author, status, genre), разделы по жанру, доказательные ссылки, Mermaid, 10+ заметок и wikilinks. Если есть ошибки — исправь и повтори check.',
    '- После успешного check отрисуй Mermaid локально: node "' + RENDER_MERMAID_SCRIPT + '" "book-studio/<slug>/deep/map.md" — рядом появятся map.svg и map.png. Если рендер не удался, исправь Mermaid и повтори.',
    '- Не удаляй заметки и чужие файлы. В финальном ответе дай ссылки на analysis.md, map.md, map.svg, map.png, папку notes/ и назови жанр и число заметок.',
  ].join('\n');
}

/** Обработчик /bookdeep: отправить задание глубокого разбора с инструкциями по Obsidian-пакету. */
export function handleBookDeep(invocation) {
  if (invocation.signal?.aborted) return { kind: 'error', text: 'Команда отменена.' };
  const request = trimmed(invocation.rawInput);
  const attachments = Array.isArray(invocation.attachments) ? invocation.attachments : [];
  if (request.length === 0 && attachments.length === 0) return { kind: 'error', text: BOOKDEEP_SPEC.usage };
  const prompt = withEpubTools(withDeepTools(buildBookDeepPrompt(request, attachments.length)));
  const message = createCommandMessage(prompt, attachments);
  const agent = invocation.agent;
  if (!agent || typeof agent.followup !== 'function') return { kind: 'error', text: 'Агент недоступен: не удалось отправить задание.' };
  agent.followup(message);
  return { kind: 'success', text: BOOKDEEP_SPEC.accepted };
}

/** /bookall — одна команда, запускающая полный цикл всех функций Мастерской. */
export function handleBookAll(invocation) {
  if (invocation.signal?.aborted) return { kind: 'error', text: 'Команда отменена.' };
  const request = trimmed(invocation.rawInput);
  const attachments = Array.isArray(invocation.attachments) ? invocation.attachments : [];
  if (request.length === 0 && attachments.length === 0) return { kind: 'error', text: BOOKALL_SPEC.usage };
  const prompt = withEpubTools(withBookAllTools(buildBookAllPrompt(request, attachments.length)));
  const message = createCommandMessage(prompt, attachments);
  const agent = invocation.agent;
  if (!agent || typeof agent.followup !== 'function') return { kind: 'error', text: 'Агент недоступен: не удалось отправить задание.' };
  agent.followup(message);
  return { kind: 'success', text: BOOKALL_SPEC.accepted };
}

/** /bookimport — прямой локальный разбор EPUB без запроса к модели. */
export async function handleBookImport(invocation) {
  if (invocation.signal?.aborted) return { kind: 'error', text: 'Команда отменена.' };
  const raw = trimmed(invocation.rawInput);
  if (!raw) return { kind: 'error', text: BOOKIMPORT_SPEC.usage };
  let parsed;
  try { parsed = parseEpubImportCli(splitBookExportArgs(raw)); } catch (e) { return { kind: 'error', text: 'Ошибка аргументов: ' + e.message + '\n' + BOOKIMPORT_SPEC.usage }; }
  if (parsed.help || !parsed.file) return { kind: 'error', text: BOOKIMPORT_SPEC.usage };
  const baseDir = invocation.agent?.session?.header?.cwd || process.cwd();
  try {
    const r = await importEpub(parsed.file, { cwd: baseDir, outDir: parsed.outDir || undefined, force: parsed.force, gallery: parsed.gallery });
    const lines = [
      'book-studio · epub-import · ' + r.outDir,
      (r.metadata.title || 'Книга') + ' — ' + (r.metadata.author || 'автор не указан') + ' · язык: ' + (r.metadata.language || 'не указан'),
      'глав: ' + r.counts.chapters + ' · слов: ' + r.counts.words + ' · формул: ' + r.counts.formulas + ' · SVG-схем: ' + r.counts.diagrams + ' · изображений: ' + r.counts.images + ' · таблиц: ' + r.counts.tables,
      'Файлы: metadata.json, toc.json, chapters.json, visuals.json, chapters/*.txt, assets/',
      r.gallery ? 'Галерея исходных визуалов: ' + r.outDir + '/' + r.gallery : 'Галерея не создавалась (--no-gallery).',
      'Дальше: /bookdeep — разбор с deep/visuals.md; /booktranslate <язык> — перевод; /bookexport — экспорт готового HTML.',
    ];
    return { kind: 'success', text: lines.join('\n') };
  } catch (e) {
    return { kind: 'error', text: 'Не удалось импортировать EPUB: ' + (e && e.message || e) + '\nПроверьте путь к файлу. ' + BOOKIMPORT_SPEC.usage };
  }
}

/** Дописать к заданию перевода инструкции по каркасу и проверке. */
export function withTranslateTools(prompt, target) {
  const code = target || '<код-языка>';
  return prompt + [
    '',
    '## Инструменты перевода (book-studio)',
    '- Создай каркас: node "' + TRANSLATE_SCRIPT + '" new "book-studio/<slug>/translations/' + code + '" --target ' + code + ' --source auto --title "<название>" --author "<автор>"',
    '- Заполни translation.md полным переводом (главы через ##), glossary.md терминами и progress.md чекбоксами глав. Шаблоны лежат в ' + TRANSLATE_TEMPLATES_DIR,
    '- После заполнения обязательно запусти: node "' + TRANSLATE_SCRIPT + '" check "book-studio/<slug>/translations/' + code + '"',
    '- Скрипт проверит YAML (source_title, author, source_language, target_language, status), соответствие алфавита целевому языку, объём, главы и шаблонные заглушки. Ошибки исправь и повтори.',
    '- В финальном ответе дай ссылки на translation.md, glossary.md, progress.md; кратко укажи направление перевода, число глав и язык.',
  ].join('\n');
}

/** Обработчик /booktranslate: отправить задание перевода с инструкциями по пакету. */
export function handleBookTranslate(invocation) {
  if (invocation.signal?.aborted) return { kind: 'error', text: 'Команда отменена.' };
  const request = trimmed(invocation.rawInput);
  const attachments = Array.isArray(invocation.attachments) ? invocation.attachments : [];
  if (request.length === 0) return { kind: 'error', text: BOOKTRANSLATE_SPEC.usage + ' Языки: ' + Object.keys(LANGUAGES).join(', ') + '.' };
  const target = getTargetLanguage(request);
  if (!target) return { kind: 'error', text: 'Не понял язык перевода. ' + BOOKTRANSLATE_SPEC.usage + ' Языки: ' + Object.keys(LANGUAGES).join(', ') + '.' };
  const prompt = withEpubTools(withTranslateTools(buildBookTranslatePrompt(request, attachments.length, target), target));
  const message = createCommandMessage(prompt, attachments);
  const agent = invocation.agent;
  if (!agent || typeof agent.followup !== 'function') return { kind: 'error', text: 'Агент недоступен: не удалось отправить задание.' };
  agent.followup(message);
  return { kind: 'success', text: 'Перевод (' + target + ' · ' + LANGUAGES[target].english + '): задание передано ассистенту.\nДальше — пакет translation.md, glossary.md и progress.md.' };
}

export function createCommandMessage(promptText, attachments = []) {
  return {
    id: randomUUID(),
    role: 'user',
    source: { kind: 'user' },
    content: [...attachments, { type: 'text', text: promptText }],
  };
}

function trimmed(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/** Обработчик одной книжной команды. Вынесен для тестируемости. */
export function handleSpec(spec, invocation) {
  if (invocation.signal?.aborted) {
    return { kind: 'error', text: 'Команда отменена.' };
  }
  const request = trimmed(invocation.rawInput);
  const attachments = Array.isArray(invocation.attachments) ? invocation.attachments : [];

  if (request.length === 0 && (attachments.length === 0 || spec.requiresGoal)) {
    return { kind: 'error', text: spec.usage };
  }

  const prompt = withEpubTools(withStudioTools(spec.buildPrompt(request, attachments.length), spec.name));
  const message = createCommandMessage(prompt, attachments);
  const agent = invocation.agent;
  if (!agent || typeof agent.followup !== 'function') {
    return { kind: 'error', text: 'Агент недоступен: не удалось отправить задание.' };
  }
  agent.followup(message);
  return { kind: 'success', text: spec.accepted };
}

const BOOKEXPORT_USAGE = 'Проверка и экспорт: /bookexport <файл.html | map.md> [--check] [--no-pdf] [--no-png] [--kind mindmap|comic|onepager|flashcards|weekplan|quiz|overview] [--width 1440].\nДля map.md или .mmd — локальный рендер Mermaid в map.svg и map.png.\nНапример: /bookexport book-studio/vystupat-legko/deep/map.md';

export function splitBookExportArgs(rawInput) {
  const tokens = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(rawInput || '')) !== null) tokens.push(m[1] ?? m[2] ?? m[3]);
  return tokens;
}

function describeExportResult(res, checkOnly) {
  const head = 'book-studio · ' + res.kind + ' · ' + res.file;
  if (!res.ok) {
    const errors = res.errors || ['Неизвестная ошибка'];
    return { kind: 'error', text: [head, 'Проверка не пройдена:', ...errors.map(e => '  ✗ ' + e), ...(res.warnings || []).map(w => '  ! ' + w), '', 'Исправьте HTML и повторите /bookexport.'].join('\n') };
  }
  const st = res.stats || {};
  const bits = [];
  if (res.kind === 'mindmap') bits.push('ветвей: ' + st.branches, 'тезисов: ' + st.subpoints, 'практик: ' + st.practices);
  if (st.panels !== undefined) bits.push('панелей: ' + st.panels);
  if (st.steps !== undefined) bits.push('шагов: ' + st.steps);
  if (st.stops !== undefined) bits.push('остановок: ' + st.stops);
  if (st.cards !== undefined) bits.push('карточек: ' + st.cards, 'CSV-строк: ' + st.csvRows, 'слов в карточках: ' + st.cardWords);
  if (res.kind === 'overview') bits.push('карточек материалов: ' + st.materials, 'иконок: ' + st.iconCards, 'кликабельных областей: ' + st.linkCards);
  if (st.questions !== undefined) bits.push('вопросов: ' + st.questions, 'вариантов: ' + st.options, 'слов: ' + st.quizWords);
  if (st.words !== undefined && res.kind !== 'flashcards' && res.kind !== 'quiz') bits.push('слов: ' + st.words);
  const lines = [head];
  if (bits.length) lines.push(bits.join(' · '));
  lines.push('✓ структура и самодостаточность в порядке');
  for (const w of res.warnings || []) lines.push('! ' + w);
  if (checkOnly) lines.push('Режим проверки: PNG и PDF не создавались (--check).');
  if (res.preview) lines.push('PNG: ' + res.preview + (res.width ? ' (' + res.width + '×' + res.height + ')' : ''));
  if (res.pdf) lines.push('PDF: ' + res.pdf);
  return { kind: 'success', text: lines.join('\n') };
}

/** /bookexport — прямая команда плагина: проверка HTML и экспорт PNG/PDF без модели. */
export async function handleBookExport(invocation) {
  if (invocation.signal?.aborted) return { kind: 'error', text: 'Команда отменена.' };
  const raw = trimmed(invocation.rawInput);
  if (!raw) return { kind: 'error', text: BOOKEXPORT_USAGE };
  let parsed;
  try { parsed = parseCli(splitBookExportArgs(raw)); } catch (e) { return { kind: 'error', text: 'Ошибка аргументов: ' + e.message + '\n' + BOOKEXPORT_USAGE }; }
  if (parsed.opts.help || !parsed.file) return { kind: 'error', text: BOOKEXPORT_USAGE };
  const baseDir = invocation.agent?.session?.header?.cwd || process.cwd();
  const ext = extname(parsed.file).toLowerCase();
  if (['.md', '.markdown', '.mmd', '.mermaid'].includes(ext)) {
    try {
      const rr = await renderMermaidFile(parsed.file, { baseDir, width: parsed.opts.width || 1400, png: parsed.opts.png, svg: true, check: parsed.opts.check });
      if (parsed.opts.check) return { kind: 'success', text: 'book-studio · mermaid · ' + rr.file + '\n✓ Mermaid успешно разобран (проверка; SVG и PNG не записывались).' };
      const out = ['book-studio · mermaid · ' + rr.file, '  ' + rr.width + '×' + rr.height + ' px'];
      if (rr.svgPath) out.push('SVG: ' + rr.svgPath);
      if (rr.pngPath) out.push('PNG: ' + rr.pngPath);
      out.push('✓ схема отрисована локально (Mermaid, без сети)');
      return { kind: 'success', text: out.join('\n') };
    } catch (e) {
      return { kind: 'error', text: 'Не удалось отрисовать Mermaid: ' + (e && e.message || e) };
    }
  }
  try {
    const res = await finalizeFile(parsed.file, {
      baseDir,
      kind: parsed.opts.kind,
      width: parsed.opts.width,
      png: parsed.opts.png,
      pdf: parsed.opts.pdf,
      export: !parsed.opts.check,
    });
    return describeExportResult(res, Boolean(parsed.opts.check));
  } catch (e) {
    return { kind: 'error', text: 'Не удалось проверить/экспортировать: ' + (e && e.message || e) };
  }
}

export function apply(ctx, config = {}) {
  for (const spec of COMMAND_SPECS) {
    ctx.effect(() => ctx.commands.register({
      name: spec.name,
      description: spec.description,
      input: spec.input,
      handler: (invocation) => handleSpec(spec, invocation),
    }), 'book-studio: /' + spec.name);
  }
  ctx.effect(() => ctx.commands.register({
    name: 'bookhelp',
    description: 'Книжная мастерская: список команд и примеры',
    handler: () => ({ kind: 'success', text: HELP_TEXT }),
  }), 'book-studio: /bookhelp');
  ctx.effect(() => ctx.commands.register({
    name: 'bookall',
    description: BOOKALL_SPEC.description,
    input: BOOKALL_SPEC.input,
    handler: (invocation) => handleBookAll(invocation),
  }), 'book-studio: /bookall');
  ctx.effect(() => ctx.commands.register({
    name: 'bookdeep',
    description: BOOKDEEP_SPEC.description,
    input: BOOKDEEP_SPEC.input,
    handler: (invocation) => handleBookDeep(invocation),
  }), 'book-studio: /bookdeep');
  ctx.effect(() => ctx.commands.register({
    name: 'booktranslate',
    description: BOOKTRANSLATE_SPEC.description,
    input: BOOKTRANSLATE_SPEC.input,
    handler: (invocation) => handleBookTranslate(invocation),
  }), 'book-studio: /booktranslate');
  ctx.effect(() => ctx.commands.register({
    name: 'bookimport',
    description: BOOKIMPORT_SPEC.description,
    input: BOOKIMPORT_SPEC.input,
    handler: (invocation) => handleBookImport(invocation),
  }), 'book-studio: /bookimport');
  ctx.effect(() => ctx.commands.register({
    name: 'bookexport',
    description: 'Проверить книжный HTML и сделать PNG-превью и PDF',
    input: { hint: '<файл.html> [--check] [--no-pdf] [--no-png]' },
    handler: (invocation) => handleBookExport(invocation),
  }), 'book-studio: /bookexport');

  // dsh-audiobook 0.8.1 (MIT, AIcivilization): поиск/импорт книг, озвучка,
  // экспорт MP3, заметки и инструменты audiobook_*. В тестовом mock-ctx нет
  // inject — там аудиоподсистема не поднимается, команды Книжной мастерской работают.
  if (ctx && typeof ctx.inject === 'function') {
    applyAudiobook(ctx, config && typeof config === 'object' ? config : {});
  }
}
