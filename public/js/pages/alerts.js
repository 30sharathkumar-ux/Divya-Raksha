/* Seven-day anonymous report board. */
(function (app) {
  'use strict';
  const { L, t, $, $$, esc, catIcon, icon, catName, api, talk, render } = app;

  async function pageAlerts(el) {
    el.innerHTML = `<div class="page-head"><span class="eyebrow">${icon('bell')} ${t('al_eyebrow')}</span><h1>${t('al_h1')}</h1><p class="lead">${t('al_lead')}</p></div><div id="alerts-body"><p class="muted">${t('loading')}</p></div>`;
    const body = $('#alerts-body');
    let tr;
    try {
      tr = await api('/trends');
      const ids = new Set(window.ScamDetect.CATEGORIES.map((c) => c.id));
      const isCount = (n) => Number.isSafeInteger(n) && n >= 0;
      if (!isCount(tr.week) || !isCount(tr.scams) || !Array.isArray(tr.byCategory) || !tr.byCategory.length ||
          !tr.byCategory.every((c) => c && ids.has(c.id) && isCount(c.count) && typeof c.nameEn === 'string')) {
        throw new Error('Invalid trends response');
      }
    } catch (e) {
      body.innerHTML = `<p class="muted">${esc(e.message)}</p>`;
      return;
    }
    if (!body.isConnected) return;
    const max = Math.max(1, ...tr.byCategory.map((c) => c.count));
    const top = tr.byCategory[0];
    body.innerHTML = `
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
      try {
        await api('/reset-demo', { method: 'POST' });
        if (body.isConnected) render();
      } catch (error) {
        if (body.isConnected) app.toast(error.message, false);
      }
    };
  }

  Object.assign(app, { pageAlerts });
})(window.AuviraApp);
