/* Home page and recent checks. */
(function (app) {
  'use strict';
  const { L, t, $, $$, esc, MIC, icon, history, setLang } = app;

  function greeting() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return t('greet_morning');
    if (h >= 17 && h < 22) return t('greet_evening');
    return t('greet_default');
  }

  /** Render the home screen and its voice and text entry points in the supplied page container. */
  function pageHome(el) {
    const recent = history.all().slice(0, 3);
    el.innerHTML = `
      <section class="home">
        <div class="home-peeku mascot-slot" aria-hidden="true"></div>
        <p class="greet">${esc(greeting())} · ${esc(t('greet_suffix'))}</p>
        <h1>${esc(t('home_h1a'))} <span class="grad">${esc(t('home_h1b'))}</span></h1>
        <p class="lead">${esc(t('home_lead'))}</p>
        <div class="lang-row">${icon('globe')}${L.LANGS.map((l) => `<button class="lang-chip ${l.code === L.lang ? 'on' : ''}" data-lang="${esc(l.code)}">${esc(l.name)}</button>`).join('')}</div>
        <button class="orb-btn" id="home-orb" aria-label="${esc(t('orb_label'))}">
          <div class="orb"><span></span><span></span><span></span></div>
          <span class="mic-ic">${MIC}</span>
        </button>
        <p class="orb-label">${esc(t('orb_label'))}<small>${esc(t('orb_sub'))}</small></p>
        <a class="mic-help" href="#/mic">${icon('micline')} Mic not working? · माइक टेस्ट</a>
        <form class="ask-type" id="ask-type">
          <input id="ask-input" placeholder="${esc(t('type_ph'))}" aria-label="${esc(t('type_ph'))}">
          <button type="submit">${esc(t('ask_btn'))}</button>
        </form>
        <div class="try">
          <p>${esc(t('try_label'))}</p>
          <div class="chips">${t('suggest').map((s) => `<button class="chip" data-say="${esc(s)}"><span class="q">“</span>${esc(s)}</button>`).join('')}</div>
        </div>
        <div class="quick grid g4">
          <a class="qcard" href="#/check"><span class="qi quick-check">${icon('shield')}</span><b>${esc(t('q_check_t'))}</b><small>${esc(t('q_check_d'))}</small></a>
          <a class="qcard" href="#/sms"><span class="qi quick-sms">${icon('message')}</span><b>${esc(t('q_sms_t'))}</b><small>${esc(t('q_sms_d'))}</small></a>
          <a class="qcard" href="#/shield"><span class="qi">${icon('radar')}</span><b>${esc(t('q_shield_t'))}</b><small>${esc(t('q_shield_d'))}</small></a>
          <a class="qcard danger" href="#/help"><span class="qi quick-sos">${icon('life')}</span><b>${esc(t('q_sos_t'))}</b><small>${esc(t('q_sos_d'))}</small></a>
        </div>
        ${recent.length ? `<div class="section home-history"><div class="section-head"><h2>${esc(t('recent'))}</h2><a href="#/history">${esc(t('see_all'))}</a></div><div class="card">${recent.map(app.historyRow).join('')}</div></div>` : ''}
      </section>`;
    $('#home-orb').onclick = app.askAnything;
    $('#ask-type').onsubmit = (e) => {
      e.preventDefault();
      const v = $('#ask-input').value.trim();
      if (v) app.handleUtterance(v);
    };
    $$('[data-say]', el).forEach((b) => (b.onclick = () => app.simulate(b.dataset.say, app.handleUtterance)));
    $$('[data-lang]', el).forEach((b) => (b.onclick = () => setLang(b.dataset.lang)));
    app.bindHistoryRows(el);
  }

  Object.assign(app, { pageHome });
})(window.AuviraApp);
