/* Scam library and topic guides. */
(function (app) {
  'use strict';
  const { D, C, L, t, $, esc, catIcon, icon, catName, talk, go } = app;

  /** Render the language fallback note for guide and practice content. */
  function contentNote() {
    const n = t('content_note');
    return n ? `<p class="pill mt-12">${icon('globe')} ${esc(n)}</p>` : '';
  }

  /** Render the translated scam guide index in the supplied page container. */
  function pageLearn(el) {
    const cl = L.contentLang();
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('book')} ${esc(t('learn_eyebrow'))}</span><h1>${esc(t('learn_h1'))}</h1><p class="lead">${esc(t('learn_lead'))}</p>${contentNote()}</div>
      <div class="grid g3">${D.CATEGORIES.map((c) => {
        const lib = C.library(c.id, cl);
        return `<a class="topic" href="#/learn/${esc(c.id)}"><span class="t-ic">${catIcon(c.id)}</span><b>${esc(catName(c.id))}</b><p>${esc(lib.summary)}</p></a>`;
      }).join('')}</div>`;
  }

  /** Render the guide for a single scam category in the supplied page container. */
  function pageTopic(el, id) {
    const c = D.CATEGORIES.find((x) => x.id === id);
    if (!c) return go('/learn');
    const cl = L.contentLang();
    const lib = C.library(id, cl);
    const i = D.CATEGORIES.indexOf(c);
    const next = D.CATEGORIES[(i + 1) % D.CATEGORIES.length];
    const speakLang = cl === 'en' ? 'en' : 'hi';
    el.innerHTML = `
      <a href="#/learn" class="eyebrow no-underline">${icon('back')} ${esc(t('all_scams'))}</a>
      <div class="topic-hero mt-12"><span class="t-ic">${catIcon(id)}</span><h1>${esc(catName(id))}</h1><p>${esc(lib.summary)}</p>
        <div class="actions"><button class="btn light" id="hear">${icon('speaker')} ${esc(t('hear'))}</button><a class="btn ghost-light" href="#/check">${esc(t('got_call_check'))} ${icon('arrow')}</a></div></div>
      ${contentNote()}
      <div class="grid g2 section">
        <div class="card"><h3>${esc(t('how_works'))}</h3><ol class="list steps mt-14">${lib.how.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
        <div class="card"><h3>${esc(t('what_do'))}</h3><ol class="list steps mt-14">${t('steps_' + id).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div>
      <div class="truth section"><span class="ti">${icon('bulb')}</span><div><b>${esc(t('truth'))}</b><p>${esc(lib.truth)}</p></div></div>
      <div class="actions"><a class="btn outline" href="#/learn/${esc(next.id)}">${esc(t('next'))}: ${esc(catName(next.id))} ${icon('arrow')}</a><a class="btn soft" href="#/practice">${esc(t('practice_btn'))}</a></div>`;
    $('#hear').onclick = () => talk(`${lib.summary} ${lib.how.join(' ')} ${lib.truth}`, speakLang);
  }

  Object.assign(app, { pageLearn, pageTopic, contentNote });
})(window.AuviraApp);
