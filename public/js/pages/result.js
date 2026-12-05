/* Spoken verdicts and follow-up questions. */
(function (app) {
  'use strict';
  const FOLLOWUP_TIMEOUT_MS = 6000;

  const { D, S, L, t, $, $$, esc, MIC, catIcon, icon, VICON, state, history, catName, vTitle, vSub, talk, reasonsOf, stepsOf, spokenSummary, go, micDenied } = app;

  /** Render the verdict, reasons and next steps in the supplied page container. */
  function pageResult(el) {
    const r = state.result;
    if (!r) return go('/check');
    const reasons = reasonsOf(r);
    const steps = stepsOf(r);
    const shown = reasons.length ? reasons : [t('no_signs')];
    el.innerHTML = `
      <div class="verdict ${esc(r.verdict)}" ${r.verdict === 'scam' ? 'role="alert"' : ''}>
        <div class="v-badge" aria-hidden="true">${icon(VICON[r.verdict])}</div>
        <div class="relative">
          <span class="cat">${r.category ? `${catIcon(r.category.id)} ${esc(catName(r.category.id))}` : icon('search') + ' ' + t('general_check')}</span>
          <h1>${esc(vTitle(r.verdict))}</h1>
          <p>${esc(vSub(r.verdict))}</p>
        </div>
      </div>
      ${r.nextQuestion ? `
      <div class="followup" id="followup">
        <div><p class="fl">${icon('question')} ${esc(t('one_q'))}</p><p class="fq">${esc(t('q_' + r.nextQuestion.id))}</p><p class="heard" id="fq-heard"></p></div>
        <div class="fq-actions">
          <button class="mic-round" id="fq-mic" aria-label="${esc(t('yesno_hint'))}">${MIC}</button>
          <button class="btn yes" data-ans="yes">${esc(t('yes'))}</button><button class="btn no" data-ans="no">${esc(t('no'))}</button>
        </div>
      </div>` : ''}
      <div class="grid g2 section">
        <div class="card"><h3>${esc(t('why'))}</h3><ul class="list reasons ${reasons.length ? '' : 'ok'} mt-14">${shown.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          <div class="said">${esc(t('you_said'))}<q>${esc(state.text)}</q></div></div>
        <div class="card"><h3>${esc(t('what_now'))}</h3><ol class="list steps mt-14">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div>
      <div class="actions">
        <a class="btn red big" href="tel:1930">${icon('phone')} ${esc(t('call_1930'))}</a>
        <button class="btn green big" id="share-btn">${icon('chat')} ${esc(t('tell_family'))}</button>
        <button class="btn outline big" id="replay">${icon('speaker')} ${esc(t('hear_again'))}</button>
        <a class="btn soft big" href="#/check">${esc(t('new_check'))}</a>
      </div>
      ${r.category ? `<p class="muted mt-18">${esc(t('learn_more'))} <a href="#/learn/${esc(r.category.id)}" class="brand-link">${esc(catName(r.category.id))} — ${esc(t('learn_more_how'))}</a></p>` : ''}
      <p class="muted text-14 mt-10">${esc(t('disclaimer'))}</p>`;
    $('#replay').onclick = speakVerdict;
    $('#share-btn').onclick = () => app.openShare(app.callShareCtx());
    $$('[data-ans]', el).forEach((b) => (b.onclick = () => answerFollowup(b.dataset.ans === 'yes')));
    const fm = $('#fq-mic');
    if (fm) fm.onclick = () => listenFollowup(++state.flow);
  }

  /** Read the current result aloud and offer its follow-up question. */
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
      const res = await S.listenOnce(L.lang, { timeoutMs: FOLLOWUP_TIMEOUT_MS, onInterim: (x) => (heard.textContent = '“' + x + '”') });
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

  Object.assign(app, { pageResult, speakVerdict });
})(window.AuviraApp);
