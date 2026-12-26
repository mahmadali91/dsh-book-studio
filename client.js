/* Adapted from dsh-audiobook 0.8.1 (https://github.com/AIcivilization/dsh-audiobook), MIT License, Copyright (c) 2026 AIcivilization.
   Book Studio changes: ModuleLoader id/name dsh-book-studio, localized DSH UI (ru/en/zh), the iframe receives the active DSH locale,
   and upstream self-update/uninstall controls are removed. The full UI is embedded into the Book Studio bundle. */
/* global window, document */
window.__ModuleLoader__.load({
  id: 'dsh-book-studio',
  factory: (require) => {
    const module = { exports: {} }
    const React = require('react')
    const h = React.createElement
    const { useEffect, useState, useSyncExternalStore } = React

    const PANEL = '/api-dsh-audiobook/panel'
    const SIDEBAR_TAB_ID = 'dsh-audiobook/panel'
    const SIDEBAR_KIND = 'dsh-audiobook'
    const C = {
      text: 'var(--dsw-alias-label-primary, inherit)',
      sub: 'var(--dsw-alias-label-secondary, #888)',
      border: 'var(--dsw-alias-border-l3, rgba(127,127,127,.25))',
      good: '#1f9d55',
      warn: '#c98a12',
      accent: 'var(--dsw-alias-link, #2f6bff)',
      danger: '#c94040',
    }

    const STR = {
      ru: {
        tab: 'Аудиокниги',
        guideTitle: 'Аудиокниги · чтение вслух',
        guideDesc: 'Импортируйте книгу, слушайте и не теряйте место',
        headerNote: 'Обновляется вместе с Book Studio — в DSH → «Плагины».',
        headerVersion: 'в составе Book Studio · v0.8.1',
        msgOpened: 'Открыто в правой панели; закройте настройки, чтобы увидеть.',
        msgNeedConversation: 'Сначала откройте диалог, затем — правую панель.',
        intro: 'Найдите книгу (Project Gutenberg, Wikisource и другие свободные источники; поиск по названию, автору, персонажу или сюжету) или импортируйте свой TXT, EPUB, PDF, Word. Слушайте в правой панели: удерживайте кнопку записи, чтобы сделать заметку или спросить ИИ; книгу можно конвертировать в MP3 с субтитрами.',
        checking: 'Проверяю…',
        browserTts: 'Озвучка браузером: устанавливать ничего не нужно, используются голоса устройства.',
        edgeReady: 'Голосовой компонент Microsoft Edge установлен{ver} — нужен интернет.',
        edgeError: 'Голосовой компонент Microsoft Edge не установлен. Попробуйте установить его заново в панели: «Голос → Microsoft Edge».',
        edgeInstalling: 'Голосовой компонент Microsoft Edge устанавливается в фоне — обычно от нескольких секунд до минуты.',
        llmReady: 'ИИ (вопросы, заметки, отзывы, поиск книг) использует: {llm} (модель DSH по умолчанию; можно изменить в настройках плагина).',
        llmMissing: 'Нет доступной модели: выберите модель DSH по умолчанию, иначе вопросы к ИИ, обработка заметок и поиск книг недоступны.',
        asrReady: 'Голосовой ввод: модель распознавания готова (распознаёт локально; голос никуда не передаётся, сохраняется только текст).',
        asrMissing: 'Голосовой ввод: при первом использовании загрузится модель распознавания (≈241 МБ; если голосовой ввод DSH уже использовался, загружать не нужно).',
        kokoroReady: 'Локальная офлайн-модель голоса готова (Kokoro; текст никуда не отправляется).',
        kokoroMissing: 'Локальный офлайн-голос (Kokoro): при первом использовании загрузите модель в панели → «Голос» (≈147 МБ).',
        howOpen: 'Как открыть',
        howBody: 'Панель чтения — в правой боковой панели DSH: откройте её и выберите «Аудиокниги». Можно и просто написать в чат: «найди ту книгу, где героя зовут … и включи послушать», «импортируй <путь> в аудиокниги», «на чём я остановился? что было в последнем абзаце?», «перейди к главе 10».',
        openSidebar: 'Открыть в правой панели',
        openWindow: 'Открыть в новом окне',
      },
      en: {
        tab: 'Audiobooks',
        guideTitle: 'Audiobooks · listen to books',
        guideDesc: 'Import a book, listen, and keep your place',
        headerNote: 'Updates with Book Studio — in DSH → Plugins.',
        headerVersion: 'part of Book Studio · v0.8.1',
        msgOpened: 'Opened in the right sidebar; close Settings to see it.',
        msgNeedConversation: 'Open a conversation first, then use the right sidebar.',
        intro: 'Search for a book (Project Gutenberg, Wikisource and other free sources; search by title, author, character or plot) or import your own TXT, EPUB, PDF, or Word file. Listen in the right sidebar: hold the record button to add a note or ask AI; you can also turn the book into MP3 with subtitles.',
        checking: 'Checking…',
        browserTts: 'Browser narration: nothing to install — uses the voices on this device.',
        edgeReady: 'Microsoft Edge speech component is installed{ver} — internet required.',
        edgeError: 'Microsoft Edge speech component is not installed. Try installing it again in the panel: Voice → Microsoft Edge.',
        edgeInstalling: 'Microsoft Edge speech component is installing in the background — usually a few seconds to a minute.',
        llmReady: 'AI (questions, notes, reviews, book search) uses: {llm} (the DSH default model; change it in plugin settings).',
        llmMissing: 'No model available: choose a DSH default model to use AI questions, note processing and book search.',
        asrReady: 'Voice input: recognition model ready (local; audio is not uploaded, only text is stored).',
        asrMissing: 'Voice input: the recognition model downloads on first use (≈241 MB; it is already present if you used DSH voice input before).',
        kokoroReady: 'Local offline voice model ready (Kokoro; text is not uploaded).',
        kokoroMissing: 'Local offline voice (Kokoro): on first use download the model in the panel under Voice (≈147 MB).',
        howOpen: 'How to open',
        howBody: 'The reading panel lives in the DSH right sidebar: open it and choose “Audiobooks”. You can also ask in chat: “find the book where the hero is called … and start reading”, “import <path> into audiobooks”, “where did I stop? what was the last paragraph?”, “jump to chapter 10”.',
        openSidebar: 'Open in right sidebar',
        openWindow: 'Open in new window',
      },
      zh: {
        tab: '搜书听',
        guideTitle: '搜书听 · 读书给你听',
        guideDesc: '导入一本书，读给你听，记住听到哪',
        headerNote: '随 Book Studio 一起更新 — 在 DSH 的「插件」里管理。',
        headerVersion: '随 Book Studio 内置 · v0.8.1',
        msgOpened: '已在右侧栏打开，关闭设置就能看到',
        msgNeedConversation: '先回到一个对话，再从右侧栏打开',
        intro: '搜一本书（古腾堡计划、维基文库等公版书源，书名、角色名、情节都能搜），或者导入自己的 TXT、EPUB、PDF、Word，在右侧栏读给你听。听的时候按住说话就能记心得、问 AI；也能把整本书转成 MP3（带字幕）下载。',
        checking: '正在检查…',
        browserTts: '浏览器朗读：不用安装，用这台设备自带的语音',
        edgeReady: '微软 Edge 语音组件已装好{ver}，要联网',
        edgeError: '微软 Edge 语音组件还没装好。请在右侧栏的「声音 → 微软 Edge」里重试安装。',
        edgeInstalling: '微软 Edge 语音组件正在后台自动安装，一般几秒到一分钟',
        llmReady: 'AI（问 AI、整理心得、读后感、猜书名）用：{llm}（DSH 的默认模型，可在插件配置里改）',
        llmMissing: '没有可用的模型：先在 DSH 里选一个默认模型，问 AI、整理心得这些功能才能用',
        asrReady: '语音输入：识别模型已就绪（本机识别，声音不外传，只存文字）',
        asrMissing: '语音输入：第一次用时下载识别模型（约 241 MB；用过 DSH 语音输入的就不用再下）',
        kokoroReady: '本地中文语音模型已就绪（离线，不上传文字）',
        kokoroMissing: '本地中文语音（离线）：第一次用时在「声音」里下载模型（约 147 MB）',
        howOpen: '怎么打开',
        howBody: '朗读面板在对话页的右侧栏：打开右侧栏，选「搜书听」。也可以在对话里直接说「帮我找那本主角叫贾宝玉的书来听」「把 <文件路径> 导入搜书听」「我听到哪了？刚才那段讲了什么」「跳到第十章」。',
        openSidebar: '在右侧栏打开',
        openWindow: '新窗口打开',
      },
    }

    let localeService = null
    function normalizeLang(value) {
      const v = String(value || '').toLowerCase()
      if (v.indexOf('ru') === 0) return 'ru'
      if (v.indexOf('zh') === 0) return 'zh'
      return 'en'
    }
    function readLang() {
      let active = ''
      try { active = localeService && localeService.getSnapshot ? localeService.getSnapshot().active : '' } catch (e) {}
      if (!active) active = (typeof document !== 'undefined' && document.documentElement.lang) || (typeof navigator !== 'undefined' && navigator.language) || 'en'
      return normalizeLang(active)
    }
    function subscribeLocale(onChange) {
      try { if (localeService && typeof localeService.subscribe === 'function') return localeService.subscribe(onChange) } catch (e) {}
      return () => {}
    }
    function useLang() { return normalizeLang(useSyncExternalStore(subscribeLocale, readLang, readLang)) }
    function tx(lang) { return STR[lang] || STR.en }
    function fmt(value, vars) { return String(value).replace(/\{(\w+)\}/g, (m, k) => vars && vars[k] !== undefined ? String(vars[k]) : '') }

    function Btn({ onClick, disabled, primary, danger, title, children }) {
      return h('button', {
        type: 'button', onClick, disabled, title,
        style: {
          appearance: 'none', fontFamily: 'inherit', fontSize: 12, lineHeight: '18px', padding: '2px 10px',
          borderRadius: 6, cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.6 : 1, whiteSpace: 'nowrap',
          border: '1px solid ' + (danger ? C.danger : primary ? C.accent : C.border),
          background: primary ? C.accent : 'transparent',
          color: primary ? '#fff' : danger ? C.danger : C.text,
        },
      }, children)
    }

    function HeaderBar({ lang }) {
      const T = tx(lang)
      return h('div', { style: { marginBottom: 8, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
        h('span', { style: { fontSize: 15, fontWeight: 650 } }, T.tab),
        h('span', { style: { fontSize: 12, color: C.sub, fontVariantNumeric: 'tabular-nums' } }, T.headerVersion),
        h('span', { style: { flex: 1 } }),
        h('span', { style: { fontSize: 12, color: C.sub } }, T.headerNote))
    }

    function panelUrl(lang) { return PANEL + '?lang=' + encodeURIComponent(lang) }

    /** Right sidebar: full-height iframe with the audiobook panel in DSH's current language. */
    function Panel() {
      const lang = useLang()
      const T = tx(lang)
      return h('div', { style: { height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' } },
        h('iframe', {
          src: panelUrl(lang),
          title: T.tab,
          allow: 'autoplay',
          style: { width: '100%', flex: '1 1 0', minHeight: 0, border: 0, display: 'block', background: 'transparent' },
        }))
    }

    let sidebarRightApi = null

    function Line({ ok, children }) {
      return h('div', { style: { fontSize: 12.5, lineHeight: 1.8 } },
        h('span', { style: { color: ok ? C.good : C.warn, marginRight: 6 } }, ok ? '✓' : '!'), children)
    }

    function SettingsSection() {
      const lang = useLang()
      const T = tx(lang)
      const [st, setSt] = useState(null)
      const [msg, setMsg] = useState('')
      useEffect(() => {
        let alive = true
        fetch('/api-dsh-audiobook/status', { credentials: 'same-origin' }).then(r => r.json()).then(j => { if (alive) setSt(j) }).catch(() => {})
        return () => { alive = false }
      }, [])
      const open = () => {
        try { sidebarRightApi.openTab(SIDEBAR_KIND); setMsg(T.msgOpened) }
        catch { setMsg(T.msgNeedConversation) }
      }
      const edgeVer = st && st.edge && st.edge.version ? ' (edge-tts ' + st.edge.version + ')' : ''
      return h('div', { style: { color: C.text } },
        h(HeaderBar, { lang }),
        h('div', { style: { fontSize: 12.5, color: C.sub, lineHeight: 1.7, marginTop: 6 } }, T.intro),
        h('div', { style: { marginTop: 14 } },
          !st ? h('div', { style: { fontSize: 12, color: C.sub } }, T.checking) : [
            h(Line, { key: 'b', ok: true }, T.browserTts),
            h(Line, { key: 'e', ok: st.edge && st.edge.ready }, st.edge && st.edge.ready ? fmt(T.edgeReady, { ver: edgeVer })
              : st.edge && st.edge.error ? T.edgeError
              : T.edgeInstalling),
            h(Line, { key: 'l', ok: Boolean(st.llm) }, st.llm ? fmt(T.llmReady, { llm: st.llm }) : T.llmMissing),
            h(Line, { key: 'a', ok: st.asr && st.asr.ready }, st.asr && st.asr.ready ? T.asrReady : T.asrMissing),
            h(Line, { key: 'k', ok: st.kokoro && st.kokoro.ready }, st.kokoro && st.kokoro.ready ? T.kokoroReady : T.kokoroMissing),
          ]),
        h('div', { style: { fontSize: 13, fontWeight: 600, marginTop: 18, marginBottom: 6 } }, T.howOpen),
        h('div', { style: { fontSize: 12.5, color: C.sub, lineHeight: 1.7 } }, T.howBody),
        sidebarRightApi ? h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 8, flexWrap: 'wrap' } },
          h(Btn, { onClick: open }, T.openSidebar),
          h(Btn, { onClick: () => window.open(panelUrl(lang), '_blank') }, T.openWindow),
          msg ? h('span', { style: { fontSize: 12, color: C.sub } }, msg) : null) : null,
      )
    }

    function BookIcon({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 32 32', fill: 'none' },
        h('path', {
          d: 'M4 7c3-1.5 6-1.5 9 0v18c-3-1.5-6-1.5-9 0zM13 7c1.5-.8 3-1.2 4.5-1.2M22 12a5 5 0 0 1 0 8M26 9a9 9 0 0 1 0 14',
          stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round',
        }))
    }

    function apply(ctx) {
      localeService = ctx.locale || null
      try {
        ctx.inject && ctx.inject(['sidebarRight', 'sidebarRightTabs'], (scope) => {
          const right = (scope.get && scope.get('sidebarRight')) || scope.sidebarRight
          const tabs = (scope.get && scope.get('sidebarRightTabs')) || scope.sidebarRightTabs
          if (!tabs || typeof tabs.register !== 'function') return
          const effect = (fn, label) => (scope.effect ? scope.effect(fn, label) : fn())
          effect(() => tabs.register({
            id: SIDEBAR_TAB_ID,
            kind: SIDEBAR_KIND,
            priority: 'extension',
            keepMounted: true,
            title: () => tx(readLang()).tab,
            guide: [{
              id: 'dsh-audiobook',
              order: 61,
              title: () => tx(readLang()).guideTitle,
              description: () => tx(readLang()).guideDesc,
              icon: BookIcon,
            }],
          }), 'dsh-audiobook: sidebar type')
          const slots = scope.slots || ctx.slots
          const body = () => slots.register({ name: 'sidebar.right.pane.tab', key: SIDEBAR_TAB_ID }, Panel)
          effect(() => (slots.inject ? slots.inject('sidebar.right.pane.tab', body) : body()), 'dsh-audiobook: sidebar body')
          if (right && typeof right.openTab === 'function') {
            sidebarRightApi = right
            effect(() => () => { if (sidebarRightApi === right) sidebarRightApi = null }, 'dsh-audiobook: sidebar api')
          }
        })
      } catch (error) {
        console.warn('[dsh-book-studio] sidebar registration failed', error)
      }
      try {
        ctx.slots.inject('settings.section', () =>
          ctx.slots.register({ name: 'settings.section', id: 'dsh-audiobook', order: 32, label: () => tx(readLang()).tab }, SettingsSection))
      } catch (error) {
        console.warn('[dsh-book-studio] settings registration failed', error)
      }
    }

    module.exports = { name: 'dsh-book-studio', inject: ['slots', 'locale'], apply }
    return module.exports
  },
})
