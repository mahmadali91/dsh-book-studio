# 图书工坊 · Book Studio 3.0

[Русский](README.md) · [English](README.en.md) · **中文**

面向 DeepSeek Harness 的通用书籍工具包：思维导图、漫画、一页计划、抽认卡、周计划、测验、可用于 Obsidian 的证据型深度笔记、书籍翻译和本地导出。无需外部 API 密钥。

## 要求

- DeepSeek Harness（在 0.3.0-rc.5 上测试）。
- Node.js 22+（用于 /bookexport、/bookdeep、/booktranslate；需要内置 WebSocket）。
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

## 命令 — 10 个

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
  deep/analysis.md  map.md  map.svg  map.png  reading-plan.md  notes/*.md
  translations/<ru|en|zh|ar|fa>/translation.md  glossary.md  progress.md
```

## 本地校验和工具

```bash
node scripts/finalize.mjs book-studio/my-book/mindmap.html
node scripts/finalize.mjs book-studio/my-book/quiz.html --check
node scripts/deep.mjs check book-studio/my-book/deep
node scripts/render-mermaid.mjs book-studio/my-book/deep/map.md
node scripts/translate.mjs check book-studio/my-book/translations/en
```

`scaffold.mjs` 可创建 HTML 骨架（用 `--cards cards.json` 或 `--questions questions.json` 导入内容）；`deep.mjs new` 和 `translate.mjs new` 创建 Markdown 包骨架。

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

文件：index.js（命令）、prompts.js（任务说明）、scripts/（finalize、scaffold、deep、translate、render-mermaid、languages）、templates/、vendor/mermaid/（MIT，Mermaid 13.0.0）、tests/。许可证：MIT，见 LICENSE。
