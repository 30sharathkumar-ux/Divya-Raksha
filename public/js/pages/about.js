/* Project background and sources. */
(function (app) {
  'use strict';
  const { t, esc, icon } = app;

  // ---------- About: features, the problem with sources, references ----------
  const REFS = [
    { t: 'Indians lost ₹22,845 crore to cyber fraud in 2024 — MHA reply in Parliament', s: 'Inc42, Jul 2025', u: 'https://inc42.com/buzz/indians-lost-inr-22845-cr-to-cyber-fraud-in-2024-govt' },
    { t: '206% rise over 2023; 36.37 lakh cyber-fraud complaints in 2024 (NCRP + CFCFRMS)', s: 'Scroll, Jul 2025', u: 'https://scroll.in/latest/1084796/indians-lost-rs-22845-crore-to-cyber-fraud-in-2024-a-206-rise-from-previous-year-centre' },
    { t: '₹1,935 crore lost to “digital arrest” scams in 2024 — MoS Home Affairs', s: 'Inc42', u: 'https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt' },
    { t: 'Digital-arrest cases up 103% to 1,23,672 in 2024 (MHA data)', s: 'ThePrint', u: 'https://theprint.in/india/governance/after-465-spike-in-2024-mha-data-shows-digital-arrest-scams-are-on-a-decline-in-india/2857002' },
    { t: 'Smartphone and handset base in India', s: 'tele.net', u: 'https://tele.net.in/smartphone-users-in-india-to-surpass-one-billion-by-2025/' },
    { t: 'India Ageing Report 2023 — population aged 60+', s: 'UNFPA India', u: 'https://india.unfpa.org' },
    { t: 'National Cyber Crime Reporting Portal and 1930 helpline', s: 'Government of India', u: 'https://cybercrime.gov.in' },
    { t: 'Sanchar Saathi (Chakshu) — report fraud calls and SMS', s: 'Department of Telecommunications', u: 'https://sancharsaathi.gov.in' },
  ];
  const FEATURES = [
    'radar', 'message', 'micline', 'shield', 'chat', 'globe',
    'book', 'target', 'bell', 'life', 'download', 'lock',
  ];

  /** Render the project information and references in the supplied page container. */
  function pageAbout(el) {
    const copy = t('about_copy');
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('info')} ${esc(t('about_eyebrow'))}</span><h1>${esc(t('about_h1'))}</h1>
        <p class="lead">${esc(copy.lead)}</p></div>
      <h2>${esc(copy.problem)}</h2>
      <div class="grid g3 mt-14">
        <div class="stat"><div class="n alert-ink">₹22,845 cr</div><div class="l">${esc(copy.stats[0])} <small>MHA [1][2]</small></div></div>
        <div class="stat"><div class="n alert-ink">36 lakh+</div><div class="l">${esc(copy.stats[1])} <small>NCRP + CFCFRMS [2]</small></div></div>
        <div class="stat"><div class="n alert-ink">₹1,935 cr</div><div class="l">${esc(copy.stats[2])} <small>MHA [3][4]</small></div></div>
      </div>
      <p class="lead">${esc(copy.problemContext)}</p>
      <h2 class="section">${esc(copy.featuresTitle)}</h2>
      <div class="grid g3 mt-14">${FEATURES.map((ic, i) => `<div class="topic static-card"><span class="t-ic">${icon(ic)}</span><b>${esc(copy.features[i][0])}</b><p>${esc(copy.features[i][1])}</p></div>`).join('')}</div>
      <h2 class="section">${esc(copy.audienceTitle)}</h2>
      <p class="lead">${esc(copy.audience)}</p>
      <h2 class="section">${esc(copy.dependsTitle)}</h2>
      <p class="lead">${esc(copy.depends)}</p>
      <h2 class="section">${esc(copy.referencesTitle)}</h2>
      <p class="muted text-14">${esc(copy.referencesNote)}</p>
      <ol class="refs">${REFS.map((r) => `<li><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)} ${icon('ext')}</a><small>${esc(r.s)}</small></li>`).join('')}</ol>
      <p class="muted text-14 mt-16">${esc(copy.disclaimer)}</p>`;
  }

  Object.assign(app, { pageAbout });
})(window.AuviraApp);
