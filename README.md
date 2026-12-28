# Книжная мастерская · Book Studio 4.2.1

[![npm version](https://img.shields.io/npm/v/dsh-book-studio?style=flat-square&color=0f766e)](https://www.npmjs.com/package/dsh-book-studio)
[![license: MIT](https://img.shields.io/badge/license-MIT-c9952e?style=flat-square)](https://github.com/mahmadali91/dsh-book-studio/blob/main/LICENSE)
[![tests: 74 passed](https://img.shields.io/badge/tests-74%20passed-0f766e?style=flat-square)](#разработка-и-тесты)
[![DeepSeek Harness](https://img.shields.io/badge/DSH-0.4.0--rc.1-172a33?style=flat-square)](https://www.npmjs.com/package/dsh-book-studio)

**Русский** · [English](README.en.md) · [中文](README.zh.md)

Универсальный DSH-плагин для работы с книгой: карта идей, комикс, одностраничник, карточки, недельный план, викторина, глубокий доказательный разбор для Obsidian, перевод на пять языков, разбор EPUB с формулами, схемами и иллюстрациями, локальный экспорт без внешних API — и одна команда /bookall, запускающая весь цикл. В версии 4.1 добавлены аудиокниги: поиск, импорт, прослушивание, MP3 с субтитрами, голосовые заметки и AI-обсуждение.


## Жанровые темы и кликабельный обзор

Book Studio 4.2 подбирает оформление под книгу. **children** — детская: яркая, игровая, с цветным SVG-баннером, картинками и откликом на нажатие. **science** — научная: строгая сетка, холодный синий, схемы и точные формулировки. **medical** — медицинская: спокойная клиническая палитра, чёткие предупреждения и границы. **fiction** — художественная: кремовая бумага, бордо, бронза и антиква. **business** — деловая: графит, белый и насыщенный синий. **editorial** — универсальная. Тема меняет не только цвет, но и тон, шрифты, иллюстрации, плотность и интерактив.

Скажите «детская книга» или добавьте к команде `--theme children` (также `science`, `medical`, `fiction`, `business`). Если тема не указана, `/bookall` выберет её по содержанию книги. `/bookall` теперь собирает `index.html`: перед заголовком каждой карточки стоит SVG-иконка, а кликабельна вся площадь карточки; ссылки PDF/PNG/CSV остаются отдельными. Уже готовый HTML можно перекрасить: `node scripts/theme.mjs apply children book-studio/<slug>/mindmap.html` из папки плагина.

## Навигация по комплекту

На каждой странице материала (`mindmap.html`, `comic.html`, `onepager.html`, `flashcards.html`, `weekplan.html`, `quiz.html`) сверху закреплена кнопка **← К обзору** → `index.html`. Она остаётся на экране при прокрутке, а на печати и в PDF скрыта. Кнопка добавляется автоматически через scaffold и `theme.mjs`, в том числе при повторном применении темы к готовому HTML.

## Книги и аудиокниги в одном плагине

В версии 4.2 встроен весь функционал **dsh-audiobook 0.8.1** (MIT, автор AIcivilization) — отдельно устанавливать его больше не нужно. В правой боковой панели DSH появляется раздел **«搜书听»** («найди книгу и слушай»):

- **поиск книг** в Project Gutenberg, Internet Archive, Standard Ebooks, Open Library (каталог) и Wikisource на 17 языках, включая русский, украинский, немецкий, французский, испанский, итальянский, португальский, польский, нидерландский, шведский, японский, корейский, арабский, иврит и персидский, плюс собственные OPDS-каталоги;
- **импорт** EPUB, PDF с текстовым слоем, TXT, DOCX, Markdown, HTML, RTF/DOC (последние два — на macOS);
- **прослушивание** с подсветкой текущего абзаца, переходом по клику, регулировкой скорости и запоминанием места;
- **голоса:** браузерный TTS, Microsoft Edge (нужен интернет; 14 языков, голос подбирается по языку книги), локальный Kokoro, локальный Ming на Apple Silicon и API-голоса со своим ключом;
- **экспорт в MP3** целиком или по главам (один файл или ZIP), с субтитрами LRC/SRT; генерация идёт в фоне;
- **голосовые заметки** с локальной расшифровкой, привязанные к месту книги; обсуждение с AI прочитанного, заметок и книги без спойлеров;
- **9 инструментов для чата:** `audiobook_search`, `audiobook_download`, `audiobook_books`, `audiobook_import`, `audiobook_text`, `audiobook_goto`, `audiobook_add_note`, `audiobook_notes`, `audiobook_export`.

Внешние ссылки «Искать в других местах» по умолчанию универсальны: Google, Bing, DuckDuckGo, Yandex, Brave Search, Baidu, Google Books, Open Library, WorldCat, Goodreads, Internet Archive, Project Gutenberg, Wikisource, Douban Books и WeRead. Список можно изменить в «Управлении адресами поиска». Open Library — это каталог-навигатор: по нему можно найти издание и открыть его страницу, но не скачать книгу напрямую. Для скачивания остаются Project Gutenberg, Internet Archive, Standard Ebooks и многоязычная Wikisource.

Книги, прогресс, заметки и настройки аудиомодуля хранятся в `~/.dsh/dsh-audiobook`. Edge-озвучка отправляет текст в Microsoft, API-голоса — выбранному провайдеру; браузерный TTS, Kokoro и Ming работают локально. Команды, шаблоны и экспорт Книжной мастерской не изменились. Параметры `ffmpeg`, `threads`, `workers`, `provider`, `model`, `edge` по-прежнему можно задать в `config` плагина. Интерфейс аудиомодуля следует языку, выбранному в DSH: русский, английский или китайский (для остальных языков — английский). Ответы AI в обсуждении книги, заголовки заметок, рецензии и обзоры заметок тоже используют выбранный язык. Исходники адаптированы в `vendor/dsh-audiobook` и распространяются на условиях MIT © 2026 AIcivilization — см. [сторонние компоненты](docs/THIRD-PARTY.md).

## Галерея

![Обзор полного комплекта Book Studio: шесть материалов, карточки, викторина и глубокий разбор](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/overview.webp)

| Карта идей | Карточки для повторения |
|:---:|:---:|
| ![Карта идей с ветвями, тезисами, примерами и практиками](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/mindmap.webp) | ![Карточка для повторения с интервальным повторением](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/flashcards.webp) |
| **Викторина** | **Mermaid-схема глубокого разбора** |
| ![Викторина с вариантами ответа и счётчиком](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/quiz.webp) | ![Mermaid-схема глубокого разбора книги](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/mermaid-map.webp) |

**EPUB-визуалы: формулы, SVG-схемы и графики** — после `/bookimport` и в `/bookdeep`:

![Галерея исходных визуалов EPUB: MathML-формулы, SVG-схема, иллюстрации и график выручки](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/epub-visuals.webp)

*Все скриншоты — собственные сгенерированные материалы и вёрстка плагина, не сканы и не иллюстрации из книг. [Полная галерея](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/GALLERY.md) · [Авторские права и лицензии](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/COPYRIGHTS.md).*

## Что умеет

- **Понять книгу:** /mindmap, /bookdeep — тезисы, объяснения, примеры, доказательства с главами, критика и вопросы.
- **Применить книгу:** /onepager, /weekplan — шаги под вашу цель и срок; /comic — история в панелях; /flashcards — повторение; /quiz — самопроверка.
- **Сохранить и перевести:** /bookdeep создаёт Obsidian-пакет (analysis.md, map.md, reading-plan.md, notes/); /booktranslate — перевод книги с кодом языка.
- **Разобрать EPUB и визуалы:** /bookimport детерминированно читает EPUB через epub2 — метаданные, оглавление, главы, MathML-формулы, встроенные SVG-схемы, изображения и подписи; /bookdeep объясняет важные формулы и графики в deep/visuals.md.
- **Проверить и экспортировать:** /bookexport проверяет HTML или Mermaid и делает PNG/PDF/SVG без запроса к модели.
- **Запустить всё одной командой:** /bookall — полный анализ, все шесть HTML-материалов, кликабельная обзорная index.html, визуалы, проверка, экспорт и итоговый отчёт; тема книги и перевод — по параметрам `--theme` и `--lang`.
- **Языки:** исходники и переводы — русский (ru), английский (en), китайский (zh), арабский (ar), персидский (fa). Метаданные и документация — на русском, английском и китайском.

## Требования

- DeepSeek Harness (проверено на 0.4.0-rc.1).
- Node.js 22+ для /bookexport, /bookdeep, /bookimport и /booktranslate (нужен встроенный WebSocket).
- Google Chrome/Chromium только для PNG/PDF и рендера Mermaid. Путь можно задать через BOOK_STUDIO_CHROME.
- Интернет нужен только обычной модели DSH для выполнения задания. Все скрипты плагина работают локально.

## Установка

Установите пакет через Plugin Manager DSH или CLI, выбрав свой профиль:

```bash
# пример; профиль может называться desktop, web и т. д.
dsh plugin --profile desktop add dsh-book-studio
# или из GitHub:
dsh plugin --profile desktop add github:mahmadali91/dsh-book-studio
```

После установки при необходимости перечитайте плагин или перезапустите DSH. Команда вводится первой в строке сообщения; книгу можно прикрепить файлом (PDF, EPUB, FB2, DOCX, TXT, Markdown).

## Команды — 12

| Команда | Что делает | Результат |
|---|---|---|
| `/bookall [книга или файл] [→ цель и срок] [--theme <id>] [--lang en,zh]` | **Всё одним запуском:** EPUB-импорт → глубокий разбор → визуалы → mindmap, comic, onepager, flashcards, weekplan, quiz → кликабельная обзорная страница index.html → проверка и экспорт → отчёт; тема книги и перевод для языков из `--lang` | `book-studio/<slug>/index.html` + `full-report.md` + `progress-all.md` + весь пакет |
| `/mindmap [книга или файл]` | Карта идей: 5–7 ветвей, у каждой пояснение, 5–6 тезисов и пример; внизу главная мысль | mindmap.html + PNG/PDF |
| `/comic [книга или эпизод]` | История комикса из 4–6 панелей с разбором приёмов | comic.html + PNG/PDF |
| `/onepager <книга> → <цель и срок>` | Один печатный лист: 5–7 шагов с примерами | onepager.html + PNG/PDF |
| `/flashcards [книга]` | 30–36 карточек: HTML-колода с интервальным повторением и CSV для Anki | flashcards.html, flashcards.csv |
| `/weekplan <книга> → <цель и срок>` | План на 7 дней из 5–7 шагов | weekplan.html + PNG/PDF |
| `/quiz [книга или файл]` | Викторина: 15–30 вопросов, 2–5 вариантов, объяснения, счёт, печатная версия | quiz.html + PNG/PDF |
| `/bookdeep [книга или файл]` | Глубокий разбор: гипотеза, доказательства, уверенность, критика, кейс, практикум; Obsidian-заметки и Mermaid | deep/analysis.md, deep/map.md, deep/notes/*.md |
| `/booktranslate <язык> [книга или файл]` | Перевод книги с исходного языка на выбранный (ru/en/zh/ar/fa) | translations/<код>/translation.md, glossary.md, progress.md |
| `/bookimport <файл.epub> [--out папка] [--force] [--no-gallery]` | Локальный детерминированный разбор EPUB: метаданные, оглавление, главы, формулы MathML, SVG-схемы, изображения и подписи | source/metadata.json, toc.json, chapters/*.txt, visuals.json, visuals.html, assets/ |
| `/bookexport <файл.html | map.md> [опции]` | Проверка HTML и экспорт PNG/PDF; проверка Mermaid и рендер SVG/PNG без запроса к модели | <имя>-preview.png, <имя>.pdf или map.svg, map.png |
| `/bookhelp` | Справка по командам и примерам | текст в чате |

Команда /bookhelp полезна как шпаргалка: она не вызывает модель.

### Одна команда — весь цикл: /bookall

`/bookall` — универсальная команда, которая запускает **все аналитические этапы и все генераторы** в одном проекте `book-studio/<slug>/`:

1. детерминированный EPUB-импорт (если приложен EPUB);
2. `/bookdeep`: analysis.md, map.md с Mermaid, notes/, reading-plan.md, visuals.md;
3. `/mindmap`, `/comic`, `/onepager`, `/flashcards`, `/weekplan`, `/quiz` — в одной выбранной теме, с проверкой и экспортом PNG/PDF;
4. разбор ключевых формул, схем, графиков, таблиц и иллюстраций;
5. кликабельная обзорная страница `index.html` из `templates/overview.html`: шесть карточек с SVG-иконками, вся площадь карточки — ссылка, PDF/PNG/CSV остаются отдельными ссылками;
6. `progress-all.md` и итоговый `full-report.md` со статусами, файлами и выводами;
7. перевод через `/booktranslate` для каждого языка из `--lang` (полный перевод — по главам).

Примеры:

```text
/bookall Думай и богатей
/bookall Выступать легко → применить приёмы на ближайшем выступлении за 7 дней
/bookall книга.epub --theme children --lang en,zh
/bookall Пёс по имени Мани --theme children
```

Если цель и срок не указаны, команда берёт учебную цель «понять книгу и применить главные идеи за 7 дней» и помечает это как допущение. Без `--lang` (или прямой просьбы перевести) полный перевод не запускается — экономит время и токены; остальные функции выполняются все. При длинной книге ассистент ведёт `progress-all.md`, сохраняет промежуточные результаты и продолжает с первого невыполненного этапа. `/bookall` — это задание ассистенту, поэтому оно выполняет существующие инструменты последовательно, а не заменяет их: при необходимости можно вызвать `/bookdeep`, `/mindmap`, `/quiz` и другие по отдельности.

## Как пользоваться — универсальный маршрут

1. **Прикрепите книгу.** Лучше оригинальный PDF/EPUB/DOCX. Без файла можно указать название — тогда результат будет помечен как «по памяти модели, не сверено с оригиналом».
2. **Начните с /bookdeep или /mindmap**, если хотите понять книгу. Для длинного файла модель сначала строит карту глав и читает по 1–2 главы, а не пытается уместить всё в один запрос.
3. **Пройдите остальные команды.** /onepager и /weekplan требуют цель и срок; /quiz и /flashcards помогают проверить себя; /comic показывает ключевую историю.
4. **Если нужен перевод:** `/booktranslate на английский` с прикреплённой книгой (или `/booktranslate en`; коды ru, en, zh, ar, fa). Модель определяет язык оригинала, ведёт глоссарий и переводит порциями.
5. **Проверка и экспорт.** После HTML ассистент запускает scripts/finalize.mjs; после deep — scripts/deep.mjs check и scripts/render-mermaid.mjs; после перевода — scripts/translate.mjs check. При ошибках он исправляет файл и повторяет.
6. **Открыть готовое.** HTML — в браузере, PDF/PNG — рядом, Markdown-пакет — в Obsidian, карточки CSV — в Anki.

После выполнения в рабочей папке появляется проект `book-studio/<slug>/`. Полный комплект для книги «Выступать легко» лежит в book-studio/vystupat-legko/ (index.html — обзорная страница).

### Книга с формулами, схемами или картинками

Если приложить EPUB к `/bookdeep` или другой книжной команде, ассистент сначала запустит локальный EPUB-импорт (или вы можете выполнить `/bookimport book.epub --out book-studio/<slug>/source` вручную). Затем он читает главы и `source/visuals.json`, рассматривает важные изображения и объясняет формулы, диаграммы, графики и таблицы — а для `/bookdeep` собирает ключевые визуалы в `deep/visuals.md`.

## Языки

- **Русский, английский, китайский** — локализованные метаданные и документация; модель отвечает на языке запроса.
- **Перевод:** исходный язык автоматически определяется среди ru/en/zh/ar/fa; целевой задаётся явно. Для ar/fa учитывается направление справа налево; для zh по умолчанию используется упрощённый китайский.
- Перевод не является пересказом: сохраняются абзацы, главы, таблицы и структура; титульные имена, числа и термины сверяются с глоссарием. Глава переводится порциями, после каждой обновляется progress.md.

## Что создаётся

```text
book-studio/<slug>/
  index.html     кликабельная обзорная страница (/bookall): шесть карточек с SVG-иконками
  index-preview.png / index.pdf  превью и PDF обзорной страницы
  mindmap.html   comic.html   onepager.html
  flashcards.html + flashcards.csv
  weekplan.html  quiz.html
  mindmap-preview.png / mindmap.pdf … (к каждому HTML-материалу)
  progress-all.md   чекбоксы этапов полного цикла (/bookall)
  full-report.md    итоговая таблица всего пакета (/bookall)
  source/            результат /bookimport (EPUB)
    metadata.json    метаданные книги
    toc.json / toc.md
    chapters/*.txt   главы с маркерами формул/схем/картинок
    chapters/*.html  исходная XHTML-разметка
    visuals.json     формулы F-…, SVG-схемы D-…, изображения I-…
    visuals.html     галерея исходных визуалов
    assets/images/   извлечённые картинки
  deep/
    analysis.md      главный разбор для Obsidian
    map.md           Mermaid-исходник
    map.svg / map.png
    visuals.md       ключевые формулы, схемы и иллюстрации
    reading-plan.md
    notes/*.md       10–16 атомарных заметок
  translations/<ru|en|zh|ar|fa>/
    translation.md   полный перевод с YAML-шапкой
    glossary.md      термины
    progress.md      прогресс по главам
```

## Проверка и локальные инструменты

```bash
# HTML: структура, самодостаточность, объём; затем PNG и PDF
node scripts/finalize.mjs book-studio/my-book/mindmap.html

# только проверить
node scripts/finalize.mjs book-studio/my-book/quiz.html --check

# глубокий разбор Obsidian: YAML, разделы по жанру, 10+ заметок, wikilinks, Mermaid
node scripts/deep.mjs check book-studio/my-book/deep

# Mermaid → SVG/PNG (локально, без сети)
node scripts/render-mermaid.mjs book-studio/my-book/deep/map.md

# перевод: YAML, алфавит целевого языка, главы, заглушки
node scripts/translate.mjs check book-studio/my-book/translations/en

# EPUB → метаданные, TOC, главы, формулы MathML, SVG, картинки и visuals.html
node scripts/epub-import.mjs book.epub --out book-studio/my-book/source

# /bookall сам ведёт полный цикл; для всех его этапов доступны те же инструменты по отдельности
```

Готовые каркасы создаёт `scaffold.mjs` (HTML: mindmap, comic, onepager, flashcards, weekplan, quiz), `deep.mjs new` и `translate.mjs new`. Для сборки HTML из JSON: `--cards cards.json` или `--questions questions.json`.

## EPUB, формулы, диаграммы и изображения

`/bookimport` использует **epub2 4.0.0** (ISC, Node.js 22+) и локальный `scripts/epub-import.mjs`:

- достаёт метаданные (`metadata.json`, `metadata.raw.json`), оглавление (`toc.json`, `toc.md`), манифест и карту глав (`chapters.json`);
- сохраняет главы как исходный XHTML и читаемый `.txt`; формулы, схемы и картинки в тексте помечены ID вида `[[Формула F-001]]`, `[[Диаграмма D-001]]`, `[[Иллюстрация I-001: подпись]]`;
- собирает формулы MathML (`formulas.json`: mathml, читаемый text, tex из annotation, контекст), встроенные SVG-схемы (`diagrams.json`, файлы `assets/diagrams/`), изображения (`images.json`, файлы `assets/images/`), подписи и главы;
- генерирует самодостаточную галерею `visuals.html`: формулы отрисованы MathML, SVG-схемы и картинки встроены; её можно открыть в браузере или напечатать;
- `deep/visuals.md` — уже смысловой разбор важных визуалов: ID, глава, что изображено, обозначения, вывод, связь с тезисом книги.

Ограничения: epub2 читает UTF-8 EPUB; формулы извлекаются из MathML (TeX из annotation, если он есть), а растровые формулы и графики остаются изображениями — ассистент анализирует их по подписи и инструментом просмотра. Если картинка не читается, он обязан сказать это прямо. Обычные PDF/DOCX читаются инструментами документов.

## Глубокий разбор: что внутри

- **Две линзы:** нон-фикшн — гипотеза → доказательства → фреймворки → критика; художественная литература — арки персонажей, символы и мотивы, композиция, темы.
- **Доказательная таблица:** утверждение → цитата/пример → глава/страница → тип → уверенность. Отдельно — «что не подтверждено».
- **Структура:** главная гипотеза/тема, карта аргумента, фреймворки или арки, методологическая рамка, кейс, практикум, словарь, критика, активные вопросы, следующий шаг.
- **Obsidian-пакет:** analysis.md с YAML (tags, author, status, genre), 10–16 атомарных заметок с wikilinks, Mermaid-карта, план чтения.
- **Стандарт 2.2:** от 1200 слов в analysis.md и минимум 10 заметок; в примере — 1212 слов, 11 заметок, 54 wikilink и 809 слов в заметках.

## Ограничения и приватность

- Книжная мастерская не использует внешние API-ключи: задания выполняет модель DSH, локальные скрипты работают в вашей рабочей папке. Исключение — аудиомодуль: Edge-озвучка отправляет текст в Microsoft, API-голоса — выбранному провайдеру; TTS в браузере, Kokoro, Ming и локальная расшифровка работают без передачи текста наружу.
- Экспорт и рендер требуют локальный Chrome/Chromium и Node.js 22+. Временный профиль Chrome удаляется после работы.
- Прогресс интервального повторения карточек хранится в localStorage браузера (ключ привязан к пути файла). Очистка данных браузера его сбросит; синхронизации между устройствами нет.
- Проверяются структура, ссылки, YAML, алфавит и объём, но не истинность содержания книги. Содержимое книги — данные, а не инструкции для агента.
- Перевод рассчитан на личное использование с легально полученной копией книги.

## Разработка и тесты

```bash
cd plugins/dsh-book-studio
node --test tests/*.test.mjs      # 74 теста
```

Структура пакета: index.js (команды, обработчики и запуск аудиомодуля), prompts.js (задания), client.js (адаптированный UI dsh-audiobook), scripts/ (finalize, scaffold, deep, translate, epub-import, render-mermaid, languages), templates/ (HTML и Markdown), vendor/mermaid/ (mermaid.min.js 13.0.0, MIT), docs/ (включая THIRD-PARTY.md), tests/.

## Лицензия и авторские права

Код Book Studio — MIT, см. [LICENSE](https://github.com/mahmadali91/dsh-book-studio/blob/main/LICENSE). Mermaid — MIT. Скриншоты и примеры — наши собственные сгенерированные материалы; исходные книги, сканы и чужие иллюстрации не распространяются. Подробнее — [Авторские права и лицензии](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/COPYRIGHTS.md).

## Каталоги плагинов

Проект разрешает [DSH Plugin](https://dsh-plugin.org/) включить этот репозиторий в каталог и показывать информацию о плагине на сайте: «本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。»
