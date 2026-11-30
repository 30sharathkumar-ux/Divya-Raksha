/* Auvira - app shell: pages, voice assistant, routing, languages. Vanilla JS. */
(function () {
  'use strict';
  const D = window.ScamDetect;
  const VR = window.VoiceRouter;
  const C = window.PPContent;
  const S = window.PadhSpeech;
  const U = window.PadhUI;
  const L = window.I18N;
  const t = L.t;
  const $ = (s, el = document) => el.querySelector(s);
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
  const catIcon = (id) => icon(CAT_ICON[id] || 'search');
  const exampleIcon = (text) => {
    const r = D.analyze(text);
    return catIcon(r.category ? r.category.id : null);
  };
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
  let ovWave = null;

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
  const DEMO_MIX = { digital_arrest: 14, kyc: 11, otp: 9, electricity: 8, upi: 6, family: 5, lottery: 4, job: 4, investment: 3, remote: 2 };
  function localReports() {
    try {
      const saved = JSON.parse(localStorage.getItem('pp-reports') || 'null');
      if (Array.isArray(saved)) return saved;
    } catch { /* ignore */ }
    const now = Date.now();
    const out = [];
    let i = 0;
    for (const [category, n] of Object.entries(DEMO_MIX)) {
      for (let k = 0; k < n; k++) out.push({ category, verdict: k % 5 === 4 ? 'suspicious' : 'scam', at: now - ((i * 7 + k * 13) % 160) * 3600e3 });
      i++;
    }
    return out;
  }
  function localTrends(reports) {
    const weekAgo = Date.now() - 7 * 864e5;
    const recent = reports.filter((r) => r.at >= weekAgo);
    const counts = {};
    recent.forEach((r) => (counts[r.category] = (counts[r.category] || 0) + 1));
    const byCategory = D.CATEGORIES.map((c) => ({ id: c.id, icon: c.icon, name: c.name, nameEn: c.nameEn, count: counts[c.id] || 0, tip: c.steps[0] })).sort((a, b) => b.count - a.count);
    return { week: recent.length, scams: recent.filter((r) => r.verdict === 'scam').length, total: reports.length, byCategory };
  }
  function localApi(path, opts) {
    let reports = localReports();
    if (path === '/reports' && opts.method === 'POST') {
      const b = opts.body || {};
      reports.push({ category: b.category, verdict: b.verdict, at: Date.now() });
    } else if (path === '/reset-demo') {
      localStorage.removeItem('pp-reports');
      reports = localReports();
    }
    try { localStorage.setItem('pp-reports', JSON.stringify(reports.slice(-2000))); } catch { /* ignore */ }
    return path === '/health' ? { ok: true } : path === '/reset-demo' ? { ok: true } : localTrends(reports);
  }

  async function talk(text, lang = L.lang) {
    U.setTalking(true);
    try {
      await S.speak(text, lang, { rate: 0.97 });
    } finally {
      U.setTalking(false);
    }
  }

  let toastTimer = null;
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
    all() {
      try { return JSON.parse(localStorage.getItem('pp-history') || '[]'); } catch { return []; }
    },
    add(item) {
      const list = history.all().filter((x) => x.text !== item.text);
      list.unshift(item);
      localStorage.setItem('pp-history', JSON.stringify(list.slice(0, 30)));
    },
    clear() {
      localStorage.removeItem('pp-history');
    },
  };

  function timeAgo(iso) {
    const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (m < 1) return t('ago_now');
    if (m < 60) return t('ago_min', { n: m });
    const h = Math.round(m / 60);
    if (h < 24) return t('ago_hr', { n: h });
    return t('ago_day', { n: Math.round(h / 24) });
  }

  // Localised views of a detector result.
  const catName = (id) => t('cat_' + id);
  const vTitle = (v) => t('v_' + v + '_t');
  const vSub = (v) => t('v_' + v + '_s');
  function reasonsOf(r) {
    return (r.reasonIds || []).map((id) => t(id));
  }
  function stepsOf(r) {
    if (r.category) return t('steps_' + r.category.id);
    return r.verdict === 'safe' || r.verdict === 'need_more' ? t('steps_safe') : t('steps_general');
  }
  function spokenSummary(r) {
    const head = t('sp_' + r.verdict);
    if (r.verdict === 'need_more') return head;
    const why = reasonsOf(r)[0];
    const step = stepsOf(r)[0];
    return [head, why, step].filter(Boolean).join(' ');
  }

  // ---------- routing ----------
  function go(path, after) {
    state.after = after || null;
    if ((location.hash.slice(1) || '/') === path) render();
    else location.hash = path;
  }

  const PAGES = [
    [/^\/$/, pageHome],
    [/^\/check$/, pageCheck],
    [/^\/sms$/, pageSms],
    [/^\/shield$/, pageShield],
    [/^\/about$/, pageAbout],
    [/^\/mic$/, pageMic],
    [/^\/result$/, pageResult],
    [/^\/learn$/, pageLearn],
    [/^\/learn\/(\w+)$/, pageTopic],
    [/^\/practice$/, pagePractice],
    [/^\/alerts$/, pageAlerts],
    [/^\/history$/, pageHistory],
    [/^\/help$/, pageHelp],
  ];

  function render() {
    state.flow++;
    if (shield) stopShield();
    S.stopSpeaking();
    U.setTalking(false);
    const path = location.hash.slice(1) || '/';
    const match = PAGES.map(([re, fn]) => [path.match(re), fn]).find(([m]) => m);
    const [m, fn] = match || [[], pageHome];
    const section = '/' + (path.split('/')[1] || '');
    $$('.nav a, .tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.path === section));
    $('#dock').hidden = path === '/';
    const page = $('#page');
    page.classList.remove('page-enter');
    void page.offsetWidth;
    page.classList.add('page-enter');
    fn(page, ...m.slice(1));
    U.mountMascots(page);
    window.scrollTo({ top: 0 });
    const after = state.after;
    state.after = null;
    if (after) setTimeout(after, 60);
  }

  function renderChrome() {
    $('#nav').innerHTML = NAV.map((n) => `<a href="#${n.path}" data-path="${n.path}">${icon(n.icon)}<span>${t(n.key)}${L.lang === 'en' ? '' : `<small>${n.en}</small>`}</span></a>`).join('');
    $('#tabbar').innerHTML = NAV.slice(0, 5).map((n) => `<a href="#${n.path}" data-path="${n.path}">${icon(n.icon)}<span>${t(n.key)}</span></a>`).join('');
    $$('[data-t]').forEach((el) => (el.textContent = t(el.dataset.t)));
    const opts = L.LANGS.map((l) => `<option value="${l.code}" ${l.code === L.lang ? 'selected' : ''}>${l.name}${l.code === 'en' ? '' : ' · ' + l.en}</option>`).join('');
    $$('.lang-select').forEach((s) => (s.innerHTML = opts));
    if (bannerKey) banner(bannerKey);
  }

  function setLang(code, speak = true) {
    if (!L.LANGS.some((l) => l.code === code)) return;
    L.set(code);
    state.practice = null;
    renderChrome();
    render();
    if (speak) setTimeout(() => toast(t('say_lang')), 80);
  }

  // ---------- voice: listening overlay ----------
  function listen({ mode = 'any' } = {}) {
    if (!window.isSecureContext) {
      banner('err_insecure');
      return Promise.resolve(null);
    }
    if (!S.supported) {
      unsupported();
      return Promise.resolve(null);
    }
    S.stopSpeaking();
    const silence = mode === 'story' ? 3200 : 1800;
    const giveUp = mode === 'story' ? 14000 : 9000;
    return new Promise((resolve) => {
      const ov = $('#overlay');
      ov.hidden = false;
      $('#ov-label').textContent = mode === 'story' ? t('ov_story') : t('ov_listening');
      $('#ov-text').textContent = t('ov_speak');
      $('#ov-hint').textContent = t('ov_hint');
      // Animated waveform without opening a second microphone stream: two
      // simultaneous captures (getUserMedia + speech recognition) fail on some
      // Windows/Android devices and stop recognition from hearing anything.
      ovWave.startFake();
      let text = '';
      let lastHeard = null;
      const start = Date.now();
      let done = false;
      let tick = null;
      let reader = null;
      const finish = (val) => {
        if (done) return;
        done = true;
        clearInterval(tick);
        if (reader) reader.stop();
        ovWave.stop();
        ov.hidden = true;
        document.removeEventListener('keydown', onKey);
        resolve(val);
      };
      const onKey = (e) => {
        if (e.key === 'Escape') finish(null);
        if (e.key === 'Enter') finish(text.trim() || null);
      };
      document.addEventListener('keydown', onKey);
      $('#ov-done').onclick = () => finish(text.trim() || '');
      $('#ov-cancel').onclick = () => finish(null);
      reader = S.createReader(L.lang, {
        onUpdate: ({ finalText, interimText }) => {
          text = (finalText + ' ' + (interimText || '')).trim();
          if (!text) return;
          lastHeard = Date.now();
          $('#ov-text').textContent = text;
        },
        onError: (err) => {
          // Say what went wrong on the listening screen itself, then close.
          const key = err === 'not-allowed' || err === 'service-not-allowed' ? 'err_mic' : err === 'audio-capture' ? 'err_nomic' : err === 'network' ? 'err_network' : 'err_voice';
          clearInterval(tick);
          ovWave.stop();
          $('#ov-text').innerHTML = icon('triangle');
          $('#ov-hint').textContent = t(key);
          banner(key);
          setTimeout(() => finish(null), 3500);
        },
      });
      try {
        reader.start();
      } catch (e) {
        banner('err_voice');
        finish(null);
        return;
      }
      tick = setInterval(() => {
        const now = Date.now();
        if (lastHeard && now - lastHeard > silence) finish(text.trim());
        else if (!lastHeard && now - start > giveUp) finish('');
        else if (!lastHeard && now - start > 5000 && !$('#ov-mictest')) {
          $('#ov-hint').innerHTML = `${esc(t('ov_hint_quiet'))} · <a href="#/mic" id="ov-mictest" style="color:#c7c4ff;font-weight:700">Mic test →</a>`;
          $('#ov-mictest').onclick = () => finish(null);
        }
      }, 200);
    });
  }

  /** Plays a sentence through the listening overlay as if spoken (examples / no-mic demo). */
  function simulate(text, then) {
    const ov = $('#overlay');
    ov.hidden = false;
    $('#ov-label').textContent = t('ov_listening');
    $('#ov-hint').textContent = t('ov_example');
    ovWave.startFake();
    const words = text.split(' ');
    let i = 0;
    const flow = ++state.flow;
    const close = () => {
      ov.hidden = true;
      ovWave.stop();
    };
    const timer = setInterval(() => {
      if (flow !== state.flow) {
        clearInterval(timer);
        close();
        return;
      }
      $('#ov-text').textContent = words.slice(0, ++i).join(' ');
      if (i >= words.length) {
        clearInterval(timer);
        setTimeout(() => {
          close();
          then(text);
        }, 450);
      }
    }, 85);
    $('#ov-cancel').onclick = () => state.flow++;
    $('#ov-done').onclick = () => {
      state.flow++;
      then(text);
    };
  }

  async function askAnything() {
    const text = await listen({ mode: 'any' });
    if (text === null) return;
    if (!text) return toast(t('say_nothing'));
    handleUtterance(text);
  }

  // ---------- the assistant brain ----------
  function handleUtterance(text) {
    const r = VR.route(text);
    switch (r.intent) {
      case 'check':
        return doCheck(text);
      case 'check_start':
        return go('/check', () => talk(t('say_check_start')));
      case 'sos':
        return go('/help', () => talk(t('say_sos')));
      case 'shield':
        return go('/shield', () => startShield());
      case 'about':
        return go('/about');
      case 'sms':
        return go('/sms', () => talk(t('say_sms_open')));
      case 'helpline':
        return go('/help', () => talk(t('say_helpline')));
      case 'language':
        return setLang(r.lang);
      case 'learn': {
        const cl = L.contentLang();
        const lib = C.library(r.topic, cl);
        return go('/learn/' + r.topic, () => talk(`${lib.summary} ${lib.truth}`, cl === 'en' ? 'en' : 'hi'));
      }
      case 'library':
        return go('/learn', () => talk(t('say_library')));
      case 'practice':
        return go('/practice');
      case 'alerts':
        return go('/alerts', async () => {
          try {
            const tr = await api('/trends');
            talk(t('say_alerts', { name: catName(tr.byCategory[0].id) }));
          } catch { /* ignore */ }
        });
      case 'history':
        return go('/history', () => talk(t('say_history')));
      case 'home':
        return go('/');
      case 'family':
        // "Tell my family" opens the message composer for the last check (or a help message).
        return openShare(callShareCtx(), state.result ? undefined : 'help');
      case 'capability':
        return toast(t('say_capability'));
      default:
        return toast(t('say_unknown'));
    }
  }

  function doCheck(text) {
    if (text !== state.text) {
      state.text = text;
      state.answers = {};
      state.reported = false;
    }
    const r = D.analyze(text, state.answers);
    if (r.verdict === 'need_more') {
      return go('/check', () => {
        const box = $('#story');
        if (box) box.value = text;
        talk(t('say_need_more'));
      });
    }
    state.result = r;
    history.add({ text, verdict: r.verdict, category: r.category && r.category.id, icon: r.category ? r.category.id : '', at: new Date().toISOString() });
    if (!state.reported) {
      state.reported = true;
      api('/reports', { method: 'POST', body: { category: r.category ? r.category.id : 'other', verdict: r.verdict } }).catch(() => {});
    }
    go('/result', speakVerdict);
  }

  // ---------- pages ----------
  function greeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return t('greet_morning');
    if (h >= 17 && h < 22) return t('greet_evening');
    return t('greet_default');
  }

  function pageHome(el) {
    const recent = history.all().slice(0, 3);
    el.innerHTML = `
      <section class="home">
        <div class="home-peeku mascot-slot" aria-hidden="true"></div>
        <p class="greet">${greeting()} · ${t('greet_suffix')}</p>
        <h1>${t('home_h1a')} <span class="grad">${t('home_h1b')}</span></h1>
        <p class="lead">${t('home_lead')}</p>
        <div class="lang-row">${icon('globe')}${L.LANGS.map((l) => `<button class="lang-chip ${l.code === L.lang ? 'on' : ''}" data-lang="${l.code}">${l.name}</button>`).join('')}</div>
        <button class="orb-btn" id="home-orb" aria-label="${esc(t('orb_label'))}">
          <div class="orb"><span></span><span></span><span></span></div>
          <span class="mic-ic">${MIC}</span>
        </button>
        <p class="orb-label">${t('orb_label')}<small>${t('orb_sub')}</small></p>
        <a class="mic-help" href="#/mic">${icon('micline')} Mic not working? · माइक टेस्ट</a>
        <form class="ask-type" id="ask-type">
          <input id="ask-input" placeholder="${esc(t('type_ph'))}" aria-label="${esc(t('type_ph'))}">
          <button type="submit">${t('ask_btn')}</button>
        </form>
        <div class="try">
          <p>${t('try_label')}</p>
          <div class="chips">${t('suggest').map((s) => `<button class="chip" data-say="${esc(s)}"><span class="q">“</span>${esc(s)}</button>`).join('')}</div>
        </div>
        <div class="quick grid g4">
          <a class="qcard" href="#/check"><span class="qi" style="background:#efecff;color:#5b45f5">${icon('shield')}</span><b>${t('q_check_t')}</b><small>${t('q_check_d')}</small></a>
          <a class="qcard" href="#/sms"><span class="qi" style="background:#e0f2fe;color:#0369a1">${icon('message')}</span><b>${t('q_sms_t')}</b><small>${t('q_sms_d')}</small></a>
          <a class="qcard" href="#/shield"><span class="qi">${icon('radar')}</span><b>${t('q_shield_t')}</b><small>${t('q_shield_d')}</small></a>
          <a class="qcard danger" href="#/help"><span class="qi" style="background:#fee2e2;color:#dc2626">${icon('life')}</span><b>${t('q_sos_t')}</b><small>${t('q_sos_d')}</small></a>
        </div>
        ${recent.length ? `<div class="section" style="width:100%;text-align:left"><div class="section-head"><h2>${t('recent')}</h2><a href="#/history">${t('see_all')}</a></div><div class="card">${recent.map(historyRow).join('')}</div></div>` : ''}
      </section>`;
    $('#home-orb').onclick = askAnything;
    $('#ask-type').onsubmit = (e) => {
      e.preventDefault();
      const v = $('#ask-input').value.trim();
      if (v) handleUtterance(v);
    };
    $$('[data-say]', el).forEach((b) => (b.onclick = () => simulate(b.dataset.say, handleUtterance)));
    $$('[data-lang]', el).forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
    bindHistoryRows(el);
  }

  function pageCheck(el) {
    const ex = t('examples');
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('shield')} ${t('check_eyebrow')}</span><h1>${t('check_h1')}</h1><p class="lead">${t('check_lead')}</p></div>
      <div class="speak-card">
        <button id="check-orb" aria-label="${esc(t('speak_h2'))}"><div class="orb"><span></span><span></span><span></span></div><span class="mic-ic">${MIC}</span></button>
        <div><h2>${t('speak_h2')}</h2><p>${t('speak_p')}</p></div>
      </div>
      <div class="section">
        <div class="section-head"><h2>${t('or_type')}</h2></div>
        <textarea id="story" class="story" placeholder="${esc(t('story_ph'))}"></textarea>
        <div id="check-live" class="live"></div>
        <div class="actions"><button class="btn primary" id="check-go">${t('check_btn')} ${icon('arrow')}</button></div>
      </div>
      <div class="section">
        <div class="section-head"><h2>${t('examples_h')}</h2></div>
        <div class="grid g3">${ex.map((x, i) => `<button class="example" data-ex="${i}"><span class="e-ic">${exampleIcon(x.text)}</span><span><b>${esc(x.title)}</b><span class="q">“${esc(x.text.slice(0, 64))}…”</span></span></button>`).join('')}</div>
      </div>`;
    $('#check-orb').onclick = async () => {
      const base = $('#story').value.trim();
      const said = await listen({ mode: 'story' });
      if (said === null) return;
      if (!said) return toast(t('say_nothing'));
      const full = base && D.analyze(base).verdict === 'need_more' ? base + ' ' + said : said;
      $('#story').value = full;
      doCheck(full);
    };
    // Real-time: the risk updates as the person types.
    const checkLive = () => {
      const v = $('#story').value.trim();
      if (v.split(/\s+/).length < 3) return liveBadge($('#check-live'));
      const r = D.analyze(v);
      liveBadge($('#check-live'), r.verdict === 'need_more' ? null : r.verdict, vTitle(r.verdict) + ` · ${riskOf(r)}%`, reasonsOf(r)[0]);
    };
    let checkTimer = null;
    $('#story').addEventListener('input', () => {
      clearTimeout(checkTimer);
      checkTimer = setTimeout(checkLive, 200);
    });
    checkLive();
    $('#check-go').onclick = () => {
      const v = $('#story').value.trim();
      if (v) doCheck(v);
      else toast(t('say_type_first'));
    };
    $$('[data-ex]', el).forEach((b) => (b.onclick = () => simulate(ex[b.dataset.ex].text, doCheck)));
  }

  function pageResult(el) {
    const r = state.result;
    if (!r) return go('/check');
    const reasons = reasonsOf(r);
    const steps = stepsOf(r);
    const shown = reasons.length ? reasons : [t('no_signs')];
    el.innerHTML = `
      <div class="verdict ${r.verdict}">
        <div class="v-badge" aria-hidden="true">${icon(VICON[r.verdict])}</div>
        <div style="position:relative">
          <span class="cat">${r.category ? `${catIcon(r.category.id)} ${esc(catName(r.category.id))}` : icon('search') + ' ' + t('general_check')}</span>
          <h1>${vTitle(r.verdict)}</h1>
          <p>${vSub(r.verdict)}</p>
        </div>
      </div>
      ${r.nextQuestion ? `
      <div class="followup" id="followup">
        <div><p class="fl">${icon('question')} ${t('one_q')}</p><p class="fq">${esc(t('q_' + r.nextQuestion.id))}</p><p class="heard" id="fq-heard"></p></div>
        <div class="fq-actions">
          <button class="mic-round" id="fq-mic" aria-label="${esc(t('yesno_hint'))}">${MIC}</button>
          <button class="btn yes" data-ans="yes">${t('yes')}</button><button class="btn no" data-ans="no">${t('no')}</button>
        </div>
      </div>` : ''}
      <div class="grid g2 section">
        <div class="card"><h3>${t('why')}</h3><ul class="list reasons ${reasons.length ? '' : 'ok'}" style="margin-top:14px">${shown.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <div class="said">${t('you_said')}<q>${esc(state.text)}</q></div></div>
        <div class="card"><h3>${t('what_now')}</h3><ol class="list steps" style="margin-top:14px">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div>
      <div class="actions">
        <a class="btn red big" href="tel:1930">${icon('phone')} ${t('call_1930')}</a>
        <button class="btn green big" id="share-btn">${icon('chat')} ${t('tell_family')}</button>
        <button class="btn outline big" id="replay">${icon('speaker')} ${t('hear_again')}</button>
        <a class="btn soft big" href="#/check">${t('new_check')}</a>
      </div>
      ${r.category ? `<p class="muted" style="margin-top:18px">${t('learn_more')} <a href="#/learn/${r.category.id}" style="color:var(--brand);font-weight:700">${esc(catName(r.category.id))} — ${t('learn_more_how')}</a></p>` : ''}
      <p class="muted" style="font-size:14px;margin-top:10px">${t('disclaimer')}</p>`;
    $('#replay').onclick = speakVerdict;
    $('#share-btn').onclick = () => openShare(callShareCtx());
    $$('[data-ans]', el).forEach((b) => (b.onclick = () => answerFollowup(b.dataset.ans === 'yes')));
    const fm = $('#fq-mic');
    if (fm) fm.onclick = () => listenFollowup(++state.flow);
  }

  async function speakVerdict() {
    const flow = ++state.flow;
    const r = state.result;
    if (!r) return;
    await talk(spokenSummary(r));
    if (flow !== state.flow || !r.nextQuestion) return;
    await talk(t('say_yesno', { q: t('q_' + r.nextQuestion.id) }));
    if (flow !== state.flow) return;
    listenFollowup(flow);
  }

  async function listenFollowup(flow) {
    if (!S.supported) return;
    for (let attempt = 0; attempt < 2; attempt++) {
      const mic = $('#fq-mic');
      const heard = $('#fq-heard');
      if (!mic) return;
      mic.classList.add('on');
      heard.textContent = t('yesno_hint');
      const res = await S.listenOnce(L.lang, { timeoutMs: 6000, onInterim: (x) => (heard.textContent = '“' + x + '”') });
      if (flow !== state.flow || !$('#fq-mic')) return;
      mic.classList.remove('on');
      if (res.error === 'not-allowed' || res.error === 'service-not-allowed') return micDenied();
      const ans = res.error ? null : D.yesNo(res.text);
      if (ans !== null) return answerFollowup(ans);
      heard.textContent = res.error ? t('nothing_heard_btn') : `“${res.text}” — ${t('not_understood')}`;
      if (attempt === 0) await talk(t('say_yesno_retry'));
      if (flow !== state.flow) return;
    }
  }

  function answerFollowup(yes) {
    const q = state.result && state.result.nextQuestion;
    if (!q) return;
    state.answers[q.id] = yes;
    state.result = D.analyze(state.text, state.answers);
    history.add({ text: state.text, verdict: state.result.verdict, category: state.result.category && state.result.category.id, icon: state.result.category ? state.result.category.id : '', at: new Date().toISOString() });
    go('/result', speakVerdict);
  }

  function contentNote() {
    const n = t('content_note');
    return n ? `<p class="pill" style="margin-top:12px">${icon('globe')} ${esc(n)}</p>` : '';
  }

  function pageLearn(el) {
    const cl = L.contentLang();
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('book')} ${t('learn_eyebrow')}</span><h1>${t('learn_h1')}</h1><p class="lead">${t('learn_lead')}</p>${contentNote()}</div>
      <div class="grid g3">${D.CATEGORIES.map((c) => {
        const lib = C.library(c.id, cl);
        return `<a class="topic" href="#/learn/${c.id}" style="--c:${lib.color}"><span class="t-ic">${catIcon(c.id)}</span><b>${esc(catName(c.id))}</b><p>${esc(lib.summary)}</p></a>`;
      }).join('')}</div>`;
  }

  function pageTopic(el, id) {
    const c = D.CATEGORIES.find((x) => x.id === id);
    if (!c) return go('/learn');
    const cl = L.contentLang();
    const lib = C.library(id, cl);
    const i = D.CATEGORIES.indexOf(c);
    const next = D.CATEGORIES[(i + 1) % D.CATEGORIES.length];
    const speakLang = cl === 'en' ? 'en' : 'hi';
    el.innerHTML = `
      <a href="#/learn" class="eyebrow" style="text-decoration:none">${icon('back')} ${t('all_scams')}</a>
      <div class="topic-hero" style="--c:${lib.color};margin-top:12px"><span class="t-ic">${catIcon(id)}</span><h1>${esc(catName(id))}</h1><p>${esc(lib.summary)}</p>
        <div class="actions"><button class="btn light" id="hear">${icon('speaker')} ${t('hear')}</button><a class="btn ghost-light" href="#/check">${t('got_call_check')} ${icon('arrow')}</a></div></div>
      ${contentNote()}
      <div class="grid g2 section">
        <div class="card"><h3>${t('how_works')}</h3><ol class="list steps" style="margin-top:14px">${lib.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
        <div class="card"><h3>${t('what_do')}</h3><ol class="list steps" style="margin-top:14px">${t('steps_' + id).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div>
      <div class="truth section"><span class="ti">${icon('bulb')}</span><div><b>${t('truth')}</b><p>${esc(lib.truth)}</p></div></div>
      <div class="actions"><a class="btn outline" href="#/learn/${next.id}">${t('next')}: ${esc(catName(next.id))} ${icon('arrow')}</a><a class="btn soft" href="#/practice">${t('practice_btn')}</a></div>`;
    $('#hear').onclick = () => talk(`${lib.summary} ${lib.how.join(' ')} ${lib.truth}`, speakLang);
  }

  function pagePractice(el) {
    if (!state.practice || state.practice.done) state.practice = { i: 0, score: 0, answered: null, done: false };
    const P = state.practice;
    const items = C.practice(L.contentLang());
    const total = items.length;
    const contentSpeech = L.contentLang() === 'en' ? 'en' : 'hi';
    if (P.i >= total) {
      P.done = true;
      const pct = Math.round((P.score / total) * 100);
      el.innerHTML = `
        <div class="page-head"><span class="eyebrow">${icon('target')} ${t('pr_done_eyebrow')}</span><h1>${t('pr_score', { n: P.score, total })} </h1>
        <p class="lead">${pct >= 75 ? t('pr_done_good') : t('pr_done_try')}</p></div>
        <div class="actions"><button class="btn brand big" id="again">${t('again')}</button><a class="btn outline big" href="#/learn">${t('q_learn_t')}</a></div>`;
      $('#again').onclick = () => {
        state.practice = null;
        render();
      };
      talk(t('say_pr_done', { n: P.score, total }));
      return;
    }
    const q = items[P.i];
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('target')} ${t('pr_eyebrow')}</span><h1>${t('pr_h1')}</h1><p class="lead">${t('pr_lead')}</p>${contentNote()}</div>
      <div class="p-top"><div class="p-progress"><span style="width:${(P.i / total) * 100}%"></span></div><span class="p-score">${P.i + 1} / ${total} · ${P.score} ✓</span></div>
      <div class="call-card"><span class="who">${icon(/SMS|WhatsApp|व्हाट्सऐप/i.test(q.who) ? 'message' : 'phone')} ${esc(L.clean(q.who))}</span><p class="says">“${esc(q.says)}”</p><p class="ask">${t('pr_ask')}</p></div>
      <div class="answer-row">
        <button class="mic-round" id="p-mic" aria-label="${esc(t('pr_say'))}" style="width:62px;height:62px">${MIC}</button>
        <button class="btn red" data-p="scam">${t('scam_btn')}</button>
        <button class="btn green" data-p="safe">${t('safe_btn')}</button>
      </div>
      <p class="muted" id="p-heard" style="margin-top:8px;min-height:1.4em"></p>
      <div id="p-feedback"></div>`;
    $$('[data-p]', el).forEach((b) => (b.onclick = () => practiceAnswer(b.dataset.p)));
    $('#p-mic').onclick = () => practiceListen(++state.flow);
    (async () => {
      const flow = state.flow;
      await talk(q.says, contentSpeech);
      if (flow !== state.flow) return;
      await talk(t('say_practice_q'));
      if (flow === state.flow) practiceListen(flow);
    })();
  }

  async function practiceListen(flow) {
    if (!S.supported || !state.practice || state.practice.answered) return;
    const mic = $('#p-mic');
    if (!mic) return;
    mic.classList.add('on');
    $('#p-heard').textContent = t('pr_say');
    const res = await S.listenOnce(L.lang, { timeoutMs: 6000, onInterim: (x) => ($('#p-heard').textContent = '“' + x + '”') });
    if (flow !== state.flow || !$('#p-mic')) return;
    $('#p-mic').classList.remove('on');
    if (res.error === 'not-allowed' || res.error === 'service-not-allowed') return micDenied();
    const a = res.error ? null : VR.scamOrSafe(res.text);
    if (a) practiceAnswer(a);
    else $('#p-heard').textContent = res.error ? t('nothing_heard_btn') : `“${res.text}” — ${t('pr_unclear')}`;
  }

  async function practiceAnswer(a) {
    const P = state.practice;
    if (!P || P.answered) return;
    const items = C.practice(L.contentLang());
    const q = items[P.i];
    const right = (a === 'scam') === q.scam;
    P.answered = a;
    if (right) P.score++;
    const sc = $('.p-score');
    if (sc) sc.textContent = `${P.i + 1} / ${items.length} · ${P.score} ✓`;
    $$('[data-p]').forEach((b) => (b.disabled = true));
    $('#p-feedback').innerHTML = `<div class="feedback ${right ? 'right' : 'wrong'}"><b>${right ? t('right') : t('wrong_attn')}</b>${q.scam ? t('is_scam') : t('is_safe')} ${esc(q.why)}<div class="actions" style="margin-top:12px"><button class="btn primary" id="p-next">${t('next_btn')} ${icon('arrow')}</button></div></div>`;
    $('#p-next').onclick = nextPractice;
    const flow = ++state.flow;
    await talk(`${right ? t('say_right') : t('say_attn')} ${q.scam ? t('is_scam') : t('is_safe')}`);
    if (flow !== state.flow) return;
    await talk(q.why, L.contentLang() === 'en' ? 'en' : 'hi');
    if (flow === state.flow) setTimeout(() => flow === state.flow && nextPractice(), 900);
  }

  function nextPractice() {
    const P = state.practice;
    P.i++;
    P.answered = null;
    render();
  }

  async function pageAlerts(el) {
    el.innerHTML = `<div class="page-head"><span class="eyebrow">${icon('bell')} ${t('al_eyebrow')}</span><h1>${t('al_h1')}</h1><p class="lead">${t('al_lead')}</p></div><div id="alerts-body"><p class="muted">${t('loading')}</p></div>`;
    let tr;
    try {
      tr = await api('/trends');
    } catch (e) {
      $('#alerts-body').innerHTML = `<p class="muted">${esc(e.message)}</p>`;
      return;
    }
    if (!$('#alerts-body')) return;
    const max = Math.max(1, ...tr.byCategory.map((c) => c.count));
    const top = tr.byCategory[0];
    $('#alerts-body').innerHTML = `
      <div class="grid g3 stats">
        <div class="stat"><div class="n">${tr.week}</div><div class="l">${t('al_week')}</div></div>
        <div class="stat"><div class="n" style="color:var(--red)">${tr.scams}</div><div class="l">${t('al_scams')}</div></div>
        <div class="stat"><div class="n ic-n">${catIcon(top.id)}</div><div class="l">${esc(catName(top.id))}<small>${t('al_top')}</small></div></div>
      </div>
      <div class="card section">${tr.byCategory.map((c) => `
        <div class="trend-row"><span class="ic">${catIcon(c.id)}</span><div><b>${esc(catName(c.id))}</b>${L.lang === 'en' ? '' : `<small>${esc(c.nameEn)}</small>`}</div>
          <div class="mid"><div class="bar"><span style="width:${Math.round((c.count / max) * 100)}%"></span></div><div class="cnt">${c.count} ${t('reports')} · ${esc(t('steps_' + c.id)[0])}</div></div>
          <button class="icon-btn" data-hear="${c.id}" aria-label="${esc(t('hear'))}">${icon('speaker')}</button></div>`).join('')}</div>
      <p class="muted" style="font-size:14px;margin-top:14px">${t('demo_note')} <button id="reset-demo" style="border:0;background:none;color:var(--brand);text-decoration:underline;padding:0;font:inherit">${t('reset')}</button></p>`;
    $$('[data-hear]').forEach((b) => (b.onclick = () => talk(`${catName(b.dataset.hear)}. ${t('steps_' + b.dataset.hear)[0]}`)));
    $('#reset-demo').onclick = async () => {
      await api('/reset-demo', { method: 'POST' });
      render();
    };
  }

  function historyRow(h) {
    const label = t('lbl_' + h.verdict);
    return `<a class="h-row" href="#/result" data-h="${esc(h.text)}"><span class="h-dot ${h.verdict}"></span><span style="min-width:0"><q>${esc(h.text)}</q><small>${label} · ${timeAgo(h.at)}</small></span>${icon('arrow')}</a>`;
  }
  function bindHistoryRows(el) {
    $$('[data-h]', el).forEach((a) => (a.onclick = (e) => {
      e.preventDefault();
      doCheck(a.dataset.h);
    }));
  }

  function pageHistory(el) {
    const list = history.all();
    el.innerHTML = `<div class="page-head"><span class="eyebrow">${icon('clock')} ${t('hi_eyebrow')}</span><h1>${t('hi_h1')}</h1><p class="lead">${t('hi_lead')}</p></div>
      ${list.length ? `<div class="card">${list.map(historyRow).join('')}</div><div class="actions"><button class="btn outline" id="h-clear">${t('clear_all')}</button></div>` : `<div class="card empty"><div class="e">${icon('clock')}</div><p>${t('empty')} <a href="#/check" style="color:var(--brand);font-weight:700">${t('first_check')}</a></p></div>`}`;
    bindHistoryRows(el);
    const c = $('#h-clear');
    if (c) c.onclick = () => {
      history.clear();
      render();
    };
  }

  function pageHelp(el) {
    const steps = t('sos_steps');
    el.innerHTML = `
      <div class="sos-hero"><span class="eyebrow" style="color:#fecaca">${icon('life')} ${t('help_eyebrow')}</span><h1 style="margin-top:8px">${t('help_h1')}</h1>
        <p>${t('help_lead')}</p>
        <div class="actions"><a class="btn light big" href="tel:1930">${icon('phone')} ${t('call_now')}</a><button class="btn ghost-light big" id="sos-family">${icon('chat')} ${t('ask_family_help')}</button><button class="btn ghost-light big" id="sos-hear">${icon('speaker')} ${t('hear')}</button></div></div>
      <div class="card section"><div class="timeline">${steps.map((s, i) => `<div class="tl"><span class="num">${i + 1}</span><div><b>${esc(s.t)}</b><p>${esc(s.d)}</p></div></div>`).join('')}</div></div>
      <div class="grid g3 section">
        <a class="card help-link" href="tel:1930"><span class="hi">${icon('phone')}</span><span><b>1930</b><small>${t('helpline_sub')}</small></span></a>
        <a class="card help-link" href="https://cybercrime.gov.in" target="_blank" rel="noopener"><span class="hi">${icon('globe')}</span><span><b>cybercrime.gov.in</b><small>${t('cyber_sub')}</small></span></a>
        <a class="card help-link" href="https://sancharsaathi.gov.in" target="_blank" rel="noopener"><span class="hi">${icon('flag')}</span><span><b>${t('sanchar')}</b><small>${t('sanchar_sub')}</small></span></a>
      </div>`;
    $('#sos-family').onclick = () => openShare(state.result ? callShareCtx() : { source: 'sos' }, 'help');
    $('#sos-hear').onclick =() => talk(steps.map((s, i) => `${i + 1}. ${s.t}. ${s.d}`).join(' '));
  }

  // ---------- share with family ----------
  /** Context for the family message from the current call check. */
  function callShareCtx() {
    const r = state.result;
    if (!r) return { source: 'sos' };
    const cat = r.category ? r.category.id : null;
    return { source: 'call', verdict: r.verdict, category: cat ? catName(cat) : '', reasonIds: r.reasonIds || [], text: state.text, tip: cat ? t('steps_' + cat)[0] : t('steps_general')[0] };
  }

  function openShare(ctx, mode) {
    let sheet = $('#share-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'share-sheet';
      sheet.className = 'share-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      document.body.appendChild(sheet);
    }
    const st = { mode: mode || (ctx.source === 'sos' ? 'help' : 'inform'), include: false, note: '', open: true };
    let savedName = '';
    try { savedName = localStorage.getItem('pp-name') || ''; } catch { /* ignore */ }
    sheet.innerHTML = `
      <div class="ss-card">
        <div class="ss-head"><div><h2>${icon('chat')} ${t('share_title')}</h2><p class="muted">${t('share_sub')}</p></div><button class="icon-btn" data-ss="close" aria-label="${esc(t('share_close'))}">✕</button></div>
        <div class="ss-voice">
          <button class="mic-round" id="ss-mic" aria-label="${esc(t('ss_voice_t'))}">${MIC}</button>
          <div class="ss-voice-body"><b>${t('ss_voice_t')}</b><p class="ss-hint">${t('ss_voice_hint')}</p><p class="heard" id="ss-heard" aria-live="polite"></p></div>
        </div>
        <label class="ss-lbl">${t('share_name_lbl')}<input id="ss-name" class="sms-input" placeholder="${esc(t('share_name_ph'))}" value="${esc(savedName)}" autocomplete="name"></label>
        <p class="ss-lbl">${t('share_mode_lbl')}</p>
        <div class="ss-modes">${['inform', 'help', 'warn'].map((m) => `<button class="ss-mode" data-mode="${m}">${t('share_mode_' + m)}</button>`).join('')}</div>
        ${ctx.text ? `<label class="ss-check"><input type="checkbox" id="ss-include"> ${t('share_include')}</label>` : ''}
        <p class="ss-lbl">${t('share_preview')}</p>
        <textarea id="ss-msg" class="ss-msg" rows="10"></textarea>
        <div class="actions" style="margin-top:12px">
          <a class="btn green big" id="ss-wa" target="_blank" rel="noopener">${icon('chat')} ${t('share_whatsapp')}</a>
          <a class="btn outline" id="ss-sms">${icon('message')} ${t('share_sms')}</a>
          <button class="btn soft" id="ss-copy">${t('share_copy')}</button>
        </div>
      </div>`;
    sheet.hidden = false;
    const msgBox = $('#ss-msg', sheet);
    const update = () => {
      const name = $('#ss-name', sheet).value.trim();
      try { localStorage.setItem('pp-name', name); } catch { /* ignore */ }
      msgBox.value = window.ShareMsg.compose(ctx, { mode: st.mode, name, includeOriginal: st.include, note: st.note }, t);
      $$('.ss-mode', sheet).forEach((b) => b.classList.toggle('on', b.dataset.mode === st.mode));
      syncLinks();
    };
    const syncLinks = () => {
      const text = msgBox.value;
      $('#ss-wa', sheet).href = 'https://wa.me/?text=' + encodeURIComponent(text);
      $('#ss-sms', sheet).href = 'sms:?&body=' + encodeURIComponent(text);
    };
    $('#ss-name', sheet).addEventListener('input', update);
    $$('.ss-mode', sheet).forEach((b) => (b.onclick = () => {
      st.mode = b.dataset.mode;
      update();
    }));
    const inc = $('#ss-include', sheet);
    if (inc) inc.onchange = () => {
      st.include = inc.checked;
      update();
    };
    msgBox.addEventListener('input', syncLinks);
    $('#ss-copy', sheet).onclick = async () => {
      try {
        await navigator.clipboard.writeText(msgBox.value);
        $('#ss-copy', sheet).textContent = '✓ ' + t('share_copied');
      } catch {
        msgBox.select();
      }
    };
    const close = () => {
      st.open = false;
      voiceFlow++;
      S.stopSpeaking();
      sheet.hidden = true;
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    $('[data-ss=close]', sheet).onclick = close;
    sheet.onclick = (e) => {
      if (e.target === sheet) close();
    };

    // ----- voice: the whole sheet can be driven by speaking -----
    let voiceFlow = 0;
    const send = (kind) => {
      const url = kind === 'sms' ? $('#ss-sms', sheet).href : $('#ss-wa', sheet).href;
      const w = window.open(url, '_blank');
      if (!w) window.location.href = url;
    };
    /** Understands: name, "I need help" / "warn others" / "just tell", "read it", "send", "SMS", "add the original", or any note to add. */
    const handle = async (said, askingName) => {
      const n = D.normalize(said);
      const has = (list) => list.some((w) => n.includes(D.normalize(w).trim()));
      const m = said.match(/(?:my name is|i am|i'm|this is|मेरा नाम|मैं)\s+([^\s,.।]+(?:\s+[^\s,.।]+)?)/i);
      if (has(['बंद', 'रहने दो', 'cancel', 'close', 'बाद में'])) { close(); return 'stop'; }
      if (has(['व्हाट्सऐप', 'व्हाट्सएप', 'whatsapp', 'भेज', 'send', 'शेयर', 'share'])) {
        await talk(t('ss_sending'));
        send(has(['एसएमएस', 'sms']) && !has(['whatsapp', 'व्हाट्सऐप', 'व्हाट्सएप']) ? 'sms' : 'wa');
        return 'stop';
      }
      if (has(['पढ़', 'सुना', 'read', 'सुनो', 'सुनाओ', 'सुनाइए'])) {
        await talk(msgBox.value.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ''));
        return 'again';
      }
      if (has(['असली मैसेज', 'original'])) {
        st.include = !st.include;
        if ($('#ss-include', sheet)) $('#ss-include', sheet).checked = st.include;
        update();
        await talk(t('ss_done'));
        return 'again';
      }
      const modes = [['help', ['मदद', 'help', 'पैसे गए', 'पैसे कट', 'धोखा हो गया']], ['warn', ['सावधान', 'warn', 'दूसरों', 'सबको', 'ग्रुप']], ['inform', ['बस बताना', 'just tell', 'inform', 'ठीक हूँ', 'ठीक हूं', "i'm fine", 'i am fine']]];
      const mode = modes.find(([, words]) => has(words));
      if (!mode && (m || (askingName && said.trim().split(/\s+/).length <= 3))) {
        const name = (m ? m[1] : said).replace(/\s+(है|हूँ|हूं|hai|hoon)$/i, '').trim();
        $('#ss-name', sheet).value = name;
        update();
        await talk(t('ss_name_set', { name }));
        return 'again';
      }
      if (mode) {
        st.mode = mode[0];
        update();
        await talk(t('ss_mode_set', { mode: t('share_mode_' + mode[0]) }));
        return 'again';
      }
      st.note = said.trim();
      update();
      await talk(t('ss_note_set'));
      return 'again';
    };
    const voiceTurn = async (prompt, askingName) => {
      if (!S.supported || !st.open) return;
      const flow = ++voiceFlow;
      const mic = $('#ss-mic', sheet);
      const heard = $('#ss-heard', sheet);
      if (prompt) await talk(prompt);
      if (flow !== voiceFlow || !st.open) return;
      mic.classList.add('on');
      heard.textContent = t('ss_listening');
      const r = await S.listenOnce(L.lang, { timeoutMs: 8000, onInterim: (x) => (heard.textContent = '“' + x + '”') });
      mic.classList.remove('on');
      if (flow !== voiceFlow || !st.open) return;
      if (r.error) {
        if (r.error === 'not-allowed' || r.error === 'service-not-allowed') micDenied();
        heard.textContent = t('ss_tap');
        return;
      }
      heard.textContent = '“' + r.text + '”';
      const next = await handle(r.text, askingName);
      if (next === 'again' && st.open && flow === voiceFlow) voiceTurn(t('ss_more'), false);
    };
    $('#ss-mic', sheet).onclick = () => {
      voiceFlow++;
      S.stopSpeaking();
      voiceTurn('', !$('#ss-name', sheet).value.trim());
    };

    update();
    // Voice-first: Peeku asks for the name (or reads out the options) as soon as the sheet opens.
    setTimeout(() => {
      if (!st.open) return;
      const hasName = !!$('#ss-name', sheet).value.trim();
      voiceTurn(hasName ? t('ss_ready') : t('ss_ask_name'), !hasName);
    }, 350);
  }

  // ---------- SMS guard ----------
  const SG = window.SmsGuard;
  const DEMO_SMS = [
    { sender: 'JD-AIRTEL', text: 'Your Airtel bill of Rs 499 is generated. Pay easily using the Airtel Thanks app.' },
    { sender: 'VM-SBIOTP', text: '482913 is your OTP for a transaction of Rs. 24,999.00 at FLIPKART on your SBI card ending 4321. Do not share this OTP with anyone.' },
    { sender: '+91 98765 43210', text: 'Dear customer your SBI KYC is pending, account will be blocked today. Update now: bit.ly/sbi-kyc-upd' },
    { sender: 'BZ-SWIGGY', text: 'Your order is on the way! It will reach you in 20 minutes.' },
    { sender: '+91 81234 56789', text: 'Dear consumer your electricity power will be disconnected tonight at 9.30 pm. Download power-update.apk or call 8123456789' },
  ];
  const SMS_ICON = { otp: 'lock', scam: 'octagon', suspicious: 'triangle', safe: 'checkCircle' };
  let installPrompt = null;
  let demoTimer = null;

  function smsHeadline(r) {
    return t('sms_v_' + r.verdict + '_t');
  }
  function smsSub(r) {
    if (r.verdict !== 'otp') return t('sms_v_' + r.verdict + '_s');
    if (r.purpose === 'payment') {
      const amount = r.amount ? Number(r.amount).toLocaleString('en-IN') : '—';
      const merchant = r.merchant ? t('sms_otp_merchant', { merchant: r.merchant }) : '';
      return t('sms_otp_pay', { amount, merchant }) + ' ' + t('sms_otp_pay_warn');
    }
    if (r.purpose === 'login') return t('sms_otp_login');
    return t('sms_otp_plain');
  }
  function smsReasons(r) {
    const out = r.flags.map((f) => t(f));
    (r.scam.reasonIds || []).forEach((id) => out.push(t(id)));
    return [...new Set(out)].slice(0, 5);
  }
  function smsSpeech(r) {
    return [smsHeadline(r) + '.', smsSub(r), smsReasons(r)[0] || ''].join(' ');
  }
  function smsReport(r) {
    const cat = r.scam.category ? r.scam.category.id : r.verdict === 'otp' ? 'otp' : 'other';
    const verdict = r.verdict === 'otp' ? (r.purpose === 'payment' ? 'suspicious' : 'safe') : r.verdict;
    api('/reports', { method: 'POST', body: { category: cat, verdict } }).catch(() => {});
  }

  function smsResultHtml(r) {
    const cls = r.verdict === 'otp' ? 'otp' : r.verdict;
    const reasons = smsReasons(r);
    const facts = [];
    if (r.otpMasked) facts.push([t('sms_lbl_otp'), r.otpMasked]);
    if (r.amount) facts.push([t('sms_lbl_amount'), '₹' + Number(r.amount).toLocaleString('en-IN')]);
    if (r.merchant) facts.push([t('sms_lbl_merchant'), r.merchant]);
    if (r.sender) facts.push([t('sms_lbl_sender'), `${r.sender} · ${t('sms_sender_' + r.senderType)}`]);
    const steps = t('sms_steps_' + (r.verdict === 'otp' ? 'otp' : r.verdict));
    return `
      <div class="verdict ${cls}">
        <div class="v-badge" aria-hidden="true">${icon(SMS_ICON[r.verdict])}</div>
        <div style="position:relative"><span class="cat">${icon('message')} SMS</span><h1>${esc(smsHeadline(r))}</h1><p>${esc(smsSub(r))}</p></div>
      </div>
      ${facts.length ? `<div class="facts">${facts.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
      ${r.links.length ? `<div class="links-box">${icon('globe')}<div><small>${t('sms_lbl_links')}</small>${r.links.map((l) => `<code>${esc(l)}</code>`).join(' ')}</div></div>` : ''}
      <div class="grid g2 section">
        ${reasons.length ? `<div class="card"><h3>${t('why')}</h3><ul class="list reasons" style="margin-top:14px">${reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        <div class="card"><h3>${t('what_now')}</h3><ol class="list steps" style="margin-top:14px">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div>
      <div class="actions">
        ${r.verdict !== 'safe' ? `<a class="btn red" href="tel:1930">${icon('phone')} ${t('call_1930')}</a>` : ''}
        ${r.verdict === 'scam' || r.verdict === 'suspicious' ? `<a class="btn outline" href="https://sancharsaathi.gov.in" target="_blank" rel="noopener">${icon('flag')} ${t('report_chakshu')}</a>` : ''}
        ${r.verdict !== 'safe' ? `<button class="btn green" data-sms-share>${icon('chat')} ${t('tell_family')}</button>` : ''}
        <button class="btn soft" data-sms-hear>${icon('speaker')} ${t('hear_again')}</button>
      </div>`;
  }

  function checkSms(text, sender, { speak = true } = {}) {
    const box = $('#sms-result');
    if (!box) return;
    const r = SG.analyzeSms(text, sender);
    box.innerHTML = smsResultHtml(r);
    box.hidden = false;
    $('[data-sms-hear]', box).onclick = () => talk(smsSpeech(r));
    const sb = $('[data-sms-share]', box);
    if (sb) {
      const cat = r.scam.category ? r.scam.category.id : null;
      sb.onclick = () => openShare({
        source: 'sms',
        verdict: r.verdict,
        category: cat ? catName(cat) : '',
        reasonIds: r.flags.concat(r.scam.reasonIds || []),
        sms: r,
        text,
        tip: r.verdict === 'otp' ? t('sms_steps_otp')[0] : t('sms_steps_' + (r.verdict === 'scam' ? 'scam' : 'suspicious'))[0],
      }, r.verdict === 'otp' && r.purpose === 'payment' ? 'help' : 'inform');
    }
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    smsReport(r);
    if (r.verdict === 'scam' || (r.verdict === 'otp' && r.purpose === 'payment')) navigator.vibrate && navigator.vibrate([200, 100, 200]);
    if (speak) talk(smsSpeech(r));
    return r;
  }

  function showSmsAlert(sms, r) {
    let a = $('#sms-alert');
    if (!a) {
      a = document.createElement('div');
      a.id = 'sms-alert';
      a.className = 'sms-alert';
      a.setAttribute('role', 'alertdialog');
      document.body.appendChild(a);
    }
    a.className = 'sms-alert ' + r.verdict;
    a.innerHTML = `
      <div class="sa-card">
        <div class="sa-top"><span class="sa-ic">${icon(SMS_ICON[r.verdict])}</span><div><b>${r.verdict === 'otp' ? t('alert_otp_t') : t('alert_scam_t')}</b><small>${esc(sms.sender)}</small></div></div>
        <p class="sa-msg">“${esc(sms.text)}”</p>
        <p class="sa-why">${esc(smsSub(r))}</p>
        <div class="actions" style="margin-top:14px"><button class="btn light" data-a="open">${t('alert_open')}</button>${r.verdict !== 'safe' ? `<a class="btn red" href="tel:1930">${icon('phone')} 1930</a>` : ''}<button class="btn ghost-light" data-a="ok">${t('alert_ok')}</button></div>
      </div>`;
    a.hidden = false;
    navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 300]);
    $('[data-a=ok]', a).onclick = () => (a.hidden = true);
    $('[data-a=open]', a).onclick = () => {
      a.hidden = true;
      $('#sms-text').value = sms.text;
      $('#sms-sender').value = sms.sender;
      checkSms(sms.text, sms.sender, { speak: false });
    };
    talk(`${r.verdict === 'otp' ? t('alert_otp_t') : t('alert_scam_t')}. ${smsSub(r)}`);
  }

  function runSmsDemo() {
    clearInterval(demoTimer);
    const list = $('#inbox');
    if (!list) return;
    list.innerHTML = '';
    $('#demo-btn').textContent = t('sms_demo_again');
    let i = 0;
    const flow = state.flow;
    const push = () => {
      if (flow !== state.flow || !$('#inbox') || i >= DEMO_SMS.length) return clearInterval(demoTimer);
      const sms = DEMO_SMS[i++];
      const r = SG.analyzeSms(sms.text, sms.sender);
      const row = document.createElement('button');
      row.className = 'sms-row ' + r.verdict;
      row.innerHTML = `<span class="sr-av">${esc(sms.sender.replace(/[^A-Za-z0-9+]/g, '').slice(0, 2))}</span><span class="sr-body"><b>${esc(sms.sender)}</b><span>${esc(sms.text)}</span></span><span class="sr-tag">${icon(SMS_ICON[r.verdict])}</span>`;
      row.onclick = () => {
        $('#sms-text').value = sms.text;
        $('#sms-sender').value = sms.sender;
        checkSms(sms.text, sms.sender);
      };
      list.prepend(row);
      if (r.verdict === 'scam' || (r.verdict === 'otp' && r.purpose === 'payment')) {
        clearInterval(demoTimer);
        showSmsAlert(sms, r);
        const resume = () => {
          if (flow === state.flow) demoTimer = setInterval(push, 2600);
        };
        const a = $('#sms-alert');
        $$('[data-a]', a).forEach((b) => b.addEventListener('click', resume, { once: true }));
      }
    };
    push();
    demoTimer = setInterval(push, 2600);
  }

  function pageSms(el) {
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('message')} ${t('sms_eyebrow')}</span><h1>${t('sms_h1')}</h1><p class="lead">${t('sms_lead')}</p></div>
      <div class="sms-grid">
        <div class="card">
          <input id="sms-sender" class="sms-input" placeholder="${esc(t('sms_sender_ph'))}" aria-label="${esc(t('sms_lbl_sender'))}">
          <textarea id="sms-text" class="story" placeholder="${esc(t('sms_text_ph'))}" style="margin-top:10px"></textarea>
          <div id="sms-live" class="live"></div>
          <div class="actions" style="margin-top:12px">
            <button class="btn primary" id="sms-go">${icon('shield')} ${t('sms_check')}</button>
            <button class="btn outline" id="sms-paste">${icon('clipboard')} ${t('sms_paste')}</button>
            <button class="btn soft" id="sms-mic">${icon('speaker')} ${t('sms_read')}</button>
          </div>
          <p class="muted note">${icon('lock')} ${t('sms_privacy')}</p>
        </div>
        <div class="card share-card">
          <h3>${icon('download')} ${t('sms_share_t')}</h3>
          <ol class="list steps" style="margin-top:14px">${t('sms_share_steps').map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
          <button class="btn brand" id="install-btn" style="margin-top:16px">${icon('download')} ${t('sms_install')}</button>
          <p class="muted" id="install-hint" style="font-size:14px;margin-top:8px" hidden>${t('sms_install_hint')}</p>
        </div>
      </div>
      <div id="sms-result" class="section" hidden></div>
      <div class="section demo-wrap">
        <div>
          <span class="pill">DEMO</span>
          <h2 style="margin-top:10px">${t('sms_demo_t')}</h2>
          <p class="lead" style="font-size:17px">${t('sms_demo_lead')}</p>
          <div class="actions"><button class="btn brand big" id="demo-btn">${icon('play')} ${t('sms_demo_start')}</button></div>
        </div>
        <div class="phone"><div class="phone-top"><span>${t('sms_inbox')}</span><span>9:41</span></div><div class="inbox" id="inbox"><p class="muted inbox-empty">${icon('inbox')}</p></div></div>
      </div>`;
    // Real-time SMS check: risk updates while typing; pasting runs the full check at once.
    const smsLive = () => {
      const v = $('#sms-text').value.trim();
      if (v.length < 12) return liveBadge($('#sms-live'));
      const r = SG.analyzeSms(v, $('#sms-sender').value.trim());
      liveBadge($('#sms-live'), r.verdict, smsHeadline(r), smsReasons(r)[0] || (r.verdict === 'otp' ? smsSub(r).split('. ')[0] : ''));
    };
    let smsTimer = null;
    ['input', 'change'].forEach((ev) => {
      $('#sms-text').addEventListener(ev, () => {
        clearTimeout(smsTimer);
        smsTimer = setTimeout(smsLive, 150);
      });
      $('#sms-sender').addEventListener(ev, () => {
        clearTimeout(smsTimer);
        smsTimer = setTimeout(smsLive, 150);
      });
    });
    $('#sms-text').addEventListener('paste', () => setTimeout(() => {
      smsLive();
      const v = $('#sms-text').value.trim();
      if (v) checkSms(v, $('#sms-sender').value.trim());
    }, 30));
    smsLive();
    $('#sms-go').onclick = () => {
      const text = $('#sms-text').value.trim();
      if (!text) return toast(t('sms_empty'));
      checkSms(text, $('#sms-sender').value.trim());
    };
    $('#sms-paste').onclick = async () => {
      try {
        const txt = await navigator.clipboard.readText();
        if (!txt) throw new Error('empty');
        $('#sms-text').value = txt;
        checkSms(txt, $('#sms-sender').value.trim());
      } catch {
        toast(t('sms_clip_fail'));
      }
    };
    $('#sms-mic').onclick = async () => {
      const said = await listen({ mode: 'story' });
      if (said === null) return;
      if (!said) return toast(t('say_nothing'));
      $('#sms-text').value = said;
      checkSms(said, $('#sms-sender').value.trim());
    };
    $('#demo-btn').onclick = runSmsDemo;
    $('#install-btn').onclick = async () => {
      if (installPrompt) {
        installPrompt.prompt();
        installPrompt = null;
      } else $('#install-hint').hidden = false;
    };
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) $('#install-btn').hidden = true;
    // An SMS shared into the app from another app.
    if (state.shared) {
      const s = state.shared;
      state.shared = null;
      $('#sms-text').value = s.text;
      $('#sms-sender').value = s.sender || '';
      setTimeout(() => checkSms(s.text, s.sender), 200);
    }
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
      box.innerHTML = `<span class="live-dot"></span><b>${t('live_label')}</b><span class="muted">${esc(t('live_type'))}</span>`;
      return;
    }
    const cls = verdict === 'otp' ? 'otp' : verdict;
    box.className = 'live ' + cls;
    box.innerHTML = `<span class="live-dot"></span><b>${t('live_label')}:</b><span><b>${esc(title)}</b>${reason ? ' — ' + esc(reason) : ''}</span>`;
  }

  // ---------- Live Call Shield (real-time call scam detection) ----------
  const SHIELD_DEMO = {
    hi: ['हैलो, मैं मुंबई क्राइम ब्रांच से इंस्पेक्टर बोल रहा हूँ।', 'आपके आधार कार्ड से एक पार्सल में ड्रग्स मिले हैं।', 'आप पर मनी लॉन्ड्रिंग का केस है, अभी अरेस्ट होगा।', 'वीडियो कॉल पर रहिए और किसी को मत बताना।', 'जाँच के लिए अभी पैसे ट्रांसफर कीजिए।'],
    en: ['Hello, this is an inspector from Mumbai crime branch.', 'A parcel with drugs was found on your Aadhaar card.', 'There is a money laundering case and you will be arrested.', 'Stay on the video call and keep this secret.', 'Transfer money now for verification.'],
  };
  let shield = null;

  function shieldUpdate(text) {
    if (!shield) return;
    shield.text = text;
    const words = text.split(/\s+/);
    $('#sh-text').textContent = (words.length > 60 ? '… ' : '') + words.slice(-60).join(' ');
    const r = D.analyze(text);
    const risk = riskOf(r);
    const st = r.verdict === 'scam' ? 'scam' : r.verdict === 'suspicious' ? 'warn' : 'safe';
    const card = $('#sh-card');
    card.dataset.state = st;
    $('#sh-status').textContent = t('sh_' + st);
    $('#sh-bar').style.width = risk + '%';
    $('#sh-pct').textContent = risk + '%';
    const reasons = reasonsOf(r);
    $('#sh-flags').innerHTML = reasons.length ? reasons.map((x) => `<li>${esc(x)}</li>`).join('') : `<li class="muted">${t('sh_none')}</li>`;
    if (r.verdict === 'scam' && !shield.alerted) {
      shield.alerted = true;
      showShieldAlert(r, text);
    }
  }

  async function startShield(demo = false) {
    if (shield) return stopShield();
    if (!demo && !S.supported) return unsupported();
    if (!demo && !window.isSecureContext) return banner('err_insecure');
    shield = { text: '', alerted: false, reader: null, timer: null, demo };
    const btn = $('#sh-start');
    if (btn) btn.innerHTML = `${icon('stop')} ${t('sh_stop')}`;
    $('#sh-card').dataset.state = 'listening';
    $('#sh-status').textContent = t('sh_listening');
    if (demo) {
      const lines = SHIELD_DEMO[L.contentLang() === 'en' ? 'en' : 'hi'];
      const words = lines.join(' ').split(' ');
      let i = 0;
      shield.timer = setInterval(() => {
        if (!shield) return;
        shieldUpdate(words.slice(0, ++i).join(' '));
        if (i >= words.length) clearInterval(shield.timer);
      }, 170);
      return;
    }
    // Speak first, then listen, so Auvira doesn't hear itself.
    await talk(t('sh_say_start'));
    if (!shield) return;
    shield.reader = S.createReader(L.lang, {
      onUpdate: ({ finalText, interimText }) => shieldUpdate((finalText + ' ' + (interimText || '')).trim()),
      onError: (err) => {
        stopShield();
        banner(err === 'not-allowed' || err === 'service-not-allowed' ? 'err_mic' : err === 'network' ? 'err_network' : err === 'audio-capture' ? 'err_nomic' : 'err_voice');
      },
    });
    try {
      shield.reader.start();
    } catch {
      stopShield();
      banner('err_voice');
    }
  }

  function stopShield() {
    if (!shield) return;
    if (shield.reader) shield.reader.stop();
    clearInterval(shield.timer);
    shield = null;
    const btn = $('#sh-start');
    if (btn) btn.innerHTML = `${icon('micline')} ${t('sh_start')}`;
    const card = $('#sh-card');
    if (card && card.dataset.state === 'listening') {
      card.dataset.state = 'idle';
      $('#sh-status').textContent = t('sh_idle');
    }
  }

  function showShieldAlert(r, text) {
    let a = $('#sh-alert');
    if (!a) {
      a = document.createElement('div');
      a.id = 'sh-alert';
      a.className = 'sms-alert';
      a.setAttribute('role', 'alertdialog');
      document.body.appendChild(a);
    }
    a.innerHTML = `
      <div class="sa-card big">
        <div class="sa-top"><span class="sa-ic">${icon('octagon')}</span><div><b>${t('sh_alert_t')}</b><small>${r.category ? esc(catName(r.category.id)) : ''}</small></div></div>
        <p class="sa-why">${t('sh_alert_s')}</p>
        <ul class="sa-list">${reasonsOf(r).slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="actions" style="margin-top:16px"><button class="btn light" data-sh="ok">${icon('phoneOff')} ${t('sh_hungup')}</button><a class="btn ghost-light" href="tel:1930">${icon('phone')} 1930</a><button class="btn ghost-light" data-sh="family">${icon('chat')} ${t('tell_family')}</button></div>
      </div>`;
    a.hidden = false;
    navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 400]);
    talk(t('sh_say_alert'));
    $('[data-sh=ok]', a).onclick = () => {
      a.hidden = true;
      stopShield();
    };
    $('[data-sh=family]', a).onclick = () => {
      a.hidden = true;
      stopShield();
      openShare({ source: 'call', verdict: 'scam', category: r.category ? catName(r.category.id) : '', reasonIds: r.reasonIds || [], text, tip: r.category ? t('steps_' + r.category.id)[0] : t('steps_general')[0] }, 'inform');
    };
  }

  function pageShield(el) {
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('radar')} ${t('sh_eyebrow')}</span><h1>${t('sh_h1')}</h1><p class="lead">${t('sh_lead')}</p></div>
      <div class="shield-card" id="sh-card" data-state="idle">
        <div class="sh-top"><span class="sh-dot"></span><b id="sh-status">${t('sh_idle')}</b></div>
        <div class="sh-meter-lbl"><span>${t('sh_risk')}</span><b id="sh-pct">0%</b></div>
        <div class="sh-meter"><span id="sh-bar"></span></div>
        <div class="actions"><button class="btn brand big" id="sh-start">${icon('micline')} ${t('sh_start')}</button><button class="btn outline big" id="sh-demo">${icon('play')} ${t('sh_demo')}</button></div>
      </div>
      <div class="grid g2 section">
        <div class="card"><h3>${icon('micline')} ${t('sh_heard')}</h3><p id="sh-text" class="sh-text">—</p></div>
        <div class="card"><h3>${icon('flag')} ${t('sh_flags')}</h3><ul class="list reasons" id="sh-flags" style="margin-top:12px"><li class="muted">${t('sh_none')}</li></ul></div>
      </div>
      <div class="card section"><h3>${t('sh_how')}</h3><ol class="list steps" style="margin-top:12px">${t('sh_steps').map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        <p class="note">${icon('lock')} ${t('sh_privacy')}</p><p class="note">${icon('info')} ${t('sh_app_note')}</p></div>`;
    $('#sh-start').onclick = () => startShield(false);
    $('#sh-demo').onclick = () => {
      if (shield) stopShield();
      startShield(true);
    };
  }

  // ---------- About: features, the problem with sources, references ----------
  const REFS = [
    { t: 'Indians lost ₹22,845 crore to cyber fraud in 2024 — MHA reply in Parliament', s: 'Inc42, Jul 2025', u: 'https://inc42.com/buzz/indians-lost-inr-22845-cr-to-cyber-fraud-in-2024-govt' },
    { t: '206% rise over 2023; 36.37 lakh cyber-fraud complaints in 2024 (NCRP + CFCFRMS)', s: 'Scroll, Jul 2025', u: 'https://scroll.in/latest/1084796/indians-lost-rs-22845-crore-to-cyber-fraud-in-2024-a-206-rise-from-previous-year-centre' },
    { t: '₹1,935 crore lost to “digital arrest” scams in 2024 — MoS Home Affairs', s: 'Inc42', u: 'https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt' },
    { t: 'Digital-arrest cases up 103% to 1,23,672 in 2024 (MHA data)', s: 'ThePrint', u: 'https://theprint.in/india/governance/after-465-spike-in-2024-mha-data-shows-digital-arrest-scams-are-on-a-decline-in-india/2857002' },
    { t: 'Smartphone and handset base in India', s: 'tele.net', u: 'https://tele.net.in/smartphone-users-in-india-to-surpass-one-billion-by-2025/' },
    { t: 'India Ageing Report 2023 — population aged 60+', s: 'UNFPA India', u: 'https://india.unfpa.org' },
    { t: 'National Cyber Crime Reporting Portal and 1930 helpline', s: 'Government of India', u: 'https://cybercrime.gov.in' },
    { t: 'Sanchar Saathi (Chakshu) — report fraud calls and SMS', s: 'Department of Telecommunications', u: 'https://sancharsaathi.gov.in' },
  ];
  const FEATURES = [
    ['radar', 'Live Call Shield', 'Real time: listens to a call on speaker and warns the moment scam lines appear.'],
    ['message', 'Real-time SMS guard', 'Checks an SMS as you paste or type it; decodes OTP messages; flags phishing links.'],
    ['micline', 'Voice on every page', 'Say anything — Peeku understands and opens the right page.'],
    ['shield', 'Call check', 'Describe a call; get scam / careful / clear, with reasons and steps.'],
    ['chat', 'Tell family', 'Writes a clear WhatsApp/SMS message in your name, OTP masked.'],
    ['globe', '6 languages', 'Hindi, English, Marathi, Bengali, Tamil, Telugu — speech, replies and screens.'],
    ['book', 'Scam guide', '10 common scams explained simply and read aloud.'],
    ['target', 'Practice by voice', 'Hear real-sounding calls and answer “scam” or “safe”.'],
    ['bell', 'Weekly alerts', 'Which scams people report this week — only the type is counted.'],
    ['life', 'SOS help', 'First-hour steps if money is lost: 1930, bank, cybercrime.gov.in.'],
    ['download', 'Installable app', 'Install on Android; share any SMS straight into Auvira.'],
    ['lock', 'Private by design', 'Checks run on the phone; no paid APIs; nothing is recorded.'],
  ];

  function pageAbout(el) {
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('info')} ${t('about_eyebrow')}</span><h1>${t('about_h1')}</h1>
        <p class="lead">Auvira lets anyone describe a strange call or message by voice — in Hindi, English, Marathi, Bengali, Tamil or Telugu — and hear in seconds if it’s a scam, why, and what to do. Mascot: Peeku, the owl who listens for you.</p></div>
      <h2>The problem</h2>
      <div class="grid g3" style="margin-top:14px">
        <div class="stat"><div class="n" style="color:var(--alert)">₹22,845 cr</div><div class="l">lost to cyber fraud in 2024, up 206% <small>MHA in Parliament [1][2]</small></div></div>
        <div class="stat"><div class="n" style="color:var(--alert)">36 lakh+</div><div class="l">cyber-fraud complaints in 2024 <small>NCRP + CFCFRMS [2]</small></div></div>
        <div class="stat"><div class="n" style="color:var(--alert)">₹1,935 cr</div><div class="l">lost to fake-police “digital arrest” calls <small>MHA data [3][4]</small></div></div>
      </div>
      <p class="lead">Scams win in minutes through fear and hurry. The people targeted most — older parents, first-time smartphone users, people who don’t read English SMS — can’t stop to type a question. But they can say what happened.</p>
      <h2 class="section">Features</h2>
      <div class="grid g3" style="margin-top:14px">${FEATURES.map(([ic, h, d]) => `<div class="topic" style="cursor:default"><span class="t-ic">${icon(ic)}</span><b>${esc(h)}</b><p>${esc(d)}</p></div>`).join('')}</div>
      <h2 class="section">Who it’s for</h2>
      <p class="lead">Older parents and grandparents (about 15 crore Indians are 60+ [6]), people more at ease in their own language, first-time smartphone users, and their families. Every one of India’s 100 crore+ phones receives these calls and SMS [5].</p>
      <h2 class="section">What it depends on</h2>
      <p class="lead">Browser speech recognition and the phone’s voices (free). Scam detection is Auvira’s own explainable rules — no AI model, no paid API key. If browser speech ever becomes costly or stops, Auvira can switch to open Indian-language speech models (AI4Bharat, Bhashini); typing and on-screen text always work.</p>
      <h2 class="section">References</h2>
      <ol class="refs">${REFS.map((r) => `<li><a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)} ${icon('ext')}</a><small>${esc(r.s)}</small></li>`).join('')}</ol>
      <p class="muted" style="font-size:14px;margin-top:16px">Auvira gives guidance based on known scam patterns, not legal advice. If money was lost, call 1930 immediately.</p>`;
  }

  // ---------- mic test (diagnosis when voice doesn't work) ----------
  function browserName() {
    const ua = navigator.userAgent;
    if (navigator.brave) return 'Brave';
    if (/Edg\//.test(ua)) return 'Edge';
    if (/OPR\//.test(ua)) return 'Opera';
    if (/Firefox\//.test(ua)) return 'Firefox';
    if (/Chrome\//.test(ua)) return 'Chrome';
    if (/Safari\//.test(ua)) return 'Safari';
    return 'Unknown';
  }

  function pageMic(el) {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const b = browserName();
    const ok = (v) => `<span class="st ${v ? 'ok' : 'bad'}">${icon(v ? 'check' : 'x')}</span>`;
    const goodBrowser = ['Chrome', 'Edge'].includes(b);
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('micline')} Mic test · माइक टेस्ट</span><h1>आवाज़ क्यों नहीं सुनाई दे रही?</h1>
        <p class="lead">3 छोटे टेस्ट — इनसे पता चलेगा कि गड़बड़ी कहाँ है। · Three quick tests to find what’s wrong.</p></div>
      <div class="card"><h3>1 · बुनियादी जाँच · Basics</h3>
        <ul class="list" style="margin-top:12px">
          <li>${ok(window.isSecureContext)} सुरक्षित पेज (localhost / https) · Secure page</li>
          <li>${ok(goodBrowser)} ब्राउज़र: <b>${b}</b> ${goodBrowser ? '' : '— Chrome या Edge इस्तेमाल कीजिए · use Chrome or Edge'}</li>
          <li>${ok(!!Rec)} आवाज़ पहचान उपलब्ध · Speech recognition available ${b === 'Brave' ? '(Brave में बंद रहती है · disabled in Brave)' : ''}</li>
          <li id="mt-perm">माइक अनुमति · Mic permission</li>
          <li>${ok(navigator.onLine)} इंटरनेट · Internet</li>
        </ul>
        <div id="mt-devices" class="muted" style="margin-top:10px;font-size:15px"></div>
      </div>
      <div class="card section"><h3>2 · माइक लेवल · Mic level</h3>
        <p class="muted" style="margin-top:6px">बटन दबाइए और कुछ बोलिए — बार हिलनी चाहिए। · Press and speak — the bar should move.</p>
        <div class="level"><span id="mt-level"></span></div>
        <p id="mt-level-msg" class="muted" style="margin-top:8px"></p>
        <div class="actions"><button class="btn primary" id="mt-level-btn">माइक लेवल जाँचें · Test level</button></div>
      </div>
      <div class="card section"><h3>3 · आवाज़ पहचान · Speech recognition</h3>
        <p class="muted" style="margin-top:6px">बटन दबाकर बोलिए: “नमस्ते, मेरा नाम …” · Press and say a sentence.</p>
        <div class="actions" style="margin-top:10px">
          <select id="mt-lang" class="sms-input" style="max-width:220px">${L.LANGS.map((l) => `<option value="${l.code}" ${l.code === L.lang ? 'selected' : ''}>${l.name}</option>`).join('')}</select>
          <button class="btn primary" id="mt-rec-btn">पहचान टेस्ट · Test recognition</button>
        </div>
        <p id="mt-heard" class="mt-heard"></p>
        <pre id="mt-log" class="mt-log"></pre>
        <p id="mt-verdict" class="mt-verdict" hidden></p>
      </div>
      <div class="card section"><h3>अगर बार नहीं हिलती · If the bar doesn’t move</h3>
        <ol class="list steps" style="margin-top:12px">
          <li>Chrome में <code>chrome://settings/content/microphone</code> खोलिए और ऊपर सही माइक चुनिए। · Pick the right mic at the top.</li>
          <li>Windows: Settings → Privacy &amp; security → Microphone → “Let desktop apps access” चालू कीजिए। · Turn on mic access for desktop apps.</li>
          <li>लैपटॉप का माइक म्यूट (Fn key / mute light) तो नहीं? हेडसेट लगा हो तो उसका माइक चुनिए। · Check hardware mute; pick your headset mic.</li>
          <li>Zoom/Meet/Teams जैसे ऐप बंद कीजिए जो माइक पकड़े हों, फिर पेज रीलोड कीजिए। · Close apps holding the mic, then reload.</li>
        </ol>
      </div>`;

    // Permission + devices
    (async () => {
      try {
        const p = await navigator.permissions.query({ name: 'microphone' });
        const label = { granted: 'दी गई · granted', denied: 'मना है · denied — Lock icon → Microphone → Allow', prompt: 'पूछा जाएगा · will ask' }[p.state] || p.state;
        $('#mt-perm').innerHTML = `${ok(p.state !== 'denied')} माइक अनुमति · Mic permission: ${esc(label)}`;
      } catch {
        $('#mt-perm').textContent = 'माइक अनुमति · Mic permission: unknown';
      }
      try {
        const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
        $('#mt-devices').innerHTML = devs.length
          ? 'माइक डिवाइस · Mic devices: ' + devs.map((d) => `<code>${esc(d.label || 'Microphone')}${d.deviceId === 'default' ? ' (default)' : ''}</code>`).join(' ')
          : 'कोई माइक डिवाइस नहीं मिला · No microphone device found';
      } catch { /* ignore */ }
    })();

    // Level meter (its own stream; stopped before recognition test)
    let levelStop = null;
    $('#mt-level-btn').onclick = async () => {
      if (levelStop) return levelStop();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        const data = new Uint8Array(an.fftSize);
        let peak = 0;
        let raf;
        const track = stream.getAudioTracks()[0];
        $('#mt-level-msg').textContent = `${track ? track.label : ''} — अब बोलिए · speak now`;
        const loop = () => {
          an.getByteTimeDomainData(data);
          let sum = 0;
          for (const v of data) sum += ((v - 128) / 128) ** 2;
          const rms = Math.sqrt(sum / data.length);
          peak = Math.max(peak, rms);
          const bar = $('#mt-level');
          if (bar) bar.style.width = Math.min(100, Math.round(rms * 400)) + '%';
          raf = requestAnimationFrame(loop);
        };
        loop();
        $('#mt-level-btn').textContent = 'रोकें · Stop';
        const timer = setTimeout(() => levelStop && levelStop(), 8000);
        levelStop = () => {
          clearTimeout(timer);
          cancelAnimationFrame(raf);
          stream.getTracks().forEach((tr) => tr.stop());
          ctx.close().catch(() => {});
          levelStop = null;
          const btn = $('#mt-level-btn');
          if (!btn) return;
          btn.textContent = 'माइक लेवल जाँचें · Test level';
          $('#mt-level-msg').textContent = peak > 0.04
            ? 'माइक आवाज़ पकड़ रहा है · Your mic hears you. अब टेस्ट 3 कीजिए · Now try test 3.'
            : 'माइक से कोई आवाज़ नहीं आई — नीचे दिए कदम देखिए (गलत माइक चुना हो सकता है) · No sound from the mic — see the steps below.';
        };
      } catch (e) {
        $('#mt-level-msg').textContent = '' + (e.name === 'NotAllowedError' ? 'माइक की अनुमति नहीं · Permission denied' : e.name === 'NotFoundError' ? 'कोई माइक नहीं मिला · No microphone found' : e.name === 'NotReadableError' ? 'माइक कोई और ऐप इस्तेमाल कर रहा है · Another app is using the mic' : e.name + ': ' + e.message);
      }
    };

    // Raw recognition test with every event logged
    $('#mt-rec-btn').onclick = () => {
      if (levelStop) levelStop();
      const log = $('#mt-log');
      const verdict = $('#mt-verdict');
      log.textContent = '';
      verdict.hidden = true;
      $('#mt-heard').textContent = '';
      if (!Rec) {
        verdict.hidden = false;
        verdict.textContent = 'इस ब्राउज़र में आवाज़ पहचान नहीं है — Chrome या Edge खोलिए। · This browser has no speech recognition — use Chrome or Edge.';
        return;
      }
      const seen = new Set();
      const t0 = Date.now();
      const add = (m) => (log.textContent += `${((Date.now() - t0) / 1000).toFixed(1)}s  ${m}\n`);
      const r = new Rec();
      r.lang = { hi: 'hi-IN', en: 'en-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN' }[$('#mt-lang').value];
      r.interimResults = true;
      r.continuous = false;
      ['start', 'audiostart', 'soundstart', 'speechstart', 'speechend', 'soundend', 'audioend'].forEach((ev) => (r['on' + ev] = () => { seen.add(ev); add(ev); }));
      let heard = '';
      let error = null;
      r.onresult = (e) => {
        seen.add('result');
        heard = Array.from(e.results).map((x) => x[0].transcript).join(' ');
        $('#mt-heard').textContent = '“' + heard + '”';
      };
      r.onerror = (e) => {
        error = e.error;
        add('error: ' + e.error);
      };
      r.onend = () => {
        add('end');
        $('#mt-rec-btn').disabled = false;
        verdict.hidden = false;
        let msg;
        if (heard) msg = 'आवाज़ पहचान ठीक चल रही है! होम पेज पर ओर्ब दबाकर बोलिए। · Speech recognition works! Go back and use the orb.';
        else if (error === 'not-allowed' || error === 'service-not-allowed') msg = 'माइक/आवाज़ पहचान की अनुमति नहीं — Lock icon → Microphone → Allow, फिर रीलोड। · Permission blocked.';
        else if (error === 'network') msg = 'नेटवर्क गड़बड़ — Chrome की आवाज़ पहचान Google सर्वर से चलती है। इंटरनेट/VPN/फ़ायरवॉल जाँचिए। Brave में यह बंद रहती है। · Network error reaching Google speech service — check internet, VPN or firewall.';
        else if (error === 'audio-capture') msg = 'माइक नहीं मिला या कोई और ऐप इस्तेमाल कर रहा है। · No mic, or another app is using it.';
        else if (error === 'language-not-supported') msg = 'यह भाषा इस ब्राउज़र में नहीं चलती — हिंदी या English चुनिए। · Language not supported here.';
        else if (!seen.has('audiostart')) msg = 'ब्राउज़र माइक शुरू नहीं कर पाया — पेज रीलोड कीजिए, दूसरे ऐप बंद कीजिए। · The browser never started the mic — reload and close other apps.';
        else if (!seen.has('soundstart')) msg = 'माइक चालू हुआ पर कोई आवाज़ नहीं पहुँची — शायद गलत माइक चुना है या म्यूट है। नीचे के कदम देखिए। · Mic started but heard silence — wrong device or muted.';
        else msg = 'आवाज़ आई पर शब्द नहीं पहचाने गए — थोड़ा पास से, साफ़ बोलिए, या भाषा बदलकर देखिए। · Sound arrived but no words were recognised — speak closer or try another language.';
        verdict.textContent = msg;
      };
      $('#mt-rec-btn').disabled = true;
      add('starting… बोलिए · speak');
      try {
        r.start();
      } catch (e) {
        add('start failed: ' + e.message);
        $('#mt-rec-btn').disabled = false;
      }
    };
  }

  // ---------- errors ----------
  function unsupported() {
    banner('err_unsupported');
  }
  function micDenied() {
    banner('err_mic');
  }

  // ---------- boot ----------
  function init() {
    renderChrome();
    ovWave = U.Wave($('#ov-wave'));
    $('#dock-mic').onclick = askAnything;
    $('#dock-text').onclick = askAnything;
    $$('.lang-select').forEach((s) => (s.onchange = () => setLang(s.value)));
    window.addEventListener('hashchange', render);
    if (!S.supported) unsupported();
    // Installable app (PWA) + "Share to Auvira" from the SMS app.
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      installPrompt = e;
    });
    // An SMS shared into the installed app arrives as ?text=… (any path).
    const sp = new URLSearchParams(location.search);
    if (sp.has('text') || sp.has('url') || /\/share$/.test(location.pathname)) {
      const text = [sp.get('text'), sp.get('url')].filter(Boolean).join(' ').trim();
      if (text) state.shared = { text, sender: sp.get('title') || '' };
      const base = location.pathname.replace(/share$/, '');
      window.history.replaceState(null, '', base + '#/sms');
    }
    render();
  }

  window.PehleApp = { state, handleUtterance, doCheck, setLang };
  init();
})();
