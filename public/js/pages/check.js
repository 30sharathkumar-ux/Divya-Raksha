/* Story input and on-device call checks. */
(function (app) {
  'use strict';
  const { D, t, $, $$, esc, MIC, exampleIcon, icon, state, history, vTitle, api, talk, toast, reasonsOf, go, riskOf, liveBadge } = app;

  /** Analyse a story, save its local result and submit the anonymous category count. */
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
    go('/result', app.speakVerdict);
  }

  /** Render the story input and live risk badge in the supplied page container. */
  function pageCheck(el) {
    const ex = t('examples');
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('shield')} ${esc(t('check_eyebrow'))}</span><h1>${esc(t('check_h1'))}</h1><p class="lead">${esc(t('check_lead'))}</p></div>
      <div class="speak-card">
        <button id="check-orb" aria-label="${esc(t('speak_h2'))}"><div class="orb"><span></span><span></span><span></span></div><span class="mic-ic">${MIC}</span></button>
        <div><h2>${esc(t('speak_h2'))}</h2><p>${esc(t('speak_p'))}</p></div>
      </div>
      <div class="section">
        <div class="section-head"><h2>${esc(t('or_type'))}</h2></div>
        <textarea id="story" class="story" aria-label="${esc(t('or_type'))}" placeholder="${esc(t('story_ph'))}"></textarea>
        <div id="check-live" class="live"></div>
        <div class="actions"><button class="btn primary" id="check-go">${esc(t('check_btn'))} ${icon('arrow')}</button></div>
      </div>
      <div class="section">
        <div class="section-head"><h2>${esc(t('examples_h'))}</h2></div>
        <div class="grid g3">${ex.map((x, i) => `<button class="example" data-ex="${i}"><span class="e-ic">${exampleIcon(x.text)}</span><span><b>${esc(x.title)}</b><span class="q">“${esc(x.text.slice(0, 64))}…”</span></span></button>`).join('')}</div>
      </div>`;
    $('#check-orb').onclick = async () => {
      const base = $('#story').value.trim();
      const said = await app.listen({ mode: 'story' });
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
    const CHECK_DEBOUNCE_MS = 200;
    $('#story').addEventListener('input', window.AuviraView.debounce(checkLive, CHECK_DEBOUNCE_MS));
    checkLive();
    $('#check-go').onclick = () => {
      const v = $('#story').value.trim();
      if (v) doCheck(v);
      else toast(t('say_type_first'));
    };
    $$('[data-ex]', el).forEach((b) => (b.onclick = () => app.simulate(ex[b.dataset.ex].text, doCheck)));
  }

  Object.assign(app, { pageCheck, doCheck });
})(window.AuviraApp);
