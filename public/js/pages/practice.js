/* Interactive scam recognition practice. */
(function (app) {
  'use strict';
  const ANSWER_TIMEOUT_MS = 6000;
  const NEXT_QUESTION_MS = 900;

  const { VR, C, S, L, t, $, $$, esc, MIC, icon, state, talk, render, micDenied } = app;

  /** Render the current practice question or final score in the supplied page container. */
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
        <div class="page-head"><span class="eyebrow">${icon('target')} ${esc(t('pr_done_eyebrow'))}</span><h1>${esc(t('pr_score', { n: P.score, total }))} </h1>
        <p class="lead">${esc(pct >= 75 ? t('pr_done_good') : t('pr_done_try'))}</p></div>
        <div class="actions"><button class="btn brand big" id="again">${esc(t('again'))}</button><a class="btn outline big" href="#/learn">${esc(t('q_learn_t'))}</a></div>`;
      $('#again').onclick = () => {
        state.practice = null;
        render();
      };
      talk(t('say_pr_done', { n: P.score, total }));
      return;
    }
    const q = items[P.i];
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('target')} ${esc(t('pr_eyebrow'))}</span><h1>${esc(t('pr_h1'))}</h1><p class="lead">${esc(t('pr_lead'))}</p>${app.contentNote()}</div>
      <div class="p-top"><div class="p-progress"><span></span></div><span class="p-score">${P.i + 1} / ${total} · ${P.score} ✓</span></div>
      <div class="call-card"><span class="who">${icon(/SMS|WhatsApp|व्हाट्सऐप/i.test(q.who) ? 'message' : 'phone')} ${esc(L.clean(q.who))}</span><p class="says">“${esc(q.says)}”</p><p class="ask">${esc(t('pr_ask'))}</p></div>
      <div class="answer-row">
        <button class="mic-round practice-mic" id="p-mic" aria-label="${esc(t('pr_say'))}">${MIC}</button>
        <button class="btn red" data-p="scam">${esc(t('scam_btn'))}</button>
        <button class="btn green" data-p="safe">${esc(t('safe_btn'))}</button>
      </div>
      <p class="muted mt-8 heard-line" id="p-heard"></p>
      <div id="p-feedback"></div>`;
    $$('[data-p]', el).forEach((b) => (b.onclick = () => practiceAnswer(b.dataset.p)));
    $('.p-progress span', el).style.width = (P.i / total) * 100 + '%';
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
    const res = await S.listenOnce(L.lang, { timeoutMs: ANSWER_TIMEOUT_MS, onInterim: (x) => ($('#p-heard').textContent = '“' + x + '”') });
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
    $('#p-feedback').innerHTML = `<div class="feedback ${right ? 'right' : 'wrong'}"><b>${esc(right ? t('right') : t('wrong_attn'))}</b>${esc(q.scam ? t('is_scam') : t('is_safe'))} ${esc(q.why)}<div class="actions mt-12"><button class="btn primary" id="p-next">${esc(t('next_btn'))} ${icon('arrow')}</button></div></div>`;
    $('#p-next').onclick = nextPractice;
    const flow = ++state.flow;
    await talk(`${right ? t('say_right') : t('say_attn')} ${q.scam ? t('is_scam') : t('is_safe')}`);
    if (flow !== state.flow) return;
    await talk(q.why, L.contentLang() === 'en' ? 'en' : 'hi');
    if (flow === state.flow) window.AuviraView.delay(() => flow === state.flow && nextPractice(), NEXT_QUESTION_MS);
  }

  function nextPractice() {
    const P = state.practice;
    P.i++;
    P.answered = null;
    render();
  }

  Object.assign(app, { pagePractice });
})(window.AuviraApp);
