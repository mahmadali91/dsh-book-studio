/* Book Studio localization layer for the embedded dsh-audiobook web panel.
   Loaded before panel.js; translates UI chrome, toasts and dialogs into ru/en.
   The original zh UI is kept intact. User/book content is never substituted. */
(function () {
  'use strict';
  function norm(v) { v = String(v || '').toLowerCase(); if (v.indexOf('ru') === 0) return 'ru'; if (v.indexOf('zh') === 0) return 'zh'; return 'en'; }
  var qs = ''; try { qs = new URLSearchParams(location.search).get('lang') || ''; } catch (e) {}
  var lang = norm(qs || (navigator.languages && navigator.languages[0]) || navigator.language);
  window.__AUDIOBOOK_LANG__ = lang;
  if (lang === 'zh') { document.documentElement.lang = 'zh-CN'; return; }
  var data = (window.__AUDIOBOOK_I18N__ || {})[lang] || {};
  var keys = Object.keys(data).filter(function (k) { return /[\u3400-\u9fff]/.test(k); }).sort(function (a, b) { return b.length - a.length; });
  var byFirst = {};
  for (var ki = 0; ki < keys.length; ki++) { var kk = keys[ki]; if (!byFirst[kk.charAt(0)]) byFirst[kk.charAt(0)] = []; byFirst[kk.charAt(0)].push(kk); }
  /** Greedy longest-match phrase replacement: overlapping entries cannot break a longer phrase. */
  function phraseReplace(text) {
    var out = '', i = 0;
    while (i < text.length) {
      var options = byFirst[text.charAt(i)] || [], used = null;
      for (var j = 0; j < options.length; j++) { if (text.startsWith(options[j], i)) { used = options[j]; break; } }
      if (used) { out += data[used]; i += used.length; } else { out += text.charAt(i); i++; }
    }
    return out;
  }
  var missing = window.__AUDIOBOOK_I18N_MISSING__ = {};
  var PUNCT = lang === 'ru'
    ? { '，': ', ', '。': '. ', '：': ': ', '；': '; ', '！': '! ', '？': '? ', '、': ', ', '（': ' (', '）': ') ', '「': '«', '」': '»', '《': '«', '》': '»' }
    : { '，': ', ', '。': '. ', '：': ': ', '；': '; ', '！': '! ', '？': '? ', '、': ', ', '（': ' (', '）': ') ', '「': '“', '」': '”', '《': '“', '》': '”' };
  function normSpace(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function tidy(s) { return s.replace(/ +([,.;:!?)])/g, '$1').replace(/\( +/g, '(').replace(/ {2,}/g, ' '); }
  function have(k) { return Object.prototype.hasOwnProperty.call(data, k); }
  var HAN = /[\u3400-\u9fff]/;
  var CONTENT = '#reader, .chapter-title, .bubble, .note-text, .quote, .note-title, .note-sub .tag, .group-title, .book .t, .book .cover, .hit .t, .hit .meta, .review .note-text, .found-src .faint';
  function inContent(el) { try { if (!el) return false; if (el.id === 'brand' && document.querySelector('#app.reading')) return true; return !!(el.closest && el.closest(CONTENT)); } catch (e) { return false; } }
  // Dynamic book titles, chapter names and notes are collected from content nodes.
  // They are masked inside mixed UI strings (sheet titles, dialogs, toasts) so
  // a book called «朗读» can never become «Чтение».
  var dataStrings = [];
  function remember(raw) {
    var t = normSpace(raw);
    if (t.length < 2 || t.length > 180 || !HAN.test(t) || dataStrings.indexOf(t) !== -1) return;
    dataStrings.push(t); dataStrings.sort(function (a, b) { return b.length - a.length; });
  }
  function maskData(raw) {
    var slots = [], out = raw;
    for (var i = 0; i < dataStrings.length; i++) {
      var d = dataStrings[i]; if (out.indexOf(d) !== -1) { out = out.split(d).join('\uE000' + slots.length + '\uE001'); slots.push(d); }
    }
    return { text: out, slots: slots };
  }
  function unmask(text, slots) { return text.replace(/\uE000(\d+)\uE001/g, function (m, n) { return slots[Number(n)] === undefined ? m : slots[Number(n)]; }); }
  function translate(raw, content) {
    if (typeof raw !== 'string' || !HAN.test(raw)) return raw;
    var whole = normSpace(raw);
    if (content) {
      // Never rewrite book text, titles, quotes, notes or AI answers. The only exceptions are UI fallback labels.
      var allow = { '一条心得': 1, '未分章': 1, '（未分章）': 1, 'AI 猜的': 1 };
      if (allow[whole] && have(whole)) return data[whole];
      remember(raw);
      return raw;
    }
    var masked = maskData(raw);
    if (!HAN.test(masked.text)) return raw;
    var mwhole = normSpace(masked.text);
    var out;
    if (have(mwhole)) out = data[mwhole];
    else {
      out = phraseReplace(masked.text);
      out = out.replace(/[，。：；！？、（）「」《》]/g, function (c) { return PUNCT[c] || c; });
      out = tidy(out);
      if (HAN.test(out)) {
        var pieces = out.match(/[\u3400-\u9fff]+/g) || [];
        for (var j = 0; j < pieces.length; j++) missing[pieces[j]] = (missing[pieces[j]] || 0) + 1;
      }
    }
    return unmask(out, masked.slots);
  }
  function textNode(node) {
    var raw = node.nodeValue; if (!HAN.test(raw)) return;
    var next = translate(raw, inContent(node.parentElement));
    if (next !== raw) node.nodeValue = next;
  }
  var ATTRS = ['title', 'placeholder', 'aria-label', 'alt', 'aria-description'];
  function attr(el, name) {
    var raw = el.getAttribute && el.getAttribute(name); if (!raw || !HAN.test(raw)) return;
    var next = translate(raw, inContent(el)); if (next !== raw) el.setAttribute(name, next);
  }
  function element(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'TEXTAREA') return;
    for (var a = 0; a < ATTRS.length; a++) attr(el, ATTRS[a]);
    if (el.shadowRoot) tree(el.shadowRoot);
    tree(el);
  }
  function tree(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null); var n;
    while ((n = w.nextNode())) { var p = n.parentElement; if (p && p.tagName !== 'SCRIPT' && p.tagName !== 'STYLE' && p.tagName !== 'TEXTAREA') textNode(n); }
    if (root.querySelectorAll) root.querySelectorAll('[title],[placeholder],[aria-label],[alt],[aria-description]').forEach(function (el) { for (var a = 0; a < ATTRS.length; a++) attr(el, ATTRS[a]); });
  }
  // Native dialogs are not in the DOM, so translate their text at the call site.
  ['confirm', 'prompt', 'alert'].forEach(function (name) {
    var original = window[name]; if (typeof original !== 'function') return;
    window[name] = function (message) { var args = Array.prototype.slice.call(arguments); args[0] = translate(String(message), false); return original.apply(window, args); };
  });
  var observer = new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === 'characterData') textNode(m.target);
      else if (m.type === 'attributes') attr(m.target, m.attributeName);
      else for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 3) textNode(n); else if (n.nodeType === 1) element(n); }
    }
  });
  function boot() {
    document.documentElement.lang = lang === 'ru' ? 'ru' : 'en';
    document.title = translate(document.title, false);
    tree(document.documentElement);
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    window.__AUDIOBOOK_I18N_READY__ = true;
    document.dispatchEvent(new CustomEvent('audiobook-i18n-ready'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})();
