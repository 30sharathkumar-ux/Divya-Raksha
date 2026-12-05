/* Local check history and replay. */
(function (app) {
  'use strict';
  const { t, $, $$, esc, icon, history, timeAgo } = app;

  function historyRow(h) {
    const label = t('lbl_' + h.verdict);
    return `<a class="h-row" href="#/result" data-h="${esc(h.text)}"><span class="h-dot ${h.verdict}"></span><span class="shrink"><q>${esc(h.text)}</q><small>${label} · ${timeAgo(h.at)}</small></span>${icon('arrow')}</a>`;
  }
  function bindHistoryRows(el) {
    $$('[data-h]', el).forEach((a) => (a.onclick = (e) => {
      e.preventDefault();
      app.doCheck(a.dataset.h);
    }));
  }

  function pageHistory(el) {
    const list = history.all();
    el.innerHTML = `<div class="page-head"><span class="eyebrow">${icon('clock')} ${t('hi_eyebrow')}</span><h1>${t('hi_h1')}</h1><p class="lead">${t('hi_lead')}</p></div>
      ${list.length ? `<div class="card">${list.map(historyRow).join('')}</div><div class="actions"><button class="btn outline" id="h-clear">${t('clear_all')}</button></div>` : `<div class="card empty"><div class="e">${icon('clock')}</div><p>${t('empty')} <a href="#/check" class="brand-link">${t('first_check')}</a></p></div>`}`;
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
