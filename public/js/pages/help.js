/* Fraud helpline and recovery steps. */
(function (app) {
  'use strict';
  const { t, $, esc, icon, state, talk } = app;

  /** Render the SOS actions and recovery steps in the supplied page container. */
  function pageHelp(el) {
    const steps = t('sos_steps');
    el.innerHTML = `
      <div class="sos-hero"><span class="eyebrow sos-eyebrow">${icon('life')} ${esc(t('help_eyebrow'))}</span><h1 class="mt-8">${esc(t('help_h1'))}</h1>
        <p>${esc(t('help_lead'))}</p>
        <div class="actions"><a class="btn light big" href="tel:1930">${icon('phone')} ${esc(t('call_now'))}</a><button class="btn ghost-light big" id="sos-family">${icon('chat')} ${esc(t('ask_family_help'))}</button><button class="btn ghost-light big" id="sos-hear">${icon('speaker')} ${esc(t('hear'))}</button></div></div>
      <div class="card section"><div class="timeline">${steps.map((s, i) => `<div class="tl"><span class="num">${i + 1}</span><div><b>${esc(s.t)}</b><p>${esc(s.d)}</p></div></div>`).join('')}</div></div>
      <div class="grid g3 section">
        <a class="card help-link" href="tel:1930"><span class="hi">${icon('phone')}</span><span><b>1930</b><small>${esc(t('helpline_sub'))}</small></span></a>
        <a class="card help-link" href="https://cybercrime.gov.in" target="_blank" rel="noopener"><span class="hi">${icon('globe')}</span><span><b>cybercrime.gov.in</b><small>${esc(t('cyber_sub'))}</small></span></a>
        <a class="card help-link" href="https://sancharsaathi.gov.in" target="_blank" rel="noopener"><span class="hi">${icon('flag')}</span><span><b>${esc(t('sanchar'))}</b><small>${esc(t('sanchar_sub'))}</small></span></a>
      </div>`;
    $('#sos-family').onclick = () => app.openShare(state.result ? app.callShareCtx() : { source: 'sos' }, 'help');
    $('#sos-hear').onclick =() => talk(steps.map((s, i) => `${i + 1}. ${s.t}. ${s.d}`).join(' '));
  }

  Object.assign(app, { pageHelp });
})(window.AuviraApp);
