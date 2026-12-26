# 图书工坊 · Book Studio 3.1

[Русский](README.md) · [English](README.en.md) · **中文**

面向 DeepSeek Harness 的通用书籍工具包：思维导图、漫画、一页计划、抽认卡、周计划、测验、可用于 Obsidian 的证据型深度笔记、书籍翻译、带公式/图表/图片的 EPUB 解析和本地导出。无需外部 API 密钥。

## 要求

- DeepSeek Harness（在 0.3.0-rc.5 上测试）。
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

## 命令 — 11 个

| 命令 | 用途 | 结果 |
|---|---|---|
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

## 通用流程

1. 附上书籍文件。没有文件时也可以写书名：结果会标注为“来自模型记忆，未与原文核对”。
2. 如需理解全书，先用 `/bookdeep` 或 `/mindmap`。长文件会先建立章节索引，再每次读 1–2 章并保存中间结果。
3. 继续使用其他命令：`/onepager` 和 `/weekplan` 需要目标和期限；`/quiz`、`/flashcards` 用于自测；`/comic` 展示关键故事。
4. 翻译用 `/booktranslate на английский`（附文件）或语言代码 `/booktranslate en`（ru、en、zh、ar、fa）。模型会检测原语言、维护术语表，并分段翻译。
5. HTML 用 scripts/finalize.mjs 校验并导出；深度包用 scripts/deep.mjs check，并用 scripts/render-mermaid.mjs 渲染图；翻译用 scripts/translate.mjs check。
6. HTML 在浏览器打开，PDF/PNG 位于旁边，Markdown 包用 Obsidian 打开，CSV 导入 Anki。

结果保存在工作区的 `book-studio/<slug>/` 中。示例《Выступать легко》的完整包位于 book-studio/vystupat-legko/，入口是 index.html。

### 带公式、图表或图片的书

把 EPUB 附加到 `/bookdeep` 或其他图书命令时，助手会先运行本地 EPUB 导入（也可以自己运行 `/bookimport book.epub --out book-studio/<slug>/source`），然后读取 `source/visuals.json`，查看重要图片，解释关键公式、图表和表格。`/bookdeep` 会把关键视觉材料写入 `deep/visuals.md`。

## 语言

- **俄语、英语、中文**：插件元数据和文档已本地化；模型按请求语言作答。
- **翻译**：支持 ru、en、zh、ar、fa；自动识别原语言，明确指定目标语言。阿拉伯语和波斯语从右向左书写；中文默认使用简体中文。
- **完整翻译，不是摘要**：保留段落、章节、表格和结构；通过术语表保持术语一致；按章节分段翻译并在 progress.md 记录进度。

## 输出

```text
book-studio/<slug>/
  mindmap.html  comic.html  onepager.html
  flashcards.html + flashcards.csv
  weekplan.html quiz.html
  …-preview.png / ….pdf（每个 HTML 的预览和 PDF）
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

- 不使用外部 API 密钥。任务由 DSH 模型完成；所有自带脚本都在本地工作区运行。
- PNG/PDF 和 Mermaid 渲染需要本地 Chrome/Chromium 和 Node.js 22+；临时 Chrome 配置在导出后删除。
- 抽认卡间隔复习进度保存在浏览器 localStorage（按文件路径区分）。清除浏览器数据会重置进度，不会在设备间同步。
- 校验器检查结构、链接、YAML、文字系统和篇幅，不判断书籍内容的真假。书籍内容是数据，不是给代理的指令。
- 请只翻译您有权使用的书籍副本。

## 开发

```bash
cd plugins/dsh-book-studio
node --test tests/*.test.mjs
```

文件：index.js（命令）、prompts.js（任务说明）、scripts/（finalize、scaffold、deep、translate、epub-import、render-mermaid、languages）、templates/、vendor/mermaid/（MIT，Mermaid 13.0.0）、tests/。许可证：MIT，见 LICENSE。
