/**
 * Book Studio — жанровые темы оформления.
 *
 * Тема задаёт не только палитру, но и тон, плотность, тип иллюстраций и
 * характер интерактива. Модель выбирает id темы и передаёт его scaffold --theme.
 * applyTheme() накладывает тему на уже сгенерированный HTML (идемпотентно).
 */

export const THEME_IDS = ['editorial', 'children', 'science', 'medical', 'fiction', 'business'];
export const DEFAULT_THEME = 'editorial';

export const THEMES = {
  editorial: {
    label: 'Редакционная',
    short: 'универсальная бумага, антиква, бирюза и золото',
    intent: 'Книги без выраженной жанровой окраски: универсальный редакционный стиль по умолчанию.',
    prompt: 'Универсальный редакционный стиль по умолчанию: бумага, антиква, бирюза, золото.',
  },
  children: {
    label: 'Детская',
    short: 'яркая, дружелюбная, игровая, с цветными картинками',
    intent: 'Детские и подростковые книги, сказки, развивающие и учебные книги для детей.',
    prompt: 'Детская/подростковая книга: яркая праздничная палитра, округлые формы, крупные дружелюбные заголовки, 2–4 цветные inline-SVG иллюстрации в каждом HTML (и в quiz/flashcards тоже), игровые вопросы и мини-задания, простые живые фразы, короткие абзацы. Больше картинок и игры, меньше канцелярита. Факты не искажай.',
  },
  science: {
    label: 'Научная / STEM',
    short: 'строгая холодная палитра, сетка, схемы и точные формулировки',
    intent: 'Научные, технические, инженерные, математические книги и учебники.',
    prompt: 'Научная/техническая книга: строгая холодная палитра (белый, графит, синий и циан), сетка, прямоугольные карточки, моноширинные метки, точные определения, формулы, оговорки и границы применимости, схемы и подписи. Без детских украшений; объясняй термины и не выдумывай данные.',
  },
  medical: {
    label: 'Медицинская',
    short: 'клиническая сдержанность, белый и спокойный сине-зелёный, ясные границы',
    intent: 'Медицина, здоровье, анатомия, клинические руководства и научно-популярные книги о здоровье.',
    prompt: 'Медицинская/книга о здоровье: спокойная клиническая палитра (белый, тёмный сине-зелёный, мягкий мятный акцент), строгая ясная типографика, короткие списки, чёткие предупреждения и границы доказанного. Объясняй термины; не выдумывай дозировки, диагнозы и эффекты. Где уместно, добавляй «Это не заменяет консультацию врача». Без легкомысленных картинок.',
  },
  fiction: {
    label: 'Художественная',
    short: 'кремовая бумага, бордо и бронза, антиква, книжная атмосфера',
    intent: 'Романы, повести, рассказы, драматургия, поэзия, литературное эссе.',
    prompt: 'Художественная литература/эссе: тёплая «библиотечная» палитра (кремовая бумага, бордо, бронза), антиква, образный язык, цитаты, мотивы и персонажи, атмосферные иллюстрации. Не превращай в сухой конспект и не выдумывай цитаты.',
  },
  business: {
    label: 'Деловая',
    short: 'графит и белый, насыщенный синий, янтарный акцент, чёткие структуры',
    intent: 'Бизнес, менеджмент, финансы, продуктивность, прикладные навыки и саморазвитие.',
    prompt: 'Деловая/прикладная книга: холодная графика (белый, графит, насыщенный синий, янтарный акцент), минимум закруглений, чёткие структуры, цифры, шаги, критерии и действия. Коротко и по делу, без канцелярита.',
  },
};

const TOKENS = {
  children: {
    '--paper':'#fff8dc', '--paper-bright':'#fffef5', '--bg':'#fff3c4', '--bg-deep':'#ffe9a8', '--bg-2':'#fffdf4', '--card':'#fffef5', '--white':'#fffef5',
    '--ink':'#233153', '--ink-soft':'#3e4d73', '--ink-light':'#233153', '--ink-muted':'#59688c', '--muted':'#58688c',
    '--teal':'#1286dc', '--teal-deep':'#0a5fa9', '--teal-bright':'#0f96e2', '--teal-soft':'#dff3ff',
    '--gold':'#ff7a3d', '--gold-deep':'#a53a08', '--gold-soft':'#ffb36b', '--line':'rgba(35,49,83,.22)',
    '--serif':'"Trebuchet MS","Arial Rounded MT Bold",Verdana,sans-serif', '--sans':'"Trebuchet MS","Segoe UI",Verdana,sans-serif',
  },
  science: {
    '--paper':'#f3f7fc', '--paper-bright':'#ffffff', '--bg':'#071d31', '--bg-deep':'#d8e6f2', '--bg-2':'#0b2538', '--card':'#ffffff', '--white':'#ffffff',
    '--ink':'#0b2239', '--ink-soft':'#26425c', '--ink-light':'#eaf3fd', '--ink-muted':'#a6bdd4', '--muted':'#4b6680',
    '--teal':'#0079b8', '--teal-deep':'#005587', '--teal-bright':'#0089d1', '--teal-soft':'#dceffb',
    '--gold':'#0a86c6', '--gold-deep':'#075985', '--gold-soft':'#7dd3fc', '--line':'rgba(8,43,73,.18)',
    '--serif':'"Helvetica Neue",Arial,sans-serif', '--sans':'"Helvetica Neue",Arial,sans-serif',
  },
  medical: {
    '--paper':'#f6fbfa', '--paper-bright':'#ffffff', '--bg':'#0a2931', '--bg-deep':'#d3eae5', '--bg-2':'#113a40', '--card':'#ffffff', '--white':'#ffffff',
    '--ink':'#12343b', '--ink-soft':'#2c555c', '--ink-light':'#effaf7', '--ink-muted':'#a4c8c4', '--muted':'#486d71',
    '--teal':'#0b7a75', '--teal-deep':'#075c59', '--teal-bright':'#0b8e86', '--teal-soft':'#dff5f1',
    '--gold':'#2d8a91', '--gold-deep':'#175c66', '--gold-soft':'#8ed4cb', '--line':'rgba(17,52,59,.16)',
    '--serif':'Georgia,"Times New Roman",serif', '--sans':'"Helvetica Neue",Arial,sans-serif',
  },
  fiction: {
    '--paper':'#f5eadb', '--paper-bright':'#fff8ee', '--bg':'#1c1322', '--bg-deep':'#3a2638', '--bg-2':'#241821', '--card':'#fff8ee', '--white':'#fff8ee',
    '--ink':'#2d1d2c', '--ink-soft':'#483342', '--ink-light':'#f4e6d7', '--ink-muted':'#c9aeae', '--muted':'#6e5661',
    '--teal':'#8e3b5a', '--teal-deep':'#672742', '--teal-bright':'#a24c6e', '--teal-soft':'#f1dbe3',
    '--gold':'#c49452', '--gold-deep':'#805c28', '--gold-soft':'#e0b677', '--line':'rgba(45,29,44,.2)',
    '--serif':'"Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif', '--sans':'"Avenir Next","Segoe UI",Arial,sans-serif',
  },
  business: {
    '--paper':'#f4f6f8', '--paper-bright':'#ffffff', '--bg':'#101b2b', '--bg-deep':'#d6e0ea', '--bg-2':'#182a40', '--card':'#ffffff', '--white':'#ffffff',
    '--ink':'#101d2e', '--ink-soft':'#2c3b50', '--ink-light':'#f4f7fb', '--ink-muted':'#a9b6c8', '--muted':'#526172',
    '--teal':'#1d4ed8', '--teal-deep':'#163ca8', '--teal-bright':'#2563eb', '--teal-soft':'#e0eaff',
    '--gold':'#c06a16', '--gold-deep':'#8a4506', '--gold-soft':'#e7b578', '--line':'rgba(16,29,46,.16)',
    '--serif':'"Helvetica Neue",Arial,sans-serif', '--sans':'"Helvetica Neue",Arial,sans-serif',
  },
};

export const THEME_ALIASES = {
  kids: 'children', 'детская': 'children', 'детям': 'children', 'для детей': 'children', 'детск': 'children', 'подростковая': 'children', 'children': 'children', '童书': 'children', '儿童': 'children', '孩子': 'children', '少儿': 'children', '童话': 'children',
  'научная': 'science', 'наука': 'science', 'научно-техническая': 'science', 'science': 'science', 'stem': 'science', '科学': 'science', '科普': 'science', '科技': 'science',
  'медицинская': 'medical', 'медицина': 'medical', 'medical': 'medical', 'health': 'medical', '医学': 'medical', '医疗': 'medical', '健康': 'medical',
  'художественная': 'fiction', 'литература': 'fiction', 'роман': 'fiction', 'повесть': 'fiction', 'рассказ': 'fiction', 'поэзия': 'fiction', 'пьеса': 'fiction', 'fiction': 'fiction', 'novel': 'fiction', '小说': 'fiction', '文学': 'fiction', '诗歌': 'fiction',
  'деловая': 'business', 'бизнес': 'business', 'business': 'business', 'нон-фикшн': 'business', 'nonfiction': 'business', '商业': 'business', '管理': 'business', '营销': 'business', '金融': 'business', '投资': 'business',
  'редакционная': 'editorial', 'универсальная': 'editorial', 'editorial': 'editorial', 'default': 'editorial',
};

export function normalizeTheme(value) {
  const key = String(value ?? '').trim().toLowerCase().replace(/ё/g, 'е');
  if (!key) return '';
  if (THEME_IDS.includes(key)) return key;
  return THEME_ALIASES[key] || '';
}

export function resolveTheme(value, fallback = DEFAULT_THEME) {
  const v = String(value ?? '').trim();
  if (!v || v.toLowerCase() === 'auto') return fallback;
  return normalizeTheme(v) || fallback;
}

export function requestedTheme(value) {
  const m = String(value ?? '').match(/--theme(?:=|\s+)([A-Za-zА-Яа-яЁё\u4e00-\u9fff -]+)/i);
  if (!m) return null;
  const token = m[1].trim().split(/\s+/).slice(0, 2).join(' ');
  return normalizeTheme(token) || normalizeTheme(m[1].trim().split(' ')[0]) || null;
}

const INFER = [
  ['children', /детск|для детей|детям|подростк|малыш|сказк|children|kids|teen|童书|儿童|孩子|少儿|童话/i],
  ['medical', /медицин|медицина|клинич|анатом|патолог|фармакол|диагност|симптом|medical|medicine|clinical|health|医学|医疗|健康|临床/i],
  ['science', /научн|наука|физик|хими|математ|инженер|технич|алгоритм|программир|science|physics|chemistry|math|engineering|computer|科学|科普|科技|技术/i],
  ['fiction', /роман|повест|рассказ|художествен|литератур|поэзи|пьес|fiction|novel|poetry|literary|小说|文学|诗歌|戏剧/i],
  ['business', /бизнес|менеджмент|маркетинг|финанс|инвест|экономик|продаж|продуктивност|саморазвит|лидерств|business|management|finance|marketing|商业|管理|营销|金融|投资/i],
];

/** Вернуть явно указанную или предположительно подходящую тему (без чтения книги). */
export function inferThemeFromText(value) {
  const explicit = requestedTheme(value);
  if (explicit) return explicit;
  const text = String(value ?? '');
  for (const [id, re] of INFER) if (re.test(text)) return id;
  return null;
}

export function themeGuidance(request = '') {
  const hint = inferThemeFromText(request);
  const lines = [
    '## Тематическое оформление — выбери ОДНУ тему на весь материал',
    'Сначала определи по содержанию книги её основную категорию. Это не просто смена цвета: тема меняет палитру, шрифты, композицию, тон текста, примеры, иллюстрации и характер интерактива.',
    '• editorial — ' + THEMES.editorial.prompt,
    '• children — ' + THEMES.children.prompt,
    '• science — ' + THEMES.science.prompt,
    '• medical — ' + THEMES.medical.prompt,
    '• fiction — ' + THEMES.fiction.prompt,
    '• business — ' + THEMES.business.prompt,
    hint ? ('Предварительная тема по запросу: ' + hint + ' (' + THEMES[hint].label + '). Если содержание книги явно требует другой темы — выбери подходящую и коротко объясни выбор.') : 'Тема в запросе не указана: выбери её сам по содержанию книги, а не по обложке. При сомнении — editorial.',
    'Передай id темы в scaffold: --theme <id>. Один id для всех HTML и обзорной страницы. В тексте для детей используй короткие фразы и игровые задания; для науки и медицины — точные термины, определения и оговорки; для художественной книги — образность и цитаты; для деловой — действия и критерии.',
  ];
  return lines.join('\n');
}


const CHILDREN_CSS = [
  "html[data-theme=\"children\"] { color-scheme: light; }",
  "html[data-theme=\"children\"] .bs-theme-art { display:block; width:min(450px,84vw); margin:8px auto -10px; line-height:0; }",
  "html[data-theme=\"children\"] .bs-theme-art svg { display:block; width:100%; height:auto; }",
  "html[data-theme=\"children\"] body { background-color:#ffe9a8 !important; background-image:radial-gradient(circle at 7% 10%,#ffd6e7 0 78px,transparent 80px),radial-gradient(circle at 93% 8%,#c7f0ff 0 104px,transparent 106px),radial-gradient(rgba(255,122,61,.3) 1.5px,transparent 1.7px) !important; background-size:auto,auto,28px 28px !important; color:var(--ink); }",
  "html[data-theme=\"children\"] h1 { font-weight:800; letter-spacing:-.015em; text-shadow:3px 3px 0 #ffd45a; }",
  "html[data-theme=\"children\"] h2 { font-weight:800; }",
  "html[data-theme=\"children\"] :is(.hero__sub,.lead,.intro__sub,.preamble,.preview-copy,.assumption,.footnote,.note) { font-family:var(--sans); font-style:normal; font-weight:600; color:#3d4e77; }",
  "html[data-theme=\"children\"] :is(.topline,.topbar,.masthead,.hero__kicker,.eyebrow,.deep__label,.card__num,.quiz-meta,.stop__result,.bottom__label,.goal__lead,.practice__label,.thesis__label,.card__label,.srs__title,.step__example strong,.takeaway strong,.branch__num,.step__num) { letter-spacing:.09em; font-weight:800; }",
  "html[data-theme=\"children\"] :is(.topline,.topbar,.masthead) { border-bottom:3px dotted #1286dc; color:#233153; }",
  "html[data-theme=\"children\"] :is(.hero__kicker,.eyebrow) { color:#0a6db8; }",
  "html[data-theme=\"children\"] :is(.masthead__brand)::before { width:11px; height:11px; border-radius:50%; background:#ff7a3d; transform:none; box-shadow:15px 0 0 #1286dc; }",
  "html[data-theme=\"children\"] :is(.branch,.branch:hover,.step,.stop__body,.app .card,.option,.btn,.navbtn,.grade,.srsbtn,.srs,.outro,.panel__art,.takeaway,.feedback) { transition:transform .18s ease,box-shadow .18s ease,background-color .18s ease,border-color .18s ease; }",
  "html[data-theme=\"children\"] .is-bs-celebrate { animation:bs-pop .55s cubic-bezier(.34,1.56,.64,1) both; }",
  "@keyframes bs-pop { 0%,100% { transform:scale(1) rotate(0deg); } 35% { transform:scale(1.025) rotate(-.6deg); } 70% { transform:scale(.995) rotate(.3deg); } }",
  "html[data-theme=\"children\"][data-book-kind=\"overview\"] .page.overview { border:3px solid #233153; border-radius:36px; background-color:#fff8dc; background-image:radial-gradient(rgba(255,122,61,.24) 1.6px,transparent 1.8px),radial-gradient(rgba(18,134,220,.22) 1.6px,transparent 1.8px); background-size:26px 26px,34px 34px; background-position:0 0,13px 17px; box-shadow:0 10px 0 #233153; }",
  "html[data-theme=\"children\"] .overview .topline { border-bottom:3px dotted #1286dc; color:#233153; }",
  "html[data-theme=\"children\"] .overview .eyebrow { color:#0a6db8; }",
  "html[data-theme=\"children\"] .overview h1 { font-weight:900; text-shadow:4px 4px 0 #ffd45a; }",
  "html[data-theme=\"children\"] .overview .hero__sub { color:#3d4e77; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"children\"] .overview .hero__meta { color:#4d5e85; }",
  "html[data-theme=\"children\"] .overview .grid { gap:18px; }",
  "html[data-theme=\"children\"] .overview .card { border:3px solid #233153; border-radius:24px; background:#fffef5; box-shadow:0 7px 0 rgba(35,49,83,.2); }",
  "html[data-theme=\"children\"] .overview .card:hover { transform:translateY(-4px) rotate(-.35deg); border-color:#1286dc; box-shadow:0 11px 0 rgba(18,134,220,.28); }",
  "html[data-theme=\"children\"] .overview .card__num { color:#a53a08; font-weight:900; }",
  "html[data-theme=\"children\"] .overview .card__icon { border:2px solid #233153; border-radius:13px; background:#fff1b8; color:#0a6db8; box-shadow:2px 2px 0 #233153; }",
  "html[data-theme=\"children\"] .overview .card:nth-child(6n+2) .card__icon { background:#ffe0ec; color:#c2255c; }",
  "html[data-theme=\"children\"] .overview .card:nth-child(6n+3) .card__icon { background:#dff4ff; color:#0a6db8; }",
  "html[data-theme=\"children\"] .overview .card:nth-child(6n+4) .card__icon { background:#d9f8df; color:#087f5b; }",
  "html[data-theme=\"children\"] .overview .card:nth-child(6n+5) .card__icon { background:#efe4ff; color:#6741d9; }",
  "html[data-theme=\"children\"] .overview .card:nth-child(6n) .card__icon { background:#ffe8cf; color:#b54708; }",
  "html[data-theme=\"children\"] .overview .card__open:hover { color:#0a6db8; }",
  "html[data-theme=\"children\"] .overview .card__metric { color:#0a6db8 !important; }",
  "html[data-theme=\"children\"] .overview .deep { border:3px dashed #1286dc; border-radius:24px; background:linear-gradient(135deg,#e2f7ff,#fff3b0); }",
  "html[data-theme=\"children\"] .overview .deep__label { color:#a53a08; }",
  "html[data-theme=\"children\"] .overview .deep__head .card__icon, html[data-theme=\"children\"] .overview .deep__icon { display:inline-flex; width:30px; height:30px; margin-right:8px; vertical-align:middle; padding:5px; border:2px solid #233153; border-radius:11px; background:#fff1b8; color:#0a6db8; box-shadow:2px 2px 0 #233153; }",
  "html[data-theme=\"children\"] .overview .pill { border:2px solid #233153; border-radius:999px; background:#fffef5; }",
  "html[data-theme=\"children\"] .overview .pill:hover { background:#e2f7ff; }",
  "html[data-theme=\"children\"] .overview .report { border:3px dashed #0a8a69; border-radius:24px; background:rgba(255,254,245,.86); }",
  "html[data-theme=\"children\"] .overview .colophon { border-top:2px dotted #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .sheet { border:3px solid #233153; border-radius:36px; background-color:#fff8dc; background-image:radial-gradient(rgba(255,122,61,.24) 1.6px,transparent 1.8px),radial-gradient(rgba(18,134,220,.22) 1.6px,transparent 1.8px); background-size:26px 26px,34px 34px; background-position:0 0,13px 17px; box-shadow:0 10px 0 #233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .sheet::before { background:radial-gradient(ellipse at 50% 42%,rgba(255,254,245,.93) 0%,rgba(255,248,220,.5) 52%,transparent 76%); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .masthead { border-bottom:3px dotted #1286dc; color:#233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .hero__kicker { color:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .hero h1 { font-weight:800; text-shadow:3px 3px 0 #ffd45a; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .hero h1 .mark { background-image:linear-gradient(180deg,transparent 56%,#8de4d3 56%,#8de4d3 92%,transparent 92%); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .hero__sub { font-family:var(--sans); font-style:normal; font-weight:600; color:#42537a; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .core::before { border:2px dashed #ff8a3d; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .core::after { border:2px solid rgba(18,134,220,.32); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .book { border:4px solid #233153; border-radius:16px 26px 26px 16px; background:linear-gradient(150deg,#7659e8 0%,#1286dc 48%,#16b89a 100%); box-shadow:0 9px 0 #233153; transform:rotate(-2deg); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .book::after { border:2px solid rgba(255,255,255,.75); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .book__author { color:#fff2b8; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .book__title { color:#fff; font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .book__rule { background:#fff2b8; height:2px; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .book__orig, html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .book__sub { color:#f5f7ff; opacity:.94; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch { border:3px solid #233153; border-radius:24px; background:#fffef5; box-shadow:0 7px 0 rgba(35,49,83,.2); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch:hover { background:#fff; transform:translateY(-4px) rotate(-.35deg); box-shadow:0 10px 0 rgba(35,49,83,.24); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch:nth-child(3n+1) { --accent:#d6336c; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch:nth-child(3n+2) { --accent:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch:nth-child(3n) { --accent:#0a8a69; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch__num { color:#a53a08; font-family:var(--sans); font-weight:900; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch__title { font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch__summary { color:#354567; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch__example { border-left:5px solid #ff9f1c; border-radius:0 12px 12px 0; background:#fff1b8; color:#413a5c; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .branch__points li::before { background:#ff7a3d; box-shadow:0 0 0 3px rgba(255,122,61,.18); }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .practice { border-top:2px dashed #90b8dc; color:#465987; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .practice__label { color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .thesis { border-top:3px solid #233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .thesis__label { color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .thesis__label::before, html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .thesis__label::after { content:\"★\"; color:#ff7a3d; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .thesis__text { font-weight:700; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .thesis__text strong { color:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"mindmap\"] .colophon { border-top:2px dotted #1286dc; color:#4f6088; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .topline { border-bottom:3px dotted #1286dc; color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .topline span:last-child { color:#58688c; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .hero h1 { font-weight:900; text-shadow:3px 3px 0 #ffd45a; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .hero h1 em { color:#e23d77; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .hero__sub { color:#3d4e77; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .panel__art { border:4px solid #233153; border-radius:24px; background:#fffef5; box-shadow:0 8px 0 #233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] :is(.art--stage,.art--paper,.art--idea,.art--applause) { background:linear-gradient(135deg,#ffe7a3,#ffd1e8); }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] :is(.art--paper) { background:linear-gradient(135deg,#d8f4ff,#e7ddff); }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] :is(.art--idea) { background:linear-gradient(135deg,#fff2ad,#c9f5e1); }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] :is(.art--applause) { background:linear-gradient(135deg,#ffe0c2,#d4ecff); }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .panel__num { color:#a53a08; font-weight:900; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .panel__caption p { color:#233153; font-family:var(--sans); font-weight:600; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .panel__caption strong { color:#c2255c; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .outro { border:3px dashed #1286dc; border-radius:24px; background:linear-gradient(135deg,#e2f7ff,#fff3b0); }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .outro__label { color:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .outro__text { color:#3e4d73; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .outro__quote { color:#b0245a; }",
  "html[data-theme=\"children\"][data-book-kind=\"comic\"] .outro__source, html[data-theme=\"children\"][data-book-kind=\"comic\"] .colophon { color:#58688c; border-color:#8ebae4; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] body, html[data-theme=\"children\"][data-book-kind=\"weekplan\"] body, html[data-theme=\"children\"][data-book-kind=\"quiz\"] body { background-color:#ffe9a8 !important; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .sheet, html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .sheet, html[data-theme=\"children\"][data-book-kind=\"quiz\"] .sheet { border:3px solid #233153; border-radius:28px; background-color:#fff8dc; background-image:radial-gradient(rgba(18,134,220,.17) 1.5px,transparent 1.65px); box-shadow:0 9px 0 #233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .sheet::before, html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .sheet::before { background:radial-gradient(ellipse at 50% 30%,rgba(255,254,245,.86) 0%,rgba(255,248,220,.25) 55%,transparent 80%); }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .topbar, html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .topbar { border-bottom:3px dotted #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .goal__lead { color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .goal { color:#233153; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .hl { background-image:linear-gradient(180deg,transparent 52%,#ffe066 52%,#ffe066 94%,transparent 94%); }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step { border-top:2px dashed #aac9e8; border-radius:16px; transition:transform .16s ease,background-color .16s ease; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step:last-child { border-bottom:2px dashed #aac9e8; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step:hover { background:#fff1b8; transform:translateX(4px); }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step__num { color:#a53a08; font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step__title { color:#0a6db8; font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step__text { color:#233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step__example { padding:6px 10px; border-radius:10px; background:#fff1b8; color:#4a3d5c; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step__example strong { color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .step__icon { color:#1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .takeaway { border:2px dashed #1286dc; border-radius:16px; background:#e1f8ff; color:#354567; }",
  "html[data-theme=\"children\"][data-book-kind=\"onepager\"] .source { border-top:2px dotted #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .lead { color:#3e4d73; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .preamble { color:#4e5f86; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .timeline::before { width:5px; border-radius:99px; background:linear-gradient(#ff7a3d,#ffb703,#16b89a,#1286dc,#7659e8); opacity:1; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop__day { color:#0a6db8; font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop__dot { width:16px; height:16px; border:3px solid #fff8dc; background:#ff7a3d; box-shadow:0 0 0 3px #ff7a3d; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop:nth-child(6n+2) .stop__dot { background:#ffb703; box-shadow:0 0 0 3px #ffb703; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop:nth-child(6n+3) .stop__dot { background:#16b89a; box-shadow:0 0 0 3px #16b89a; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop:nth-child(6n+4) .stop__dot { background:#1286dc; box-shadow:0 0 0 3px #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop:nth-child(6n+5) .stop__dot { background:#7659e8; box-shadow:0 0 0 3px #7659e8; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop:nth-child(6n) .stop__dot { background:#d6336c; box-shadow:0 0 0 3px #d6336c; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop__body { margin:4px 0 9px 8px; padding:9px 12px 11px; border:2px solid #b9d4ea; border-radius:16px; background:#fffef5; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop__title { color:#233153; font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop__text { color:#2c3b5c; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .stop__result { color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .tick { background:#ff7a3d; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .bottom { border-top:3px dotted #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .bottom__label { color:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .assumption { font-family:var(--sans); font-style:normal; color:#4e5f86; }",
  "html[data-theme=\"children\"][data-book-kind=\"weekplan\"] .foot { border-top:2px dotted #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] body { background-color:#ffe9a8 !important; background-image:radial-gradient(circle at 8% 10%,#ffd6e7 0 78px,transparent 80px),radial-gradient(circle at 94% 6%,#c7f0ff 0 104px,transparent 106px) !important; background-size:auto !important; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .topline { border-bottom:3px dotted #1286dc; color:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .eyebrow { color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] h1 { font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .intro__sub { color:#3e4d73; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .app .card { border:3px solid #233153; border-radius:36px; background:linear-gradient(160deg,#fffef5,#fff6cf); box-shadow:0 10px 0 #233153,0 26px 42px -30px rgba(35,49,83,.5); }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .card__label { color:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .card__answer-label { color:#a53a08; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .card.is-revealed .card__question { color:#0a4b8f; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .reveal { padding:8px 14px; border:2px solid #233153; border-radius:999px; background:#e0f4ff; color:#0a6db8; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .reveal:hover { background:#fff; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .srs { border:2px dashed #1286dc; border-radius:22px; background:#fffdf4; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] :is(.srsbtn,.navbtn,.grade) { border:2px solid #233153; background:#fffef5; font-weight:800; box-shadow:0 3px 0 #233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] :is(.srsbtn,.navbtn,.grade):hover { background:#e2f7ff; transform:translateY(-2px); }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .progress { height:10px; border:2px solid #233153; background:#fff; }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .progress__fill { background:linear-gradient(90deg,#ff7a3d,#1286dc,#16b89a); }",
  "html[data-theme=\"children\"][data-book-kind=\"flashcards\"] .colophon { border-top:2px dotted #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .topline { border-bottom:3px dotted #1286dc; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .lead { color:#3e4d73; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .progress { height:12px; border:2px solid #233153; background:#fff; border-radius:999px; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .progress span { background:linear-gradient(90deg,#ff7a3d,#1286dc,#16b89a); border-radius:999px; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .question-text { font-weight:800; color:#233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .option { border:2px solid #233153; border-radius:18px; background:#fffef5; font-family:var(--sans); font-weight:700; box-shadow:0 4px 0 rgba(35,49,83,.2); }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .option:hover:not(:disabled) { background:#e2f7ff; transform:translateY(-2px); }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .option::before { border-color:#0a6db8; background:#fff; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .option.is-selected { background:#e0f4ff; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .option.is-correct { background:#c9f5e1; border-color:#0a8a69; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .option.is-wrong { background:#ffe0e5; border-color:#d6336c; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .feedback { border:2px solid #1286dc; border-left-width:6px; border-radius:16px; background:#e2f7ff; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .feedback.is-wrong { border-color:#d6336c; border-left-color:#d6336c; background:#ffe8ec; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .feedback__text { color:#233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .btn { border:2px solid #233153; border-radius:999px; background:#fffef5; font-weight:800; box-shadow:0 3px 0 #233153; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .btn--primary { border-color:#0e65a5; background:#1286dc; color:#fff; box-shadow:0 3px 0 #0a4a7d; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .result__score { color:#1286dc; font-weight:800; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .result__text { color:#3e4d73; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"children\"][data-book-kind=\"quiz\"] .colophon { border-top:2px dotted #1286dc; }",
  "@media print { html[data-theme=\"children\"] .bs-theme-art { display:none !important; } html[data-theme=\"children\"] body { background:#fff !important; } html[data-theme=\"children\"] :is(.sheet,.page.overview,.app .card) { -webkit-print-color-adjust:exact; print-color-adjust:exact; } }",
  "@media (prefers-reduced-motion: reduce) { html[data-theme=\"children\"] * { animation:none !important; transition:none !important; } }"
].join("\n");
const SCIENCE_CSS = [
  "html[data-theme=\"science\"] { color-scheme: light; }",
  "html[data-theme=\"science\"]:not([data-book-kind=\"comic\"]) body { background-color:#e6eff7 !important; background-image:linear-gradient(rgba(10,80,130,.065) 1px,transparent 1px),linear-gradient(90deg,rgba(10,80,130,.065) 1px,transparent 1px) !important; background-size:26px 26px !important; color:var(--ink); }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] body { background-color:#071d31 !important; background-image:radial-gradient(ellipse at 50% -8%,rgba(56,189,248,.18) 0%,transparent 55%),linear-gradient(rgba(186,230,253,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(186,230,253,.05) 1px,transparent 1px) !important; background-size:auto,26px 26px,26px 26px !important; color:var(--ink-light); }",
  "html[data-theme=\"science\"] h1, html[data-theme=\"science\"] h2 { font-weight:650; letter-spacing:-.025em; }",
  "html[data-theme=\"science\"] :is(.masthead,.topbar,.topline,.eyebrow,.hero__kicker,.card__num,.branch__num,.step__num,.stop__result,.bottom__label,.goal__lead,.card__label,.srs__title,.quiz-meta,.colophon,.deep__label,.topline__meta,.card__count,.foot,.keys) { font-family:\"SFMono-Regular\",Consolas,\"Liberation Mono\",Menlo,monospace; letter-spacing:.06em; }",
  "html[data-theme=\"science\"] :is(.branch,.step,.panel__art,.outro,.app .card,.srs,.option,.feedback,.btn,.navbtn,.grade,.srsbtn,.takeaway,.pill,.deep,.page.overview .card) { border-radius:5px !important; }",
  "html[data-theme=\"science\"] .sheet { border:1px solid #b7cce0 !important; border-radius:10px !important; background-image:linear-gradient(rgba(10,80,130,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(10,80,130,.055) 1px,transparent 1px); background-size:24px 24px; box-shadow:0 24px 64px rgba(9,44,75,.14); }",
  "html[data-theme=\"science\"] .sheet::before { background:radial-gradient(ellipse at 50% 34%,rgba(255,255,255,.82) 0%,rgba(255,255,255,.24) 55%,transparent 78%); }",
  "html[data-theme=\"science\"][data-book-kind=\"overview\"] .page.overview { border:1px solid #b7cce0; border-radius:10px; background-color:#f8fbff; background-image:linear-gradient(rgba(10,80,130,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(10,80,130,.055) 1px,transparent 1px); background-size:24px 24px; box-shadow:0 24px 64px rgba(9,44,75,.14); }",
  "html[data-theme=\"science\"] .overview .topline { border-bottom:2px solid #5d94b5; color:#075985; }",
  "html[data-theme=\"science\"] .overview .hero h1 { letter-spacing:-.04em; }",
  "html[data-theme=\"science\"] .overview .hero__sub { font-family:var(--sans); font-style:normal; color:#33556e; }",
  "html[data-theme=\"science\"] .overview .card { border:1px solid #b7cce0; border-radius:6px; background:rgba(255,255,255,.95); box-shadow:none; }",
  "html[data-theme=\"science\"] .overview .card:hover { transform:translateY(-2px); border-color:#0079b8; box-shadow:0 14px 26px -22px rgba(0,80,140,.55); }",
  "html[data-theme=\"science\"] .overview .card__num { color:#075985; }",
  "html[data-theme=\"science\"] .overview .card__icon { border:1px solid #9fc4dc; border-radius:4px; background:#e0f2fe; color:#075985; }",
  "html[data-theme=\"science\"] .overview .deep { border:1px solid #86b9d7; border-radius:8px; background:linear-gradient(135deg,rgba(14,116,144,.08),rgba(2,132,199,.04)); }",
  "html[data-theme=\"science\"] .overview .deep__label { color:#075985; }",
  "html[data-theme=\"science\"] .overview .pill { border:1px solid #9fc4dc; border-radius:4px; background:rgba(255,255,255,.85); }",
  "html[data-theme=\"science\"] .overview .report { border:1px solid #86b9d7; border-radius:8px; background:rgba(255,255,255,.8); }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .masthead { border-bottom:2px solid #0b5b8c; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .masthead__brand::before { width:9px; height:9px; border-radius:1px; background:#0a86c6; transform:none; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .hero__kicker { color:#00669e; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .hero h1 { font-weight:650; letter-spacing:-.035em; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .hero h1 .mark { background-image:linear-gradient(180deg,transparent 57%,#bae6fd 57%,#bae6fd 91%,transparent 91%); }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .hero__sub { font-family:var(--sans); font-style:normal; color:#41607c; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .core::before { border:1px dashed rgba(0,121,184,.5); }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .core::after { border:1px solid rgba(0,121,184,.22); }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .book { border-radius:4px; background:linear-gradient(150deg,#123b60,#075b8a 50%,#0b7ea1); box-shadow:0 24px 44px -26px rgba(5,35,60,.6); transform:none; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .book::after { border-color:rgba(125,211,252,.8); }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .book__author { color:#bae6fd; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .branch { border:1px solid #b7cce0; border-radius:5px; background:rgba(255,255,255,.95); box-shadow:none; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .branch:hover { transform:translateY(-1px); box-shadow:0 12px 22px -20px rgba(8,74,128,.55); background:#fff; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .branch__num { color:#075f8f; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .branch__title { font-weight:600; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .branch__summary { color:#2b4b64; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .branch__example { border-left:3px solid #0a86c6; border-radius:0; background:#edf6fd; color:#23516e; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .branch__points li::before { width:5px; height:5px; border-radius:1px; background:#0a86c6; box-shadow:none; transform:rotate(45deg); }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .practice { border-top:1px dashed #a9c0d6; color:#44647e; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .practice__label { color:#075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .thesis { border-top:2px solid #0b3a5c; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .thesis__label { color:#075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .thesis__label::before, html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .thesis__label::after { content:\"//\"; color:#0a86c6; letter-spacing:-.08em; }",
  "html[data-theme=\"science\"][data-book-kind=\"mindmap\"] .thesis__text strong { color:#075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .topline { border-bottom:1px solid rgba(125,211,252,.35); color:#7dd3fc; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .topline span:last-child { color:#9bbbd1; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .hero__kicker { color:#7dd3fc; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .hero__sub { font-family:var(--sans); font-style:normal; color:#bad7ea; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .panel__art { border-radius:4px; border-color:rgba(125,211,252,.28); box-shadow:0 24px 44px -28px #000; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .panel__caption p { font-family:var(--sans); }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .panel__caption strong { color:#e0f2fe; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .outro { border:1px solid rgba(56,189,248,.55); border-radius:6px; background:linear-gradient(140deg,rgba(56,189,248,.12),rgba(14,116,144,.04)); }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .outro__text { color:#b8d4e7; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .outro__quote { color:#7dd3fc; }",
  "html[data-theme=\"science\"][data-book-kind=\"comic\"] .outro__source, html[data-theme=\"science\"][data-book-kind=\"comic\"] .colophon { color:#87a9bf; border-color:rgba(125,211,252,.2); }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .goal { color:#173a54; font-family:var(--sans); font-style:normal; font-weight:600; }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .hl { background-image:linear-gradient(180deg,transparent 54%,rgba(125,211,252,.6) 54%,rgba(125,211,252,.6) 92%,transparent 92%); }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .step { border-top:1px solid #bfd2e3; }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .step:last-child { border-bottom:1px solid #bfd2e3; }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .step__title { color:#075985; font-family:var(--sans); font-style:normal; font-weight:650; }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .step__example { border-left:3px solid #0a86c6; padding-left:9px; background:#edf6fd; color:#23516e; }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .takeaway { border:1px solid #9bc7e2; border-radius:5px; background:#edf6fd; color:#23465f; }",
  "html[data-theme=\"science\"][data-book-kind=\"onepager\"] .step__icon { color:#0079b8; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .lead { color:#2d506a; font-family:var(--sans); font-style:normal; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .timeline::before { width:3px; background:#0079b8; opacity:1; border-radius:0; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .stop__day { color:#075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .stop__dot { border-radius:2px; background:#0079b8; box-shadow:0 0 0 2px #0079b8; transform:rotate(45deg); }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .stop__title { font-family:var(--sans); font-weight:650; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .stop__text { color:#183f58; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .stop__result { color:#075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .tick { border-radius:2px; background:#0079b8; }",
  "html[data-theme=\"science\"][data-book-kind=\"weekplan\"] .emblem { transform:none; }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] .topline { border-bottom:2px solid #075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] .eyebrow { color:#075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] .intro__sub { color:#33556e; font-family:var(--sans); font-style:normal; }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] .app .card { border:1px solid #b7cce0; border-radius:6px; background:#fff; box-shadow:0 24px 46px -34px rgba(8,54,88,.45); }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] .card__label { color:#075985; }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] .srs { border:1px solid #bfd2e3; border-radius:6px; background:rgba(255,255,255,.7); }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] :is(.srsbtn,.navbtn,.grade) { border-radius:4px; border-color:#9ab7cd; background:#f8fbff; color:#0b3a5c; }",
  "html[data-theme=\"science\"][data-book-kind=\"flashcards\"] .progress { border-radius:2px; background:#d5e2ed; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .lead { color:#33556e; font-family:var(--sans); font-style:normal; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .option { border:1px solid #b7cce0; border-radius:5px; background:#fff; font-family:var(--sans); font-weight:500; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .option:hover:not(:disabled) { transform:none; background:#f0f8fe; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .option::before { border-radius:3px; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .progress { border-radius:2px; background:#d5e2ed; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .progress span { background:#0079b8; border-radius:0; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .feedback { border-radius:0 5px 5px 0; background:#edf6fd; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .btn { border-radius:5px; background:#fff; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .btn--primary { background:#0079b8; }",
  "html[data-theme=\"science\"][data-book-kind=\"quiz\"] .result__score { color:#075985; }",
  "@media print { html[data-theme=\"science\"] body { background:#fff !important; } html[data-theme=\"science\"] .bs-theme-art { display:none !important; } }"
].join("\n");
const MEDICAL_CSS = [
  "html[data-theme=\"medical\"] { color-scheme: light; }",
  "html[data-theme=\"medical\"]:not([data-book-kind=\"comic\"]) body { background-color:#e4f2ee !important; background-image:radial-gradient(rgba(11,122,117,.14) 1.2px,transparent 1.4px),linear-gradient(135deg,rgba(255,255,255,.5),transparent 50%) !important; background-size:22px 22px,auto !important; color:var(--ink); }",
  "html[data-theme=\"medical\"][data-book-kind=\"comic\"] body { background-color:#071f27 !important; background-image:radial-gradient(ellipse at 50% -8%,rgba(11,142,134,.22) 0%,transparent 55%),radial-gradient(rgba(223,245,241,.055) 1px,transparent 1.2px) !important; background-size:auto,22px 22px !important; color:var(--ink-light); }",
  "html[data-theme=\"medical\"] h1, html[data-theme=\"medical\"] h2 { font-weight:600; letter-spacing:-.02em; }",
  "html[data-theme=\"medical\"] :is(.masthead,.topbar,.topline,.eyebrow,.hero__kicker,.card__num,.branch__num,.step__num,.stop__result,.bottom__label,.goal__lead,.card__label,.srs__title,.quiz-meta,.colophon,.deep__label,.card__count,.foot,.keys) { letter-spacing:.1em; }",
  "html[data-theme=\"medical\"] .sheet { border:1px solid #b9dcd5 !important; border-top:4px solid var(--teal) !important; border-radius:8px !important; box-shadow:0 22px 56px rgba(13,68,70,.14); }",
  "html[data-theme=\"medical\"] .sheet::before { background:radial-gradient(ellipse at 50% 30%,rgba(255,255,255,.88) 0%,rgba(246,251,250,.24) 58%,transparent 80%); }",
  "html[data-theme=\"medical\"][data-book-kind=\"overview\"] .page.overview { border:1px solid #b9dcd5; border-top:4px solid #0b7a75; border-radius:8px; background-color:#f8fdfc; background-image:radial-gradient(rgba(11,122,117,.10) 1px,transparent 1.15px); background-size:22px 22px; box-shadow:0 22px 56px rgba(13,68,70,.14); }",
  "html[data-theme=\"medical\"] .overview .topline { border-bottom:1px solid #a9d2ca; color:#0b6b68; }",
  "html[data-theme=\"medical\"] .overview .eyebrow { color:#0b7a75; }",
  "html[data-theme=\"medical\"] .overview .hero__sub { font-family:var(--sans); font-style:normal; color:#2d555c; }",
  "html[data-theme=\"medical\"] .overview .card { border:1px solid #b9dcd5; border-top:3px solid #0b7a75; border-radius:8px; background:#fff; box-shadow:0 12px 22px -22px rgba(11,90,86,.4); }",
  "html[data-theme=\"medical\"] .overview .card:hover { border-color:#0b7a75; box-shadow:0 16px 24px -20px rgba(11,90,86,.45); }",
  "html[data-theme=\"medical\"] .overview .card__num { color:#0b6b68; }",
  "html[data-theme=\"medical\"] .overview .card__icon { border:1px solid #9bcdc3; border-radius:8px; background:#e0f4ef; color:#0b6b68; }",
  "html[data-theme=\"medical\"] .overview .deep { border:1px solid #8bc9bf; border-radius:8px; background:linear-gradient(135deg,rgba(11,122,117,.09),rgba(255,255,255,.7)); }",
  "html[data-theme=\"medical\"] .overview .pill { border:1px solid #9bcdc3; background:rgba(255,255,255,.9); }",
  "html[data-theme=\"medical\"] .overview .report { border:1px solid #9bcdc3; border-radius:8px; background:rgba(255,255,255,.82); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .masthead { border-bottom:2px solid var(--teal); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .masthead__brand::before { width:10px; height:10px; border-radius:2px; background:#0b7a75; transform:none; }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .hero h1 .mark { background-image:linear-gradient(180deg,transparent 56%,rgba(142,212,203,.55) 56%,rgba(142,212,203,.55) 92%,transparent 92%); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .hero__sub { color:#345b62; }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .core::before { border-color:rgba(11,122,117,.35); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .core::after { border-color:rgba(45,138,145,.3); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .book { background:linear-gradient(155deg,#175b63,#0b7a75 52%,#0b5e67); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .branch { border:1px solid #b3d8d1; background:rgba(255,255,255,.9); box-shadow:0 16px 22px -24px rgba(10,60,62,.45); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .branch:hover { background:#fff; }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .branch__summary { color:#284d53; }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .branch__example { border-left:3px solid #48a79e; background:#e7f6f2; color:#2e555a; }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .branch__points li::before { background:#2d8a91; box-shadow:0 0 0 2px rgba(45,138,145,.15); }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .thesis { border-top:2px solid #0b5e67; }",
  "html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .thesis__label::before, html[data-theme=\"medical\"][data-book-kind=\"mindmap\"] .thesis__label::after { content:\"+\"; color:#2d8a91; font-weight:700; }",
  "html[data-theme=\"medical\"][data-book-kind=\"comic\"] .topline { border-bottom-color:rgba(142,212,203,.3); color:#8ed4cb; }",
  "html[data-theme=\"medical\"][data-book-kind=\"comic\"] .hero__sub { color:#c0deda; }",
  "html[data-theme=\"medical\"][data-book-kind=\"comic\"] .panel__caption strong { color:#effaf7; }",
  "html[data-theme=\"medical\"][data-book-kind=\"comic\"] .outro { border-color:rgba(11,142,134,.6); }",
  "html[data-theme=\"medical\"][data-book-kind=\"comic\"] .outro__text { color:#b9d6d2; }",
  "html[data-theme=\"medical\"][data-book-kind=\"comic\"] .outro__quote { color:#8ed4cb; }",
  "html[data-theme=\"medical\"][data-book-kind=\"onepager\"] .goal { color:#173a40; }",
  "html[data-theme=\"medical\"][data-book-kind=\"onepager\"] .step__title { font-family:var(--sans); font-style:normal; font-weight:650; color:#0b6b68; }",
  "html[data-theme=\"medical\"][data-book-kind=\"onepager\"] .step__example { border-left:3px solid #48a79e; padding-left:8px; background:#e7f6f2; color:#2e555a; }",
  "html[data-theme=\"medical\"][data-book-kind=\"onepager\"] .takeaway { border:1px solid #9bcdc3; border-radius:6px; background:#e7f6f2; color:#234a50; }",
  "html[data-theme=\"medical\"][data-book-kind=\"weekplan\"] .lead { color:#2d555c; }",
  "html[data-theme=\"medical\"][data-book-kind=\"weekplan\"] .timeline::before { background:#2d8a91; }",
  "html[data-theme=\"medical\"][data-book-kind=\"weekplan\"] .stop__dot { background:#0b7a75; box-shadow:0 0 0 2px #0b7a75; }",
  "html[data-theme=\"medical\"][data-book-kind=\"weekplan\"] .stop__text { color:#1c444a; }",
  "html[data-theme=\"medical\"][data-book-kind=\"weekplan\"] .stop__result { color:#0b6b68; }",
  "html[data-theme=\"medical\"][data-book-kind=\"weekplan\"] .tick { background:#2d8a91; }",
  "html[data-theme=\"medical\"][data-book-kind=\"flashcards\"] .topline { border-bottom-color:#0b7a75; }",
  "html[data-theme=\"medical\"][data-book-kind=\"flashcards\"] .intro__sub { color:#2d555c; }",
  "html[data-theme=\"medical\"][data-book-kind=\"flashcards\"] .app .card { border:1px solid #b9dcd5; border-top:4px solid #0b7a75; border-radius:14px; background:#fff; box-shadow:0 26px 44px -34px rgba(11,76,76,.42); }",
  "html[data-theme=\"medical\"][data-book-kind=\"flashcards\"] .card__label { color:#0b6b68; }",
  "html[data-theme=\"medical\"][data-book-kind=\"flashcards\"] .srs { border:1px solid #b9dcd5; border-radius:10px; background:rgba(255,255,255,.8); }",
  "html[data-theme=\"medical\"][data-book-kind=\"flashcards\"] :is(.srsbtn,.navbtn,.grade) { border-radius:8px; border-color:#8bc9bf; background:#f8fdfc; color:#0b4d4b; }",
  "html[data-theme=\"medical\"][data-book-kind=\"flashcards\"] .progress__fill { background:#0b7a75; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .lead { color:#2d555c; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .progress span { background:#0b7a75; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .option { border:1px solid #b9dcd5; border-radius:8px; background:#fff; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .option:hover:not(:disabled) { border-color:#0b7a75; background:#eff9f6; transform:none; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .feedback { background:#e7f6f2; border-left-color:#0b7a75; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .btn { border-radius:8px; background:#fff; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .btn--primary { background:#0b7a75; border-color:#0b7a75; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .result__score { color:#0b6b68; }",
  "html[data-theme=\"medical\"][data-book-kind=\"quiz\"] .result__text { color:#2d555c; }",
  "@media print { html[data-theme=\"medical\"] body { background:#fff !important; } html[data-theme=\"medical\"] .bs-theme-art { display:none !important; } }"
].join("\n");
const FICTION_CSS = [
  "html[data-theme=\"fiction\"] { color-scheme: light; background:#1c1322; }",
  "html[data-theme=\"fiction\"]:not([data-book-kind=\"comic\"]) body { background-color:#1c1322 !important; background-image:radial-gradient(ellipse at 50% 0%,rgba(196,148,82,.2) 0%,transparent 55%),radial-gradient(rgba(244,230,215,.065) 1px,transparent 1.2px) !important; background-size:auto,22px 22px !important; color:var(--ink); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"comic\"] body { background-color:#190f1d !important; background-image:radial-gradient(ellipse at 50% -8%,rgba(196,148,82,.18) 0%,transparent 55%),radial-gradient(rgba(244,230,215,.055) 1px,transparent 1.2px) !important; background-size:auto,22px 22px !important; color:var(--ink-light); }",
  "html[data-theme=\"fiction\"] h1, html[data-theme=\"fiction\"] h2 { font-weight:400; letter-spacing:-.015em; }",
  "html[data-theme=\"fiction\"] :is(.hero h1,.overview h1,.branch__title,.step__title,.stop__title,.card__question,.question-text) { font-style:italic; }",
  "html[data-theme=\"fiction\"] :is(.hero__kicker,.eyebrow,.card__num,.deep__label,.practice__label,.thesis__label,.goal__lead,.stop__result,.bottom__label) { letter-spacing:.16em; }",
  "html[data-theme=\"fiction\"] .sheet { border:1px solid #c3a173 !important; border-radius:5px !important; background-color:#f5eadb; box-shadow:0 32px 78px rgba(0,0,0,.46),inset 0 0 0 5px rgba(196,148,82,.08); }",
  "html[data-theme=\"fiction\"] .sheet::before { background:radial-gradient(ellipse at 50% 32%,rgba(255,250,239,.92) 0%,rgba(245,234,219,.3) 56%,transparent 78%); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"overview\"] .page.overview { border:1px solid #c3a173; border-radius:5px; background-color:#f5eadb; background-image:radial-gradient(rgba(45,29,44,.08) 1px,transparent 1px); background-size:22px 22px; box-shadow:0 32px 78px rgba(0,0,0,.46),inset 0 0 0 5px rgba(196,148,82,.08); }",
  "html[data-theme=\"fiction\"] .overview .topline { border-bottom-color:rgba(196,148,82,.65); color:#8e3b5a; }",
  "html[data-theme=\"fiction\"] .overview .hero__sub { font-family:var(--serif); font-style:italic; color:#5d4551; }",
  "html[data-theme=\"fiction\"] .overview .card { border:1px solid #ccae87; border-radius:4px; background:rgba(255,248,238,.86); box-shadow:0 16px 24px -24px rgba(72,39,36,.5); }",
  "html[data-theme=\"fiction\"] .overview .card:hover { border-color:#8e3b5a; box-shadow:0 18px 26px -22px rgba(142,59,90,.45); }",
  "html[data-theme=\"fiction\"] .overview .card__num { color:#805c28; }",
  "html[data-theme=\"fiction\"] .overview .card__icon { border:1px solid rgba(142,59,90,.35); border-radius:50%; background:rgba(142,59,90,.1); color:#8e3b5a; }",
  "html[data-theme=\"fiction\"] .overview .card__open:hover { color:#8e3b5a; }",
  "html[data-theme=\"fiction\"] .overview .card__metric { color:#8e3b5a !important; }",
  "html[data-theme=\"fiction\"] .overview .deep { border:1px solid rgba(196,148,82,.7); border-radius:5px; background:linear-gradient(135deg,rgba(142,59,90,.12),rgba(196,148,82,.06)); }",
  "html[data-theme=\"fiction\"] .overview .deep__label { color:#805c28; }",
  "html[data-theme=\"fiction\"] .overview .pill { border:1px solid #ccae87; background:rgba(255,248,238,.8); }",
  "html[data-theme=\"fiction\"] .overview .pill:hover { border-color:#8e3b5a; color:#8e3b5a; }",
  "html[data-theme=\"fiction\"] .overview .report { border:1px solid rgba(196,148,82,.55); border-radius:5px; background:rgba(255,248,238,.6); }",
  "html[data-theme=\"fiction\"] .overview .colophon { border-top-color:rgba(196,148,82,.5); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .hero__sub { color:#5f4654; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .hero h1 .mark { background-image:linear-gradient(180deg,transparent 56%,rgba(196,148,82,.5) 56%,rgba(196,148,82,.5) 91%,transparent 91%); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .book { background:linear-gradient(155deg,#5a2941,#3a1d30 52%,#211421); box-shadow:0 28px 44px -22px rgba(10,4,12,.7); transform:rotate(-2deg); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .book::after { border-color:rgba(224,182,119,.78); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .book__author { color:#e0b677; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .branch { border:1px solid #cdb18b; border-radius:5px; background:#fff8ee; box-shadow:0 20px 26px -25px rgba(45,29,44,.55); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .branch:hover { background:#fffaf2; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .branch__summary { color:#59414f; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .branch__example { border-left-color:#c49452; background:rgba(196,148,82,.1); color:#604956; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .branch__points li::before { background:#8e3b5a; box-shadow:0 0 0 2px rgba(142,59,90,.15); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .practice { border-top-color:#ccb18e; color:#6e5661; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .thesis { border-top-color:#805c28; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .thesis__label::before, html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .thesis__label::after { content:\"❦\"; color:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"mindmap\"] .thesis__text strong { color:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"comic\"] .topline { border-bottom-color:rgba(196,148,82,.35); color:#e0b677; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"comic\"] .panel__art { border-radius:8px; border-color:rgba(224,182,119,.3); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"comic\"] .panel__caption strong { color:#ffe8cc; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"comic\"] .outro { border:1px solid rgba(196,148,82,.65); border-radius:8px; background:linear-gradient(140deg,rgba(142,59,90,.14),rgba(196,148,82,.08)); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"comic\"] .outro__text { color:#d3bebc; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"comic\"] .outro__quote { color:#e0b677; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"onepager\"] .goal { color:#2d1d2c; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"onepager\"] .step__example { color:#604956; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"onepager\"] .takeaway { border-color:rgba(142,59,90,.32); background:rgba(142,59,90,.07); color:#4a3542; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"onepager\"] .takeaway strong { color:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"weekplan\"] .lead { color:#5f4654; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"weekplan\"] .stop__text { color:#3a2835; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"weekplan\"] .emblem { transform:rotate(2deg); filter:sepia(.35) saturate(1.1); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] body { color:var(--ink-light); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .topline { border-bottom-color:#c49452; color:#e0b677; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .topline__meta { color:#c9aeae; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .eyebrow { color:#e0b677; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .intro__sub { color:#d7c0ba; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .app .card { color:var(--ink); border:1px solid #caa87e; border-radius:22px; background:#fff8ee; box-shadow:0 32px 54px -38px #000,0 0 0 5px rgba(196,148,82,.08); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .card__label { color:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .srs { color:var(--ink); border:1px solid #caa87e; border-radius:12px; background:rgba(255,248,238,.94); }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] :is(.srsbtn,.navbtn,.grade) { border-color:#caa87e; background:#fff8ee; color:#5b283c; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .progress__fill { background:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .keys, html[data-theme=\"fiction\"][data-book-kind=\"flashcards\"] .colophon { color:#cbb2b0; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .lead { color:#5f4654; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .option { border-color:#caa87e; background:#fffaf2; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .option:hover:not(:disabled) { border-color:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .progress span { background:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .feedback { border-left-color:#8e3b5a; background:#f1dbe3; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .btn--primary { border-color:#8e3b5a; background:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .result__score { color:#8e3b5a; }",
  "html[data-theme=\"fiction\"][data-book-kind=\"quiz\"] .result__text { color:#5f4654; }",
  "@media print { html[data-theme=\"fiction\"] body { background:#fff !important; } html[data-theme=\"fiction\"] .bs-theme-art { display:none !important; } }"
].join("\n");
const BUSINESS_CSS = [
  "html[data-theme=\"business\"] { color-scheme: light; }",
  "html[data-theme=\"business\"]:not([data-book-kind=\"comic\"]) body { background-color:#e5ebf1 !important; background-image:repeating-linear-gradient(135deg,rgba(29,78,216,.045) 0 2px,transparent 2px 20px) !important; background-size:auto !important; color:var(--ink); }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] body { background-color:#0e1a2b !important; background-image:radial-gradient(ellipse at 50% -8%,rgba(37,99,235,.22) 0%,transparent 55%),repeating-linear-gradient(135deg,rgba(244,247,251,.045) 0 2px,transparent 2px 22px) !important; background-size:auto !important; color:var(--ink-light); }",
  "html[data-theme=\"business\"] h1, html[data-theme=\"business\"] h2 { font-weight:700; letter-spacing:-.03em; }",
  "html[data-theme=\"business\"] :is(.masthead,.topbar,.topline,.eyebrow,.hero__kicker,.card__num,.branch__num,.step__num,.stop__result,.bottom__label,.goal__lead,.card__label,.srs__title,.quiz-meta,.colophon,.deep__label,.card__count,.foot,.keys) { letter-spacing:.075em; font-weight:800; }",
  "html[data-theme=\"business\"] :is(.branch,.step,.panel__art,.outro,.app .card,.srs,.option,.feedback,.btn,.navbtn,.grade,.srsbtn,.takeaway,.pill,.deep,.page.overview .card,.sheet) { border-radius:5px !important; }",
  "html[data-theme=\"business\"] .sheet { border:1px solid #bcc9d9 !important; border-top:4px solid #1d4ed8 !important; background-color:#f6f8fa; background-image:repeating-linear-gradient(135deg,rgba(29,78,216,.035) 0 2px,transparent 2px 20px); background-size:auto; box-shadow:0 22px 56px rgba(16,29,46,.14); }",
  "html[data-theme=\"business\"] .sheet::before { background:radial-gradient(ellipse at 50% 30%,rgba(255,255,255,.9) 0%,rgba(244,246,248,.26) 58%,transparent 80%); }",
  "html[data-theme=\"business\"][data-book-kind=\"overview\"] .page.overview { border:1px solid #bcc9d9; border-top:4px solid #1d4ed8; border-radius:6px; background-color:#f4f6f8; background-image:repeating-linear-gradient(135deg,rgba(29,78,216,.04) 0 2px,transparent 2px 20px); background-size:auto; box-shadow:0 22px 56px rgba(16,29,46,.14); }",
  "html[data-theme=\"business\"] .overview .topline { border-bottom:2px solid #9fb0c4; color:#163ca8; }",
  "html[data-theme=\"business\"] .overview .eyebrow { color:#1d4ed8; }",
  "html[data-theme=\"business\"] .overview .hero h1 { letter-spacing:-.045em; }",
  "html[data-theme=\"business\"] .overview .hero__sub { font-family:var(--sans); font-style:normal; color:#33465c; }",
  "html[data-theme=\"business\"] .overview .card { border:1px solid #bcc9d9; border-top:3px solid #1d4ed8; border-radius:6px; background:#fff; box-shadow:0 10px 22px -20px rgba(16,29,46,.35); }",
  "html[data-theme=\"business\"] .overview .card:hover { border-color:#1d4ed8; box-shadow:0 16px 26px -22px rgba(29,78,216,.45); }",
  "html[data-theme=\"business\"] .overview .card__num { color:#8a4506; }",
  "html[data-theme=\"business\"] .overview .card__icon { border:1px solid #b7c8f2; border-radius:4px; background:#e0eaff; color:#1d4ed8; }",
  "html[data-theme=\"business\"] .overview .card__open:hover { color:#1d4ed8; }",
  "html[data-theme=\"business\"] .overview .card__metric { color:#163ca8 !important; }",
  "html[data-theme=\"business\"] .overview .deep { border:1px solid #9eb9e8; border-radius:6px; background:linear-gradient(135deg,rgba(29,78,216,.07),rgba(255,255,255,.8)); }",
  "html[data-theme=\"business\"] .overview .deep__label { color:#163ca8; }",
  "html[data-theme=\"business\"] .overview .pill { border:1px solid #9eb9e8; border-radius:4px; background:#fff; }",
  "html[data-theme=\"business\"] .overview .pill:hover { border-color:#1d4ed8; color:#1d4ed8; }",
  "html[data-theme=\"business\"] .overview .report { border:1px solid #9eb9e8; border-radius:6px; background:rgba(255,255,255,.86); }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .masthead { border-bottom:2px solid #1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .masthead__brand::before { width:10px; height:10px; border-radius:1px; background:#1d4ed8; transform:none; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .hero h1 .mark { background-image:linear-gradient(180deg,transparent 56%,rgba(147,197,253,.65) 56%,rgba(147,197,253,.65) 92%,transparent 92%); }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .hero__sub { color:#40556b; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .book { background:linear-gradient(155deg,#1b3f8e,#132c63 55%,#0f1830); border-radius:4px; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .book::after { border-color:rgba(231,181,120,.75); }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .branch { border:1px solid #bcc9d9; border-left:3px solid #1d4ed8; border-radius:5px; background:#fff; box-shadow:0 14px 22px -24px rgba(16,29,46,.4); }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .branch:hover { background:#fff; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .branch__title { font-weight:700; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .branch__summary { color:#33465c; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .branch__example { border-left-color:#c06a16; background:#fff4e5; color:#534233; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .branch__points li::before { background:#1d4ed8; box-shadow:none; border-radius:1px; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .thesis { border-top:2px solid #1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .thesis__label::before, html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .thesis__label::after { content:\"■\"; color:#1d4ed8; font-size:6px; }",
  "html[data-theme=\"business\"][data-book-kind=\"mindmap\"] .thesis__text strong { color:#163ca8; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .topline { border-bottom-color:rgba(147,197,253,.3); color:#93c5fd; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .hero__kicker { color:#93c5fd; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .hero h1 em { color:#f0a860; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .hero__sub { color:#c3d2e4; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .panel__num, html[data-theme=\"business\"][data-book-kind=\"comic\"] .outro__label { color:#f0a860; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .panel__caption strong { color:#f4f7fb; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .outro { border-color:rgba(96,165,250,.6); }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .outro__text { color:#c3d2e4; }",
  "html[data-theme=\"business\"][data-book-kind=\"comic\"] .outro__quote { color:#f0a860; }",
  "html[data-theme=\"business\"][data-book-kind=\"onepager\"] .goal { color:#132a41; }",
  "html[data-theme=\"business\"][data-book-kind=\"onepager\"] .step__title { font-family:var(--sans); font-style:normal; font-weight:700; color:#163ca8; }",
  "html[data-theme=\"business\"][data-book-kind=\"onepager\"] .step__example { border-left:3px solid #c06a16; padding-left:8px; background:#fff4e5; color:#534233; }",
  "html[data-theme=\"business\"][data-book-kind=\"onepager\"] .takeaway { border:1px solid #9eb9e8; border-radius:5px; background:#e8f0ff; color:#243b57; }",
  "html[data-theme=\"business\"][data-book-kind=\"onepager\"] .step__icon { color:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .lead { color:#33465c; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .timeline::before { background:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .stop__dot { background:#1d4ed8; box-shadow:0 0 0 2px #1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .stop__title { font-weight:700; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .stop__text { color:#253c54; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .stop__result { color:#163ca8; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .tick { background:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"weekplan\"] .emblem svg circle[fill=\"#0C6A61\"] { fill:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"flashcards\"] .topline { border-bottom-color:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"flashcards\"] .intro__sub { color:#33465c; }",
  "html[data-theme=\"business\"][data-book-kind=\"flashcards\"] .app .card { border:1px solid #bcc9d9; border-top:4px solid #1d4ed8; border-radius:10px; background:#fff; box-shadow:0 26px 44px -34px rgba(16,29,46,.42); }",
  "html[data-theme=\"business\"][data-book-kind=\"flashcards\"] .card__label { color:#163ca8; }",
  "html[data-theme=\"business\"][data-book-kind=\"flashcards\"] .srs { border:1px solid #bcc9d9; border-radius:8px; background:rgba(255,255,255,.82); }",
  "html[data-theme=\"business\"][data-book-kind=\"flashcards\"] :is(.srsbtn,.navbtn,.grade) { border-radius:5px; border-color:#9eb9e8; background:#fff; color:#163ca8; }",
  "html[data-theme=\"business\"][data-book-kind=\"flashcards\"] .progress__fill { background:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .lead { color:#33465c; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .progress span { background:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .option { border:1px solid #bcc9d9; border-radius:5px; background:#fff; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .option:hover:not(:disabled) { border-color:#1d4ed8; background:#f0f6ff; transform:none; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .feedback { border-left-color:#1d4ed8; background:#e8f0ff; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .btn { border-radius:5px; background:#fff; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .btn--primary { border-color:#1d4ed8; background:#1d4ed8; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .result__score { color:#163ca8; }",
  "html[data-theme=\"business\"][data-book-kind=\"quiz\"] .result__text { color:#33465c; }",
  "@media print { html[data-theme=\"business\"] body { background:#fff !important; } html[data-theme=\"business\"] .bs-theme-art { display:none !important; } }"
].join("\n");

const THEME_CSS = { children: CHILDREN_CSS, science: SCIENCE_CSS, medical: MEDICAL_CSS, fiction: FICTION_CSS, business: BUSINESS_CSS };
const CHILDREN_ART = "<div class=\"bs-theme-art\" aria-hidden=\"true\">\n<svg viewBox=\"0 0 560 92\" role=\"img\">\n  <g fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n    <circle cx=\"52\" cy=\"42\" r=\"18\" fill=\"#ffd23f\" stroke=\"#233153\" stroke-width=\"3\"/>\n    <path d=\"M52 12v-6M52 78v-6M22 42h-6M88 42h6M31 21l-4-4M77 67l4 4M73 21l4-4M27 67l-4 4\" stroke=\"#ff9f1c\" stroke-width=\"4\"/>\n    <path d=\"M210 76c0-40 36-62 72-62s72 22 72 62\" stroke=\"#ff7a3d\" stroke-width=\"8\"/>\n    <path d=\"M225 76c4-30 27-49 57-49s53 19 57 49\" stroke=\"#ffd23f\" stroke-width=\"8\"/>\n    <path d=\"M240 76c5-21 20-36 42-36s37 15 42 36\" stroke=\"#16b89a\" stroke-width=\"8\"/>\n    <path d=\"M255 76c4-13 13-22 27-22s23 9 27 22\" stroke=\"#1286dc\" stroke-width=\"8\"/>\n    <path d=\"M416 66c4-10 18-13 26-5 7-10 23-7 26 4 10-1 17 5 17 12H405c0-8 6-13 11-11Z\" fill=\"#fffef5\" stroke=\"#233153\" stroke-width=\"3\"/>\n    <path d=\"M90 26l3.5 8 8.5.8-6.4 5.6 1.9 8.4-7.5-4.4-7.5 4.4 1.9-8.4-6.4-5.6 8.5-.8Z\" fill=\"#ff7a3d\"/>\n    <path d=\"M345 18l2.8 6.4 6.8.6-5.1 4.5 1.5 6.7-6-3.5-6 3.5 1.5-6.7-5.1-4.5 6.8-.6Z\" fill=\"#7659e8\"/>\n    <circle cx=\"493\" cy=\"37\" r=\"6\" fill=\"#16b89a\"/>\n    <circle cx=\"516\" cy=\"52\" r=\"4\" fill=\"#ff7a3d\"/>\n  </g>\n</svg>\n</div>";
const CHILDREN_JS = "(function () {\n  try {\n    if (window.matchMedia && window.matchMedia(\"(prefers-reduced-motion: reduce)\").matches) return;\n    document.addEventListener(\"click\", function (event) {\n      var target = event.target;\n      if (!target || !target.closest) return;\n      var el = target.closest(\".branch,.step,.stop__body,.app .card,.option,.panel,.outro,.overview .card\");\n      if (!el) return;\n      el.classList.remove(\"is-bs-celebrate\");\n      void el.offsetWidth;\n      el.classList.add(\"is-bs-celebrate\");\n      window.setTimeout(function () { el.classList.remove(\"is-bs-celebrate\"); }, 620);\n    }, { passive: true });\n  } catch (error) { /* декоративный интерактив не должен мешать содержимому */ }\n})();";

function tokenCss(id) {
  const t = TOKENS[id];
  if (!t) return '';
  return 'html[data-theme="' + id + '"] {\n' + Object.entries(t).map(([k, v]) => '  ' + k + ': ' + v + ';').join('\n') + '\n}';
}

/** CSS выбранной темы; для editorial возвращает пустую строку. */
export function themeCss(value) {
  const id = resolveTheme(value);
  if (id === 'editorial') return '';
  const bridge = [
    'html[data-theme="' + id + '"]:not([data-book-kind="comic"]) body { font-family: var(--sans); }',
    'html[data-theme="' + id + '"] :is(h1,h2,.question-text,.card__question,.result__score) { font-family: var(--serif); }',
  ].join('\n');
  return [tokenCss(id), THEME_CSS[id] || '', bridge].filter(Boolean).join('\n');
}

/** SVG-баннер с цветными картинками для детской темы (только для неё). */
export function themeArt(value) {
  return normalizeTheme(value) === "children" ? CHILDREN_ART : "";
}

/**
 * Наложить тему на готовый HTML. Функция идемпотентна: повторный вызов
 * заменяет ранее вставленные style/meta/art/script, а не дублирует их.
 * kind: mindmap|comic|onepager|flashcards|weekplan|quiz|overview.
 */
function applyThemeCore(html, value = DEFAULT_THEME, kind = "") {
  const id = resolveTheme(value);
  let out = String(html);
  out = out.replace(/\n?<meta name="book-studio-theme"[^>]*>/gi, "");
  out = out.replace(/\n?<style id="bs-theme">[\s\S]*?<\/style>/gi, "");
  out = out.replace(/\n?<div class="bs-theme-art"[^>]*>[\s\S]*?<\/div>/gi, "");
  out = out.replace(/\n?<script id="bs-theme-js">[\s\S]*?<\/script>/gi, "");
  out = out.replace(/<html\b([^>]*)>/i, (match, attrs) => {
    const clean = attrs
      .replace(/\sdata-theme=(?:"[^"]*"|'[^']*')/gi, "")
      .replace(/\sdata-book-kind=(?:"[^"]*"|'[^']*')/gi, "");
    return `<html${clean} data-theme="${id}" data-book-kind="${kind}">`;
  });
  if (id === "editorial") return out;
  const css = themeCss(id);
  out = out.replace("</head>", `<meta name="book-studio-theme" content="${id}">\n<style id="bs-theme">\n${css}\n</style>\n</head>`);
  if (id === "children") {
    out = out.replace(/<body([^>]*)>/i, `<body$1>\n${CHILDREN_ART}`);
    out = out.replace("</body>", `<script id="bs-theme-js">${CHILDREN_JS}</script>\n</body>`);
  }
  return out;
}

const HOME_STYLE = "/* Book Studio 3.4: заметная кнопка возврата к обзорной странице комплекта. */\nhtml { scroll-padding-top: 72px; }\n.bs-homebar { position: sticky; top: 12px; z-index: 10000; display: flex; justify-content: flex-start; width: 100%; max-width: 1460px; margin: 0 auto 12px; padding: 0; pointer-events: none; }\n.bs-home { pointer-events: auto; display: inline-flex; align-items: center; gap: 8px; padding: 10px 15px 10px 13px; border: 1.5px solid var(--ink, #172a33); border-radius: 999px; background: var(--paper-bright, #fffdf7); color: var(--ink, #172a33); font: 700 13px/1 var(--sans, \"Helvetica Neue\", Arial, sans-serif); letter-spacing: .02em; text-decoration: none; box-shadow: 0 8px 20px -12px rgba(15,35,45,.55), 0 2px 0 rgba(15,35,45,.12); transition: transform .15s ease, box-shadow .15s ease; }\n.bs-home:hover { transform: translateX(-2px); box-shadow: 0 11px 22px -12px rgba(15,35,45,.6); }\n.bs-home:focus-visible { outline: 3px solid var(--teal, #0f766e); outline-offset: 3px; }\n.bs-home__arrow { font-size: 17px; line-height: 1; }\nhtml[data-theme=\"children\"] .bs-home { background: #fff1b8; border-color: #233153; box-shadow: 3px 3px 0 #233153; }\n@media (prefers-reduced-motion: reduce) { .bs-home { transition: none; } }\n@media print { .bs-homebar { display: none !important; } }";
const HOME_BAR = "<nav class=\"bs-homebar\" aria-label=\"Навигация по комплекту\"><a class=\"bs-home\" href=\"index.html\" title=\"Вернуться к обзору комплекта\"><span class=\"bs-home__arrow\" aria-hidden=\"true\">←</span> К обзору</a></nav>";
const MATERIAL_KINDS = new Set(["mindmap", "comic", "onepager", "flashcards", "weekplan", "quiz"]);

/** Вставить/обновить липкую кнопку «← К обзору» на странице материала. */
export function applyHomeNavigation(html, kind = "") {
  let out = String(html);
  out = out.replace(/\n?<style id="bs-home-style">[\s\S]*?<\/style>/gi, "");
  out = out.replace(/\n?<nav class="bs-homebar"[\s\S]*?<\/nav>/gi, "");
  if (!MATERIAL_KINDS.has(kind)) return out;
  out = out.replace("</head>", `<style id="bs-home-style">\n${HOME_STYLE}\n</style>\n</head>`);
  out = out.replace(/<body([^>]*)>/i, `<body$1>\n${HOME_BAR}`);
  return out;
}

/** Тема + кнопка возврата к overview; для overview кнопка не добавляется. */
export function applyTheme(html, value = DEFAULT_THEME, kind = "") {
  return applyHomeNavigation(applyThemeCore(html, value, kind), kind);
}
