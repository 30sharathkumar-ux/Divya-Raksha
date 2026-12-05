/* Local check history and replay. */
(function (app) {
  'use strict';
  const { t, $, $$, esc, icon, history, timeAgo } = app;

  /** Render one validated local history entry with an escaped story preview. */
  function historyRow(h) {
    const label = t('lbl_' + h.verdict);
    return `<a class="h-row" href="#/result" data-h="${esc(h.text)}"><span class="h-dot ${esc(h.verdict)}"></span><span class="shrink"><q>${esc(h.text)}</q><small>${esc(label)} · ${esc(timeAgo(h.at))}</small></span>${icon('arrow')}</a>`;
  }
  /** Bind saved stories to the normal check and replay flow. */
  function bindHistoryRows(el) {
    $$('[data-h]', el).forEach((a) => (a.onclick = (e) => {
      e.preventDefault();
      app.doCheck(a.dataset.h);
    }));
  }

  /** Render the saved checks and the local clear-history action in the supplied page container. */
  function pageHistory(el) {
    const list = history.all();
    el.innerHTML = `<div class="page-head"><span class="eyebrow">${icon('clock')} ${esc(t('hi_eyebrow'))}</span><h1>${esc(t('hi_h1'))}</h1><p class="lead">${esc(t('hi_lead'))}</p></div>
      ${list.length ? `<div class="card">${list.map(historyRow).join('')}</div><div class="actions"><button class="btn outline" id="h-clear">${esc(t('clear_all'))}</button></div>` : `<div class="card empty"><div class="e">${icon('clock')}</div><p>${esc(t('empty'))} <a href="#/check" class="brand-link">${esc(t('first_check'))}</a></p></div>`}`;
    bindHistoryRows(el);
    const c = $('#h-clear');
    if (c) c.onclick = () => {
      history.clear();
      pageHistory(el);
      el.querySelector('h1').tabIndex = -1;
      el.querySelector('h1').focus();
    };
  }

  Object.assign(app, { pageHistory, historyRow, bindHistoryRows });
})(window.AuviraApp);
