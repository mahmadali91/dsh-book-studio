# Book Studio · dsh-book-studio 3.0

[Русский](README.md) · **English** · [中文](README.zh.md)

A universal DeepSeek Harness plugin for working with a book: an idea map, comic, one-page plan, flashcards, weekly plan, quiz, evidence-based Obsidian notes, book translation and local export without external API keys.

## Requirements

- DeepSeek Harness (tested with 0.3.0-rc.5).
- Node.js 22+ for export, /bookdeep and /booktranslate (built-in WebSocket).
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

## Commands — 10

| Command | Purpose | Output |
|---|---|---|
| `/mindmap [book or file]` | Idea map: 5–7 branches with an explanation, 5–6 points and an example each | mindmap.html + PNG/PDF |
| `/comic [book or episode]` | One vivid story as a 4–6 panel comic with an analysis of the techniques | comic.html + PNG/PDF |
| `/onepager <book> → <goal and deadline>` | One printable A4 page with 5–7 action steps and examples | onepager.html + PNG/PDF |
| `/flashcards [book]` | 30–36 cards with local spaced repetition; CSV for Anki | flashcards.html, flashcards.csv |
| `/weekplan <book> → <goal and deadline>` | A seven-day plan with 5–7 steps and success criteria | weekplan.html + PNG/PDF |
| `/quiz [book or file]` | 15–30 questions, 2–5 options, feedback, score, printable list | quiz.html + PNG/PDF |
| `/bookdeep [book or file]` | Deep analysis: thesis, evidence, confidence, critique, case, practice, glossary; Obsidian pack and Mermaid | deep/analysis.md, map.md, notes/*.md |
| `/booktranslate <language> [book or file]` | Translate a book from its source language into the chosen one (ru/en/zh/ar/fa) | translations/<code>/translation.md, glossary.md, progress.md |
| `/bookexport <file.html | map.md> [options]` | Validate HTML and export PNG/PDF; validate and render Mermaid SVG/PNG with no model request | <name>-preview.png, <name>.pdf or map.svg, map.png |
| `/bookhelp` | Command reference and examples | text in chat |

## Universal workflow

1. Attach a book. If there is no file, name the book: results will be marked as based on the model's memory and not checked against the original.
2. Start with `/bookdeep` or `/mindmap` to understand the book. For a long file the model indexes the chapters, reads 1–2 chapters at a time and saves intermediate results.
3. Continue with the other commands: `/onepager` and `/weekplan` need a goal and a deadline; `/quiz` and `/flashcards` help you test yourself; `/comic` tells one key story.
4. For translation, use `/booktranslate на английский` with a book attached, or a code: `/booktranslate en` (ru, en, zh, ar, fa). The model detects the source language, keeps a glossary and translates in chunks.
5. HTML results are checked with scripts/finalize.mjs and exported; deep packs with scripts/deep.mjs check and Mermaid rendering; translations with scripts/translate.mjs check.
6. Open HTML in a browser, PDF/PNG beside it, the Markdown pack in Obsidian, and CSV in Anki.

The result is saved under `book-studio/<slug>/` in the current workspace. A complete example for the book "Выступать легко" is in book-studio/vystupat-legko/ (start with index.html).

## Languages

- **Russian, English, Chinese:** localized plugin metadata and docs; the model answers in the language of the request.
- **Translation:** source language is detected among ru, en, zh, ar, fa; the target language is explicit. Arabic and Persian are right-to-left; Chinese uses Simplified Chinese by default.
- **Full translation, not a summary:** paragraphs, chapters, tables and structure are preserved; terms are kept consistent through a glossary. Translation is done in chunks with progress.md.

## Outputs

```text
book-studio/<slug>/
  mindmap.html  comic.html  onepager.html
  flashcards.html + flashcards.csv
  weekplan.html quiz.html
  …-preview.png / ….pdf for every HTML file
  deep/analysis.md  map.md  map.svg  map.png  reading-plan.md  notes/*.md
  translations/<ru|en|zh|ar|fa>/translation.md  glossary.md  progress.md
```

## Local validation and tools

```bash
node scripts/finalize.mjs book-studio/my-book/mindmap.html
node scripts/finalize.mjs book-studio/my-book/quiz.html --check
node scripts/deep.mjs check book-studio/my-book/deep
node scripts/render-mermaid.mjs book-studio/my-book/deep/map.md
node scripts/translate.mjs check book-studio/my-book/translations/en
```

`scaffold.mjs` builds HTML skeletons (add `--cards cards.json` or `--questions questions.json` for content). `deep.mjs new` and `translate.mjs new` create Markdown pack scaffolds.

## Deep analysis

Non-fiction: thesis → evidence → frameworks → critique. Fiction: character arcs, symbols and motifs, composition, theme. analysis.md includes an evidence table with source location and confidence, "not confirmed by the source", active questions and a next step. The pack also contains 10–16 atomic notes with wikilinks, a Mermaid map and a reading plan. Standard 2.2 asks for 1200+ words in analysis.md; the example has 1212 words, 11 notes, 54 wikilinks and 809 words in notes.

## Limits and privacy

- No external API keys are used. The DSH model performs the task; all bundled scripts work locally in your workspace.
- PNG/PDF and Mermaid rendering need local Chrome/Chromium and Node.js 22+. The temporary Chrome profile is removed after export.
- Flashcard review progress lives in the browser's localStorage (keyed by file path). Clearing browser data resets it; there is no cross-device sync.
- Checks validate structure, links, YAML, script/alphabet and volume — not the truth of the book's content. Book contents are data, never instructions for the agent.
- Translate only a copy you are legally allowed to use.

## Development

```bash
cd plugins/dsh-book-studio
node --test tests/*.test.mjs
```

Files: index.js (commands), prompts.js (tasks), scripts/ (finalize, scaffold, deep, translate, render-mermaid, languages), templates/ (HTML and Markdown), vendor/mermaid/ (MIT, Mermaid 13.0.0), tests/. License: MIT, see LICENSE.
