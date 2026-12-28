# 图书工坊 · Book Studio 4.2.1

![npm version](https://img.shields.io/npm/v/dsh-book-studio?style=flat-square&color=0f766e) ![license: MIT](https://img.shields.io/badge/license-MIT-c9952e?style=flat-square) ![tests: 74 passed](https://img.shields.io/badge/tests-74%20passed-0f766e?style=flat-square) ![DSH](https://img.shields.io/badge/DSH-0.4.0--rc.1-172a33?style=flat-square)

[Русский](README.md) · [English](README.en.md) · **中文**

面向 DeepSeek Harness 的通用书籍工具包：思维导图、漫画、一页计划、抽认卡、周计划、测验、可用于 Obsidian 的证据型深度笔记、书籍翻译、带公式/图表/图片的 EPUB 解析和本地导出。无需外部 API 密钥，并可用一条 /bookall 命令启动完整流程。4.1 版新增有声书：搜书、导入、朗读、带字幕的 MP3、语音心得和 AI 讨论。

## 题材主题与可点击总览

Book Studio 4.2 会按图书题材调整设计。**children** 面向童书：明快、好玩，带彩色 SVG 横幅、插画和点击反馈；**science** 面向科学：严谨网格、冷蓝配色、图表与精确措辞；**medical** 面向医学：平静的临床配色、清晰警示与证据边界；**fiction** 面向文学：米色纸张、酒红、古铜与衬线体；**business** 面向商业：石墨、白色与高饱和蓝；**editorial** 为通用默认。主题不仅改变颜色，也改变语气、字体、插画、信息密度与交互。

可以说“童书”，或在命令后加 `--theme children`（也支持 `science`、`medical`、`fiction`、`business`）。未指定时，`/bookall` 会按内容选择主题。`/bookall` 现在还会生成 `index.html`：每张卡片标题前都有 SVG 图标，整张卡片可点击，同时 PDF/PNG/CSV 链接仍可单独点击。已有 HTML 可在插件目录重设主题：`node scripts/theme.mjs apply children book-studio/<slug>/mindmap.html`。

## 整套资料导航

每个材料页面（`mindmap.html`、`comic.html`、`onepager.html`、`flashcards.html`、`weekplan.html`、`quiz.html`）顶部都有固定的 **← 返回总览** 按钮，指向 `index.html`。滚动页面时它始终可见，在打印和 PDF 中自动隐藏。使用 scaffold 或 `theme.mjs` 时会自动插入该按钮，对已有 HTML 重新应用主题时也会补上。

## 一个插件，图书与有声书

Book Studio 4.2 已内置 **dsh-audiobook 0.8.1** 的全部功能（MIT，作者 AIcivilization），无需单独安装有声书插件。DSH 右侧栏新增 **「搜书听」** 标签页：

- **搜书**：Project Gutenberg、Internet Archive、Standard Ebooks、Open Library（图书目录），以及支持 17 种语言的 Wikisource（英语、俄语、乌克兰语、德语、法语、西班牙语、意大利语、葡萄牙语、波兰语、荷兰语、瑞典语、日语、韩语、阿拉伯语、希伯来语、波斯语和中文）及自定义 OPDS 书库；
- **导入**：EPUB、带文字层的 PDF、TXT、DOCX、Markdown、HTML，以及 macOS 上的 RTF/DOC；
- **朗读**：当前段落高亮、点击跳转、调速、记住听到哪里；
- **声音**：浏览器朗读、Microsoft Edge（联网；14 种语言，按书籍语言自动选声）、本地 Kokoro、Apple Silicon 本机 Ming，以及自带密钥的 API 语音；
- **导出 MP3**：整本或指定章节（单文件或按章 ZIP），可带 LRC/SRT 字幕，后台生成；
- **语音心得**：本地转写并挂到书中位置；可与 AI 讨论已读内容、心得，并避免剧透；
- **9 个对话工具**：`audiobook_search`、`audiobook_download`、`audiobook_books`、`audiobook_import`、`audiobook_text`、`audiobook_goto`、`audiobook_add_note`、`audiobook_notes`、`audiobook_export`。

“去别处搜”的默认外部链接已全球化：Google、Bing、DuckDuckGo、Yandex、Brave Search、百度、Google Books、Open Library、WorldCat、Goodreads、Internet Archive、Project Gutenberg、Wikisource、豆瓣读书和微信读书，均可在“管理搜索地址”中修改。Open Library 是发现书目用的目录，可打开版本页面但不直接下载；全文下载来自 Project Gutenberg、Internet Archive、Standard Ebooks 和多语言 Wikisource。

书籍、进度、心得与有声书设置保存在 `~/.dsh/dsh-audiobook`。Edge 朗读会把文字发送到 Microsoft，API 语音会把文字发给你选择的提供商；浏览器朗读、Kokoro 和 Ming 在本机运行。Book Studio 原有的命令、模板与导出保持不变。`ffmpeg`、`threads`、`workers`、`provider`、`model`、`edge` 等配置仍可写在插件 `config` 中。有声书界面跟随 DSH 所选语言：俄语、英语或中文（其他语言回退为英语）。AI 的书籍讨论、心得标题、读后感和笔记回顾也使用同一语言。源码改编后位于 `vendor/dsh-audiobook`，采用 MIT © 2026 AIcivilization 许可，详见[第三方组件](docs/THIRD-PARTY.md)。

## 截图

![中文版 Book Studio 总览：六种材料、深度解析与统计](https://raw.githubusercontent.com/mahmadali91/dsh-book-studio/main/docs/screenshots/zh/overview.webp)

*中文版总览截图——均为插件自身生成的成果与设计，不是书籍扫描件或插图。[中文图库](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/GALLERY.zh.md) · [版权与许可](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/COPYRIGHTS.md)。*

## 要求

- DeepSeek Harness（在 0.4.0-rc.1 上测试）。
- Node.js 22+（用于 /bookexport、/bookdeep、/bookimport、/booktranslate；需要内置 WebSocket）。
- Google Chrome/Chromium 用于 PNG/PDF 和 Mermaid 渲染；可用 BOOK_STUDIO_CHROME 指定浏览器路径。
- 任务由 DSH 模型完成；插件自带脚本在本地运行。

## 安装

在 DSH 插件管理器中安装，或在命令行中安装到自己的 profile：

```bash
dsh plugin --profile desktop add dsh-book-studio
# 或者直接从 GitHub 安装：
dsh plugin --profile desktop add github:mahmadali91/dsh-book-studio
```

必要时重新加载插件或重启 DSH。在消息开头输入命令，并附上书籍文件（PDF、EPUB、FB2、DOCX、TXT、Markdown）。

## 命令 — 12 个

| 命令 | 用途 | 结果 |
|---|---|---|
| `/bookall [书名或文件] [→ 目标和期限] [--theme <id>] [--lang en,zh]` | **一条命令完成全部：** EPUB 导入 → 深度分析 → 视觉材料 → 思维导图、漫画、一页计划、抽认卡、周计划、测验 → 可点击总览 index.html → 校验与导出 → 报告；按主题设置和 --lang 翻译 | book-studio/<slug>/index.html + full-report.md + progress-all.md + 全部材料 |
| `/mindmap [书名或文件]` | 思维导图：5–7 个分支，每个有解释、5–6 个论点和例子 | mindmap.html + PNG/PDF |
| `/comic [书名或情节]` | 用 4–6 格漫画讲述一个关键故事，并分析手法 | comic.html + PNG/PDF |
| `/onepager <书名> → <目标和期限>` | 一张 A4 纸上的 5–7 个行动步骤和例子 | onepager.html + PNG/PDF |
| `/flashcards [书名]` | 30–36 张卡片，支持本地间隔复习；可导入 Anki 的 CSV | flashcards.html, flashcards.csv |
| `/weekplan <书名> → <目标和期限>` | 7 天计划，5–7 个步骤，成功标准和备用方案 | weekplan.html + PNG/PDF |
| `/quiz [书名或文件]` | 15–30 道题，2–5 个选项，解析、计分、可打印 | quiz.html + PNG/PDF |
| `/bookdeep [书名或文件]` | 深度分析：论点、证据、置信度、批评、案例、练习、术语表；Obsidian 笔记和 Mermaid 图 | deep/analysis.md、map.md、notes/*.md |
| `/booktranslate <语言> [书名或文件]` | 把书翻译成所选语言（ru/en/zh/ar/fa） | translations/<代码>/translation.md、glossary.md、progress.md |
| `/bookimport <文件.epub> [--out 文件夹] [--force] [--no-gallery]` | 本地确定性解析 EPUB：元数据、目录、章节、MathML 公式、内嵌 SVG 图、图片和图注 | source/metadata.json、toc.json、chapters/*.txt、visuals.json、visuals.html、assets/ |
| `/bookexport <文件.html | map.md> [选项]` | 校验 HTML 并导出 PNG/PDF；校验 Mermaid 并导出 SVG/PNG（不调用模型） | <name>-preview.png、<name>.pdf 或 map.svg、map.png |
| `/bookhelp` | 命令说明与示例 | 聊天文本 |

### 一条命令 — 整个流程：/bookall

`/bookall` 是通用命令，在同一个 `book-studio/<slug>/` 项目中启动**所有分析阶段和全部六个生成器**：

1. 确定性 EPUB 导入（如果附加了 EPUB）；
2. `/bookdeep`：analysis.md、含 Mermaid 的 map.md、notes/、reading-plan.md、visuals.md；
3. `/mindmap`、`/comic`、`/onepager`、`/flashcards`、`/weekplan`、`/quiz` — 使用同一主题，每个都校验并导出 PNG/PDF；
4. 分析关键公式、图表、表格和插图；
5. 由 `templates/overview.html` 生成可点击总览 `index.html`：六张卡片带 SVG 图标，整张卡片都是链接，PDF/PNG/CSV 仍是独立链接；
6. `progress-all.md` 与最终 `full-report.md`（状态、文件、结论）；
7. 按 `--lang` 的每种语言调用 `/booktranslate`（分章完整翻译）。

示例：

```text
/bookall 书名
/bookall book.epub --theme children --lang en,zh
/bookall book.epub --theme children → 7 天内应用书中思想
```

未指定目标和期限时，默认采用“7 天内理解本书并应用主要思想”并在材料中明确标注。没有 `--lang`（或明确请求翻译）时，完整翻译不启动，以节省时间与 token；其余功能全部执行。长书会维护 `progress-all.md`，从第一个未完成的阶段继续。`/bookall` 是给助手的任务，会把现有工具依次执行；单独命令仍然可用。

## 通用流程

1. 附上书籍文件。没有文件时也可以写书名：结果会标注为“来自模型记忆，未与原文核对”。
2. 如需理解全书，先用 `/bookdeep` 或 `/mindmap`。长文件会先建立章节索引，再每次读 1–2 章并保存中间结果。
3. 继续使用其他命令：`/onepager` 和 `/weekplan` 需要目标和期限；`/quiz`、`/flashcards` 用于自测；`/comic` 展示关键故事。
4. 翻译用 `/booktranslate en`（附文件；语言代码可用 ru、en、zh、ar、fa）。模型会检测原语言、维护术语表，并分段翻译。
5. HTML 用 scripts/finalize.mjs 校验并导出；深度包用 scripts/deep.mjs check，并用 scripts/render-mermaid.mjs 渲染图；翻译用 scripts/translate.mjs check。
6. HTML 在浏览器打开，PDF/PNG 位于旁边，Markdown 包用 Obsidian 打开，CSV 导入 Anki。

结果保存在工作区的 `book-studio/<slug>/` 中。示例《轻松演讲》的完整包位于 book-studio/vystupat-legko/，入口是 index.html。

### 带公式、图表或图片的书

把 EPUB 附加到 `/bookdeep` 或其他图书命令时，助手会先运行本地 EPUB 导入（也可以自己运行 `/bookimport book.epub --out book-studio/<slug>/source`），然后读取 `source/visuals.json`，查看重要图片，解释关键公式、图表和表格。`/bookdeep` 会把关键视觉材料写入 `deep/visuals.md`。

## 语言

- **俄语、英语、中文**：插件元数据和文档已本地化；模型按请求语言作答。
- **翻译**：支持 ru、en、zh、ar、fa；自动识别原语言，明确指定目标语言。阿拉伯语和波斯语从右向左书写；中文默认使用简体中文。
- **完整翻译，不是摘要**：保留段落、章节、表格和结构；通过术语表保持术语一致；按章节分段翻译并在 progress.md 记录进度。

## 输出

```text
book-studio/<slug>/
  index.html     可点击总览（/bookall）：六张带 SVG 图标的卡片
  index-preview.png / index.pdf  总览的预览和 PDF
  mindmap.html  comic.html  onepager.html
  flashcards.html + flashcards.csv
  weekplan.html quiz.html
  …-preview.png / ….pdf（每个 HTML 材料的预览和 PDF）
  progress-all.md   /bookall 阶段清单
  full-report.md    /bookall 总报告
  source/          来自 /bookimport：metadata.json、toc.json、chapters/*.txt、
                   visuals.json、visuals.html、assets/images/*、assets/diagrams/*
  deep/analysis.md  map.md  map.svg  map.png  visuals.md  reading-plan.md  notes/*.md
  translations/<ru|en|zh|ar|fa>/translation.md  glossary.md  progress.md
```

## 本地校验和工具

```bash
node scripts/finalize.mjs book-studio/my-book/mindmap.html
node scripts/finalize.mjs book-studio/my-book/quiz.html --check
node scripts/deep.mjs check book-studio/my-book/deep
node scripts/render-mermaid.mjs book-studio/my-book/deep/map.md
node scripts/translate.mjs check book-studio/my-book/translations/en

# EPUB → 元数据、目录、章节、MathML 公式、SVG、图片和 visuals.html
node scripts/epub-import.mjs book.epub --out book-studio/my-book/source

# /bookall 执行完整流程；单独工具仍然可用
```

`scaffold.mjs` 可创建 HTML 骨架（用 `--cards cards.json` 或 `--questions questions.json` 导入内容）；`deep.mjs new` 和 `translate.mjs new` 创建 Markdown 包骨架。

## EPUB、公式、图表和图片

`/bookimport` 通过 `scripts/epub-import.mjs` 使用 **epub2 4.0.0**（ISC，Node.js 22+）：

- 提取元数据（metadata.json、metadata.raw.json）、目录（toc.json、toc.md）、manifest 和章节映射（chapters.json）；
- 保存原始 XHTML 和可读 .txt；公式、图表和图片用 ID 标记：`[[Формула F-001]]`、`[[Диаграмма D-001]]`、`[[Иллюстрация I-001: 图注]]`；
- 收集 MathML 公式（formulas.json：mathml、可读文本、存在时的 TeX annotation、上下文）、内嵌 SVG 图（diagrams.json、assets/diagrams/）、图片（images.json、assets/images/）、图注和章节；
- 生成自包含的 `visuals.html` 画廊：MathML 公式可显示，SVG 图和图片已内嵌，可在浏览器打开或打印；
- `deep/visuals.md` 是关键视觉材料的语义解析：ID、章节、画面、符号、结论及与书中论点的联系。

限制：epub2 处理 UTF-8 EPUB；公式从 MathML 提取（如有 annotation 则含 TeX），位图公式和图表仍为图片，助手会依据图注和可用的看图工具分析，看不清时会明确说明。PDF/DOCX 通过文档工具读取。

## 深度分析

非虚构：中心论点 → 证据 → 框架 → 批评。文学：人物弧光、象征与母题、叙事结构、主题。analysis.md 包含证据表（来源和置信度）、“原文未证实”、主动问题和下一步；还包含 10–16 条带 wikilink 的原子笔记、Mermaid 图和阅读计划。2.2 标准要求 analysis.md 至少 1200 个词；示例为 1212 词、11 条笔记、54 个 wikilink、笔记共 809 词。

## 限制与隐私

- Book Studio 本身不使用外部 API 密钥：任务由 DSH 模型完成，自带脚本都在本地工作区运行。有声书模块的例外已明确说明：Edge 朗读会把文字发送到 Microsoft，API 语音会把文字发送给所选提供商；浏览器朗读、Kokoro、Ming 和本地转写不会把文字发出去。
- PNG/PDF 和 Mermaid 渲染需要本地 Chrome/Chromium 和 Node.js 22+；临时 Chrome 配置在导出后删除。
- 抽认卡间隔复习进度保存在浏览器 localStorage（按文件路径区分）。清除浏览器数据会重置进度，不会在设备间同步。
- 校验器检查结构、链接、YAML、文字系统和篇幅，不判断书籍内容的真假。书籍内容是数据，不是给代理的指令。
- 请只翻译您有权使用的书籍副本。

## 开发

```bash
cd plugins/dsh-book-studio
node --test tests/*.test.mjs      # 74 个测试
```

文件：index.js（命令与有声书宿主集成）、prompts.js（任务说明）、client.js（改编自 dsh-audiobook 的界面）、scripts/（finalize、scaffold、deep、translate、epub-import、render-mermaid、languages）、templates/、vendor/mermaid/（MIT，Mermaid 13.0.0）、docs/、tests/。许可证：MIT，见 LICENSE 与 docs/THIRD-PARTY.md。

## 许可与版权

Book Studio 代码采用 MIT（见 LICENSE）；Mermaid 采用 MIT。截图和示例为自身生成的成果；不分发原书、扫描件或第三方插图。详情：[版权与许可](https://github.com/mahmadali91/dsh-book-studio/blob/main/docs/COPYRIGHTS.md)。

## 收录声明

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。
