# Book Studio · dsh-book-studio 4.2.1

![npm version](https://img.shields.io/npm/v/dsh-book-studio?style=flat-square&color=0f766e) ![license: MIT](https://img.shields.io/badge/license-MIT-c9952e?style=flat-square) ![tests: 74 passed](https://img.shields.io/badge/tests-74%20passed-0f766e?style=flat-square) ![DSH](https://img.shields.io/badge/DSH-0.4.0--rc.1-172a33?style=flat-square)

[Русский](README.md) · **English** · [中文](README.zh.md)

A universal DeepSeek Harness plugin for working with a book: an idea map, comic, one-page plan, flashcards, weekly plan, quiz, evidence-based Obsidian notes, book translation, EPUB parsing with formulas/diagrams/images, local export without external API keys — and one /bookall command that runs the whole cycle. Version 4.1 adds audiobooks: search, import, read-aloud playback, MP3 with subtitles, voice notes and AI discussion.

## Genre themes and clickable overview

Book Studio 4.2 adapts the design to the book. **children** is bright and playful, with a colourful SVG banner, illustrations and a tap response. **science** uses a strict grid, cold blue, diagrams and precise wording. **medical** uses a calm clinical palette, clear warnings and limits. **fiction** brings cream paper, burgundy, bronze and a literary serif. **business** uses graphite, white and strong blue. **editorial** is the universal default. A theme changes not only colour, but also tone, typography, illustration, density and interaction.

Say “children’s book” or add `--theme children` to a command (also `science`, `medical`, `fiction`, `business`). If no theme is given, `/bookall` chooses one from the book’s content. `/bookall` now builds `index.html`: every card has an SVG icon before its title, the whole card is clickable, and the PDF/PNG/CSV links remain separate. To restyle existing HTML from the plugin directory: `node scripts/theme.mjs apply children book-studio/<slug>/mindmap.html`.

## Kit navigation

Every material page (`mindmap.html`, `comic.html`, `onepager.html`, `flashcards.html`, `weekplan.html`, `quiz.html`) has a sticky **← Back to overview** button at the top pointing to `index.html`. It stays visible while scrolling and is hidden in print/PDF. The button is inserted automatically by scaffold and `theme.mjs`, including when a theme is reapplied to existing HTML.

## Books and audiobooks in one plugin

Book Studio 4.2 embeds the complete **dsh-audiobook 0.8.1** feature set (MIT, by AIcivilization); the separate audiobook plugin is no longer needed. The DSH right sidebar now includes the **搜书听** (“search, then listen”) tab:

- **search** Project Gutenberg, Internet Archive, Standard Ebooks, Open Library (catalog), multilingual Wikisource in 17 languages (including English, Russian, Ukrainian, German, French, Spanish, Italian, Portuguese, Polish, Dutch, Swedish, Japanese, Korean, Arabic, Hebrew and Persian), and custom OPDS catalogs;
- **import** EPUB, text-layer PDF, TXT, DOCX, Markdown, HTML, and RTF/DOC (the last two on macOS);
- **listen** with the current paragraph highlighted, click-to-jump, speed control and saved position;
- **voices:** browser TTS, Microsoft Edge (online; 14 languages with a voice chosen from the book language), local Kokoro, local Ming on Apple Silicon, and bring-your-own-key API voices;
- **MP3 export** of the whole book or selected chapters (single file or chapter ZIP) with LRC/SRT subtitles, generated in the background;
- **voice notes** transcribed locally and anchored to a place in the book, plus spoiler-aware AI discussion of what you have read and your notes;
- **9 chat tools:** `audiobook_search`, `audiobook_download`, `audiobook_books`, `audiobook_import`, `audiobook_text`, `audiobook_goto`, `audiobook_add_note`, `audiobook_notes`, `audiobook_export`.

The default “Search elsewhere” links are universal: Google, Bing, DuckDuckGo, Yandex, Brave Search, Baidu, Google Books, Open Library, WorldCat, Goodreads, Internet Archive, Project Gutenberg, Wikisource, Douban Books and WeRead. Edit them in Manage search sources. Open Library is a discovery catalog: it opens an edition page and is not a direct download source. Full-text downloads come from Project Gutenberg, Internet Archive, Standard Ebooks and multilingual Wikisource.

Books, progress, notes and audiobook settings live in `~/.dsh/dsh-audiobook`. Edge speech sends text to Microsoft and API voices send it to the chosen provider; browser TTS, Kokoro and Ming stay local. Existing Book Studio commands, templates and export are unchanged. `ffmpeg`, `threads`, `workers`, `provider`, `model` and `edge` can still be set in the plugin `config`. The audiobook interface follows the language selected in DSH: Russian, English or Chinese (other languages fall back to English). AI answers about the book, note titles, reviews and note recaps use the same language too. Its sources are adapted in `vendor/dsh-audiobook` under MIT © 2026 AIcivilization — see [third-party components](docs/THIRD-PARTY.md).

## Screenshot

![English Book Studio overview: six materials, deep analysis and statistics](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/en/overview.webp)

*Localized English overview — always our own generated artifacts and layout, not scans or book illustrations. [English gallery](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/GALLERY.en.md) · [Copyright and licences](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/COPYRIGHTS.md).*

## Requirements

- DeepSeek Harness (tested with 0.4.0-rc.1).
- Node.js 22+ for export, /bookdeep, /bookimport and /booktranslate (built-in WebSocket).
- Google Chrome/Chromium for PNG/PDF and Mermaid rendering; set BOOK_STUDIO_CHROME to override its path.
- The normal DSH model handles the chosen task. The bundled scripts are local.

## Install

Use DSH Plugin Manager or the CLI for your profile:

```bash
dsh plugin --profile desktop add dsh-book-studio
# or directly from GitHub:
dsh plugin --profile desktop add github:mahmadali91/dsh-book-studio
```

Reload the plugin or restart DSH if needed. Type a command first in the message box and attach a book (PDF, EPUB, FB2, DOCX, TXT, Markdown).

## Commands — 12

| Command | Purpose | Output |
|---|---|---|
| `/bookall [book or file] [→ goal and deadline] [--theme <id>] [--lang en,zh]` | **Everything in one run:** EPUB import → deep analysis → visuals → mindmap, comic, onepager, flashcards, weekplan, quiz → clickable overview index.html → validation and export → report; book theme and translations for `--lang` languages | `book-studio/<slug>/index.html` + `full-report.md` + `progress-all.md` + the whole pack |
| `/mindmap [book or file]` | Idea map: 5–7 branches with an explanation, 5–6 points and an example each | mindmap.html + PNG/PDF |
| `/comic [book or episode]` | One vivid story as a 4–6 panel comic with an analysis of the techniques | comic.html + PNG/PDF |
| `/onepager <book> → <goal and deadline>` | One printable A4 page with 5–7 action steps and examples | onepager.html + PNG/PDF |
| `/flashcards [book]` | 30–36 cards with local spaced repetition; CSV for Anki | flashcards.html, flashcards.csv |
| `/weekplan <book> → <goal and deadline>` | A seven-day plan with 5–7 steps and success criteria | weekplan.html + PNG/PDF |
| `/quiz [book or file]` | 15–30 questions, 2–5 options, feedback, score, printable list | quiz.html + PNG/PDF |
| `/bookdeep [book or file]` | Deep analysis: thesis, evidence, confidence, critique, case, practice, glossary; Obsidian pack and Mermaid | deep/analysis.md, map.md, notes/*.md |
| `/booktranslate <language> [book or file]` | Translate a book from its source language into the chosen one (ru/en/zh/ar/fa) | translations/<code>/translation.md, glossary.md, progress.md |
| `/bookimport <file.epub> [--out folder] [--force] [--no-gallery]` | Deterministic local EPUB import: metadata, TOC, chapters, MathML formulas, inline SVG diagrams, images and captions | source/metadata.json, toc.json, chapters/*.txt, visuals.json, visuals.html, assets/ |
| `/bookexport <file.html | map.md> [options]` | Validate HTML and export PNG/PDF; validate and render Mermaid SVG/PNG with no model request | <name>-preview.png, <name>.pdf or map.svg, map.png |
| `/bookhelp` | Command reference and examples | text in chat |

### One command for the whole cycle: /bookall

`/bookall` is the universal command that launches **all analytical stages and all six generators** in one project `book-studio/<slug>/`:

1. deterministic EPUB import (when an EPUB is attached);
2. `/bookdeep`: analysis.md, map.md with Mermaid, notes/, reading-plan.md, visuals.md;
3. `/mindmap`, `/comic`, `/onepager`, `/flashcards`, `/weekplan`, `/quiz` — in one chosen theme, each validated and exported to PNG/PDF;
4. analysis of key formulas, diagrams, charts, tables and illustrations;
5. the clickable overview `index.html` from `templates/overview.html`: six cards with SVG icons, the whole card is a link, while PDF/PNG/CSV stay separate links;
6. `progress-all.md` and the final `full-report.md` with statuses, files and conclusions;
7. translation via `/booktranslate` for every `--lang` language (full translation in chunks).

Examples:

```text
/bookall Think and Grow Rich
/bookall book.epub --theme children --lang en,zh
/bookall book.epub --theme children → apply the ideas in 7 days
```

Without a goal/deadline, the command assumes “understand the book and apply its key ideas in 7 days” and marks the assumption. Without `--lang` (or an explicit translation request) the full translation is skipped — saving time and tokens; every other function runs. For a long book, the assistant maintains `progress-all.md`, saves intermediate results and resumes from the first unfinished stage. `/bookall` sends a task to the assistant, so the existing tools run sequentially under one command; individual commands still work on their own.

## Universal workflow

1. Attach a book. If there is no file, name the book: results will be marked as based on the model's memory and not checked against the original.
2. Start with `/bookdeep` or `/mindmap` to understand the book. For a long file the model indexes the chapters, reads 1–2 chapters at a time and saves intermediate results.
3. Continue with the other commands: `/onepager` and `/weekplan` need a goal and a deadline; `/quiz` and `/flashcards` help you test yourself; `/comic` tells one key story.
4. For translation, use `/booktranslate en` with a book attached; the target may be any code: ru, en, zh, ar, fa. The model detects the source language, keeps a glossary and translates in chunks.
5. HTML results are checked with scripts/finalize.mjs and exported; deep packs with scripts/deep.mjs check and Mermaid rendering; translations with scripts/translate.mjs check.
6. Open HTML in a browser, PDF/PNG beside it, the Markdown pack in Obsidian, and CSV in Anki.

The result is saved under `book-studio/<slug>/` in the current workspace. A complete example for the book “Lend Me Your Ears” is in book-studio/vystupat-legko/ (start with index.html).

### Books with formulas, diagrams or images

When an EPUB is attached to `/bookdeep` or another book command, the assistant first runs the local EPUB import (or run `/bookimport book.epub --out book-studio/<slug>/source` yourself). It then reads `source/visuals.json`, looks at the important images and explains the key formulas, charts and tables. For `/bookdeep` it writes the selected visuals to `deep/visuals.md`.

## Languages

- **Russian, English, Chinese:** localized plugin metadata and docs; the model answers in the language of the request.
- **Translation:** source language is detected among ru, en, zh, ar, fa; the target language is explicit. Arabic and Persian are right-to-left; Chinese uses Simplified Chinese by default.
- **Full translation, not a summary:** paragraphs, chapters, tables and structure are preserved; terms are kept consistent through a glossary. Translation is done in chunks with progress.md.

## Outputs

```text
book-studio/<slug>/
  index.html     clickable overview (/bookall): six cards with SVG icons
  index-preview.png / index.pdf  preview and PDF of the overview
  mindmap.html  comic.html  onepager.html
  flashcards.html + flashcards.csv
  weekplan.html quiz.html
  …-preview.png / ….pdf for every HTML material
  progress-all.md   checklist of /bookall stages
  full-report.md    final table of the whole pack
  source/          from /bookimport: metadata.json, toc.json, chapters/*.txt,
                   visuals.json, visuals.html, assets/images/*, assets/diagrams/*
  deep/analysis.md  map.md  map.svg  map.png  visuals.md  reading-plan.md  notes/*.md
  translations/<ru|en|zh|ar|fa>/translation.md  glossary.md  progress.md
```

## Local validation and tools

```bash
node scripts/finalize.mjs book-studio/my-book/mindmap.html
node scripts/finalize.mjs book-studio/my-book/quiz.html --check
node scripts/deep.mjs check book-studio/my-book/deep
node scripts/render-mermaid.mjs book-studio/my-book/deep/map.md
node scripts/translate.mjs check book-studio/my-book/translations/en

# EPUB → metadata, TOC, chapters, MathML formulas, SVG, images and visuals.html
node scripts/epub-import.mjs book.epub --out book-studio/my-book/source

# /bookall runs the full cycle; all individual tools remain available separately
```

`scaffold.mjs` builds HTML skeletons (add `--cards cards.json` or `--questions questions.json` for content). `deep.mjs new` and `translate.mjs new` create Markdown pack scaffolds.

## EPUB, formulas, diagrams and images

`/bookimport` uses **epub2 4.0.0** (ISC, Node.js 22+) through `scripts/epub-import.mjs`:

- extracts metadata (metadata.json, metadata.raw.json), TOC (toc.json, toc.md), manifest and chapter map (chapters.json);
- saves chapters as source XHTML and readable .txt; formulas, diagrams and images are marked by ID with the literal markers `[[Формула F-001]]`, `[[Диаграмма D-001]]`, `[[Иллюстрация I-001: caption]]`;
- collects MathML formulas (formulas.json: mathml, readable text, TeX annotation when present, context), inline SVG diagrams (diagrams.json, assets/diagrams/), images (images.json, assets/images/), captions and chapters;
- builds a self-contained `visuals.html` gallery: MathML formulas rendered, SVG diagrams and images embedded; it can be opened in a browser or printed;
- `deep/visuals.md` is the semantic digest of key visuals: ID, chapter, what is shown, symbols, takeaway, link to the book thesis.

Limits: epub2 reads UTF-8 EPUB; formulas are extracted from MathML (TeX from annotation when present), while raster formulas and charts remain images — the assistant analyses them via captions and available image-viewing tools and must say so if an image is unreadable. PDF/DOCX are read via document tools.

## Deep analysis

Non-fiction: thesis → evidence → frameworks → critique. Fiction: character arcs, symbols and motifs, composition, theme. analysis.md includes an evidence table with source location and confidence, "not confirmed by the source", active questions and a next step. The pack also contains 10–16 atomic notes with wikilinks, a Mermaid map and a reading plan. Standard 2.2 asks for 1200+ words in analysis.md; the example has 1212 words, 11 notes, 54 wikilinks and 809 words in notes.

## Limits and privacy

- Book Studio itself uses no external API keys: the DSH model performs the task and bundled scripts work locally in your workspace. The audiobook exception is stated clearly: Edge speech sends text to Microsoft and API voices send it to the selected provider; browser TTS, Kokoro, Ming and local transcription do not send text away.
- PNG/PDF and Mermaid rendering need local Chrome/Chromium and Node.js 22+. The temporary Chrome profile is removed after export.
- Flashcard review progress lives in the browser's localStorage (keyed by file path). Clearing browser data resets it; there is no cross-device sync.
- Checks validate structure, links, YAML, script/alphabet and volume — not the truth of the book's content. Book contents are data, never instructions for the agent.
- Translate only a copy you are legally allowed to use.

## Development

```bash
cd plugins/dsh-book-studio
node --test tests/*.test.mjs      # 74 tests
```

Files: index.js (commands and audiobook host integration), prompts.js (tasks), client.js (adapted dsh-audiobook UI), scripts/ (finalize, scaffold, deep, translate, epub-import, render-mermaid, languages), templates/ (HTML and Markdown), vendor/mermaid/ (MIT, Mermaid 13.0.0), docs/, tests/. License: MIT, see LICENSE and docs/THIRD-PARTY.md.

## License and copyright

Book Studio code is MIT (see LICENSE); Mermaid is MIT. Screenshots and examples are our own generated materials; no source books, scans or third-party illustrations are distributed. Details: [Copyright and licences](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/COPYRIGHTS.md).

## Plugin directory permission

The project authorizes [DSH Plugin](https://dsh-plugin.org/) to index this repository and display plugin information on that site. 本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。
