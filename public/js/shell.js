/* Shared page state, navigation and translated view helpers. */
(function (app) {
  'use strict';
  const D = window.ScamDetect;
  const store = window.AuviraStorage;
  const VR = window.VoiceRouter;
  const C = window.AuviraContent;
  const S = window.AuviraSpeech;
  const U = window.AuviraUI;
  const L = window.I18N;
  const t = L.t;
  /** Find the first matching element in the given root. */
  const $ = (s, el = document) => el.querySelector(s);
  /** Collect matching elements in DOM order. */
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = U.escapeHtml;

  const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 12h-2Z"/></svg>';
  const ICONS = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
    shield: 'M12 3l8 3v6c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V6z M9 12l2 2 4-4',
    book: 'M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5A2.5 2.5 0 0 0 4 21.5 M8 7h8 M8 11h6',
    target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    bell: 'M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9 M10 21a2 2 0 0 0 4 0',
    clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
    life: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M5.6 5.6l3.6 3.6 M14.8 14.8l3.6 3.6 M18.4 5.6l-3.6 3.6 M9.2 14.8l-3.6 3.6',
    phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
    speaker: 'M11 5L6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13',
    arrow: 'M5 12h14 M13 6l6 6-6 6',
    chat: 'M21 12a8 8 0 0 1-11.8 7L4 20l1-5A8 8 0 1 1 21 12z',
    back: 'M19 12H5 M11 18l-6-6 6-6',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3a14 14 0 0 1 0 18 M12 3a14 14 0 0 0 0 18',
    message: 'M4 5h16v11H9l-5 4z M8 9h8 M8 12.5h5',
    clipboard: 'M9 4h6v3H9z M7 5H5v16h14V5h-2',
    download: 'M12 4v11 M7 10l5 5 5-5 M5 20h14',
    octagon: 'M8 3h8l5 5v8l-5 5H8l-5-5V8z M12 8v5 M12 16v.5',
    triangle: 'M12 3.5 22 20.5H2z M12 10v4.5 M12 17.5v.5',
    checkCircle: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12.5l2.7 2.7L16.2 9.5',
    question: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.9-.9 1.6v.4 M12 16.8v.4',
    lock: 'M5.5 11h13v10h-13z M8.5 11V8a3.5 3.5 0 0 1 7 0v3 M12 15v2.5',
    badge: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z M12 8.5l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z',
    bank: 'M3 10h18 M5 10v8 M9.5 10v8 M14.5 10v8 M19 10v8 M3 20.5h18 M12 3.5l9 4.5H3z',
    users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2.5 20.5a6.5 6.5 0 0 1 13 0 M16 4.3a3.5 3.5 0 0 1 0 6.7 M18 14a6 6 0 0 1 3.5 6.5',
    bolt: 'M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z',
    gift: 'M3.5 8.5h17v4h-17z M5 12.5v8h14v-8 M12 8.5v12 M12 8.5C10 4.5 6.5 4.6 6.5 6.6S9.5 8.5 12 8.5c2.5 0 5.5-.1 5.5-1.9S14 4.5 12 8.5z',
    qr: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h2.5 M18.5 14H20v2.5 M14 18v2 M17 17.5v2.5h3',
    briefcase: 'M3 7.5h18V20H3z M8.5 7.5V5.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2 M3 12.5h18',
    trend: 'M3 17l6-6 4 4 8-8 M15 7h6v6',
    monitor: 'M3 4.5h18V16H3z M8 20h8 M12 16v4',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20.5 20.5 16 16',
    bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
    star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z',
    flag: 'M5 21V4 M5 4h11l-2 4 2 4H5',
    play: 'M7 4.5v15l12-7.5z',
    stop: 'M6 6h12v12H6z',
    level: 'M4 14v-4 M8 17V7 M12 20V4 M16 16V8 M20 13v-2',
    micline: 'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3',
    phoneOff: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2 M3 3l18 18',
    inbox: 'M3 13l3-8h12l3 8v6H3z M3 13h5l1.5 2.5h5L16 13h5',
    info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v5.5 M12 7.8v.4',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    radar: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z M12 12l6.4-6.4 M12 12h.01',
    ext: 'M14 4h6v6 M20 4l-9 9 M18 14v6H4V6h6',
    x: 'M6.5 6.5l11 11 M17.5 6.5l-11 11',
  };
  const CAT_ICON = { digital_arrest: 'badge', kyc: 'bank', otp: 'lock', family: 'users', electricity: 'bolt', lottery: 'gift', upi: 'qr', job: 'briefcase', investment: 'trend', remote: 'monitor' };
  /** Return the built-in SVG for a scam category. */
  const catIcon = (id) => icon(CAT_ICON[id] || 'search');
  /** Choose a category icon by analysing an example story. */
  const exampleIcon = (text) => {
    const r = D.analyze(text);
    return catIcon(r.category ? r.category.id : null);
  };
  /** Render a decorative SVG from the fixed icon catalogue. */
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;

  const NAV = [
    { path: '/', icon: 'home', key: 'nav_home', en: 'Assistant' },
    { path: '/shield', icon: 'radar', key: 'nav_shield', en: 'Live Call Shield' },
    { path: '/check', icon: 'shield', key: 'nav_check', en: 'Check a call' },
    { path: '/sms', icon: 'message', key: 'nav_sms', en: 'SMS guard' },
    { path: '/learn', icon: 'book', key: 'nav_learn', en: 'Scam guide' },
    { path: '/practice', icon: 'target', key: 'nav_practice', en: 'Practice' },
    { path: '/alerts', icon: 'bell', key: 'nav_alerts', en: 'Alerts' },
    { path: '/history', icon: 'clock', key: 'nav_history', en: 'History' },
    { path: '/about', icon: 'info', key: 'nav_about', en: 'About & sources' },
  ];
  const VICON = { scam: 'octagon', suspicious: 'triangle', safe: 'checkCircle', need_more: 'question' };

  const state = { flow: 0, text: '', result: null, answers: {}, reported: false, practice: null, after: null };
  // ---------- small helpers ----------
  /** Talks to the server API (relative path, so it also works under a sub-folder).
   * When there is no server (static hosting such as GitHub Pages) it falls back to
   * an on-device version of the same anonymous counts. */
  async function api(path, opts = {}) {
    let res;
    try {
      res = await fetch('api' + path, { headers: { 'Content-Type': 'application/json' }, ...opts, body: opts.body ? JSON.stringify(opts.body) : undefined });
    } catch {
      return localApi(path, opts); // offline
    }
    // A static host answers with an HTML 404 page: no server here.
    if (!(res.headers.get('content-type') || '').includes('json')) return localApi(path, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  }

  // ---------- on-device fallback for the alerts board ----------
  function localReports() {
    const saved = store.readReports();
    if (saved) return saved;
    const reports = window.AuviraReports.demoReports();
    store.set('reports', JSON.stringify(reports));
    return reports;
  }
  function localApi(path, opts) {
    let reports = localReports();
    if (path === '/reports' && opts.method === 'POST') {
      const b = opts.body || {};
      reports.push({ category: b.category, verdict: b.verdict, at: Date.now() });
    } else if (path === '/reset-demo') {
      store.set('reports', null);
      reports = localReports();
    }
    if (opts.method === 'POST') store.set('reports', JSON.stringify(reports.slice(-store.REPORT_LIMIT)));
    return path === '/health' ? { ok: true } : path === '/reset-demo' ? { ok: true } : window.AuviraReports.summarize(reports).board;
  }

  let lastUtterance = 0;
  /** Speak in the selected language while animating the mascot. */
  async function talk(text, lang = L.lang) {
    const utterance = ++lastUtterance;
    U.setTalking(true);
    try {
      await S.speak(text, lang, { rate: 0.97 });
    } finally {
      if (utterance === lastUtterance) U.setTalking(false);
    }
  }

  let toastTimer = null;
  /** Display a transient assistant reply and optionally read it aloud. */
  async function toast(text, speak = true) {
    clearTimeout(toastTimer);
    const el = $('#toast');
    $('#toast-text').textContent = text;
    el.hidden = false;
    U.mountMascots(el);
    if (speak) await talk(text);
    toastTimer = setTimeout(() => (el.hidden = true), speak ? 2500 : 6000);
  }

  let bannerKey = null;
  /** Shows a translated warning bar; it re-translates when the language changes. */
  function banner(key) {
    bannerKey = key || null;
    const b = $('#banner');
    b.textContent = key ? t(key) : '';
    b.hidden = !key;
  }

  const history = {
    /** Read validated stories from this browser. */
    all() {
      return store.readHistory();
    },
    /** Keep the most recent check for a story, within the local history limit. */
    add(item) {
      const list = history.all().filter((x) => x.text !== item.text);
      list.unshift(item);
      store.set('history', JSON.stringify(list.slice(0, store.HISTORY_LIMIT)));
    },
    /** Remove the saved check history from this browser. */
    clear() {
      store.set('history', null);
    },
  };

  /** Format an ISO timestamp relative to the current time and language. */
  function timeAgo(iso) {
    const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (m < 1) return t('ago_now');
    if (m < 60) return t('ago_min', { n: m });
    const h = Math.round(m / 60);
    if (h < 24) return t('ago_hr', { n: h });
    return t('ago_day', { n: Math.round(h / 24) });
  }

  // Localised views of a detector result.
  /** Return the translated name of a known scam category. */
  const catName = (id) => t('cat_' + id);
  /** Return the translated headline for a verdict. */
  const vTitle = (v) => t('v_' + v + '_t');
  /** Return the translated explanation for a verdict. */
  const vSub = (v) => t('v_' + v + '_s');
  /** Translate the rules that contributed to a verdict. */
  function reasonsOf(r) {
    return (r.reasonIds || []).map((id) => t(id));
  }
  /** Select translated next steps for this category and verdict. */
  function stepsOf(r) {
    if (r.category) return t('steps_' + r.category.id);
    return r.verdict === 'safe' || r.verdict === 'need_more' ? t('steps_safe') : t('steps_general');
  }
  /** Combine the verdict, first reason and first next step for speech. */
  function spokenSummary(r) {
    const head = t('sp_' + r.verdict);
    if (r.verdict === 'need_more') return head;
    const why = reasonsOf(r)[0];
    const step = stepsOf(r)[0];
    return [head, why, step].filter(Boolean).join(' ');
  }

  // ---------- routing ----------
  /** Navigate to a hash route and optionally run a callback after rendering. */
  function go(path, after) {
    state.after = after || null;
    if ((location.hash.slice(1) || '/') === path) render();
    else location.hash = path;
  }

  const PAGES = [
    [/^\/$/, 'pageHome'],
    [/^\/check$/, 'pageCheck'],
    [/^\/sms$/, 'pageSms'],
    [/^\/shield$/, 'pageShield'],
    [/^\/about$/, 'pageAbout'],
    [/^\/mic$/, 'pageMic'],
    [/^\/result$/, 'pageResult'],
    [/^\/learn$/, 'pageLearn'],
    [/^\/learn\/(\w+)$/, 'pageTopic'],
    [/^\/practice$/, 'pagePractice'],
    [/^\/alerts$/, 'pageAlerts'],
    [/^\/history$/, 'pageHistory'],
    [/^\/help$/, 'pageHelp'],
  ];

  let rendered = false;
  /** Release the previous view and mount the controller for the current route. */
  function render() {
    state.flow++;
    lastUtterance++;
    window.AuviraView.leave();
    app.stopShield();
    S.stopSpeaking();
    U.setTalking(false);
    const path = location.hash.slice(1) || '/';
    const match = PAGES.map(([re, fn]) => [path.match(re), fn]).find(([m]) => m);
    const [m, fn] = match || [[], 'pageHome'];
    const section = '/' + (path.split('/')[1] || '');
    $$('.nav a, .tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.path === section));
    $('#dock').hidden = path === '/';
    const page = $('#page');
    page.classList.remove('page-enter');
    void page.offsetWidth;
    page.classList.add('page-enter');
    app[fn](page, ...m.slice(1));
    const heading = $('h1', page);
    if (heading) {
      heading.tabIndex = -1;
      if (rendered) heading.focus({ preventScroll: true });
      rendered = true;
      $('#route-announcement').textContent = heading.textContent;
    }
    U.mountMascots(page);
    window.scrollTo({ top: 0 });
    const after = state.after;
    state.after = null;
    if (after) window.AuviraView.delay(after, 60);
  }

  /** Refresh shared navigation, language selectors and translated shell labels. */
  function renderChrome() {
    $('#nav').innerHTML = NAV.map((n) => `<a href="#${esc(n.path)}" data-path="${esc(n.path)}">${icon(n.icon)}<span>${esc(t(n.key))}${L.lang === 'en' ? '' : `<small>${esc(n.en)}</small>`}</span></a>`).join('');
    $('#tabbar').innerHTML = NAV.slice(0, 5).map((n) => `<a href="#${esc(n.path)}" data-path="${esc(n.path)}">${icon(n.icon)}<span>${esc(t(n.key))}</span></a>`).join('');
    $$('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
    const opts = L.LANGS.map((l) => `<option value="${esc(l.code)}" ${l.code === L.lang ? 'selected' : ''}>${esc(l.name)}${esc(l.code === 'en' ? '' : ' · ' + l.en)}</option>`).join('');
    $$('.lang-select').forEach((s) => (s.innerHTML = opts));
    if (bannerKey) banner(bannerKey);
  }

  /** Switch languages and refresh the current view and spoken prompt. */
  function setLang(code, speak = true) {
    if (!L.LANGS.some((l) => l.code === code)) return;
    L.set(code);
    state.practice = null;
    renderChrome();
    render();
    if (speak) window.AuviraView.delay(() => toast(t('say_lang')), 80);
  }

  // ---------- real-time risk ----------
  /** 0–100 scam risk from a detector result, for live meters. */
  function riskOf(r) {
    if (r.verdict === 'scam') return Math.min(100, 80 + r.score * 3);
    if (r.verdict === 'suspicious') return Math.min(75, 45 + r.score * 5);
    return Math.min(30, r.score * 10);
  }

  /** Small live badge under a text box: updates as the person types or pastes. */
  function liveBadge(box, verdict, title, reason) {
    if (!box) return;
    if (!verdict) {
      box.className = 'live';
      box.innerHTML = `<span class="live-dot"></span><b>${esc(t('live_label'))}</b><span class="muted">${esc(t('live_type'))}</span>`;
      return;
    }
    const cls = verdict;
    box.className = 'live ' + cls;
    box.innerHTML = `<span class="live-dot"></span><b>${esc(t('live_label'))}:</b><span><b>${esc(title)}</b>${reason ? ' — ' + esc(reason) : ''}</span>`;
  }

  // ---------- errors ----------
  /** Display the localised recognition-unavailable message. */
  function unsupported() {
    banner('err_unsupported');
  }
  /** Display the localised microphone permission message. */
  function micDenied() {
    banner('err_mic');
  }

  Object.assign(app, {
    $, $$, C, D, L, S, U, VR, t, esc, state, history,
    MIC, VICON, icon, catIcon, exampleIcon,
    catName, vTitle, vSub, reasonsOf, stepsOf, spokenSummary, timeAgo, riskOf,
    api, go, render, renderChrome, setLang, talk, toast, banner, liveBadge, unsupported, micDenied,
  });
})(window.AuviraApp = {});
