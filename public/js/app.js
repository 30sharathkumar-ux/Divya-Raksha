/* Connect the shell after all page controllers register. */
(function (app) {
  'use strict';
  const { S, $, $$, state, render, renderChrome, setLang, unsupported } = app;

  // ---------- boot ----------
  function init() {
    $('.skip-link').onclick = (event) => {
      event.preventDefault();
      $('#page').focus();
    };
    document.addEventListener('keydown', (event) => {
      if (event.key === ' ' && event.target.matches('a[href]')) {
        event.preventDefault();
        if (!event.repeat) event.target.click();
      }
    });
    renderChrome();
    $('#dock-mic').onclick = app.askAnything;
    $('#dock-text').onclick = app.askAnything;
    $$('.lang-select').forEach((s) => (s.onchange = () => setLang(s.value)));
    window.addEventListener('hashchange', render);
    if (!S.supported) unsupported();
    // Installable app (PWA) + "Share to Divya Raksha" from the SMS app.
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.installPrompt = e;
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
  init();
})(window.AuviraApp);
