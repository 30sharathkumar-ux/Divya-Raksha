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
    ['radar', 'Live Call Shield', 'Real time: listens to a call on speaker and warns the moment scam lines appear.'],
    ['message', 'Real-time SMS guard', 'Checks an SMS as you paste or type it; decodes OTP messages; flags phishing links.'],
    ['micline', 'Voice on every page', 'Say anything — Peeku understands and opens the right page.'],
    ['shield', 'Call check', 'Describe a call; get scam / careful / clear, with reasons and steps.'],
    ['chat', 'Tell family', 'Writes a clear WhatsApp/SMS message in your name, OTP masked.'],
    ['globe', '6 languages', 'Hindi, English, Marathi, Bengali, Tamil, Telugu — speech, replies and screens.'],
    ['book', 'Scam guide', '10 common scams explained simply and read aloud.'],
    ['target', 'Practice by voice', 'Hear real-sounding calls and answer “scam” or “safe”.'],
    ['bell', 'Weekly alerts', 'Which scams people report this week — only the type is counted.'],
    ['life', 'SOS help', 'First-hour steps if money is lost: 1930, bank, cybercrime.gov.in.'],
    ['download', 'Installable app', 'Install on Android; share any SMS straight into Divya Raksha.'],
    ['lock', 'Private by design', 'Checks run on the phone; no paid APIs; nothing is recorded.'],
  ];

  /** Render the project information and references in the supplied page container. */
  function pageAbout(el) {
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('info')} ${esc(t('about_eyebrow'))}</span><h1>${esc(t('about_h1'))}</h1>
        <p class="lead">Divya Raksha lets anyone describe a strange call or message by voice — in Hindi, English, Marathi, Bengali, Tamil or Telugu — and hear in seconds if it’s a scam, why, and what to do. Mascot: Peeku, the owl who listens for you.</p></div>
      <h2>The problem</h2>
      <div class="grid g3 mt-14">
        <div class="stat"><div class="n alert-ink">₹22,845 cr</div><div class="l">lost to cyber fraud in 2024, up 206% <small>MHA in Parliament [1][2]</small></div></div>
        <div class="stat"><div class="n alert-ink">36 lakh+</div><div class="l">cyber-fraud complaints in 2024 <small>NCRP + CFCFRMS [2]</small></div></div>
        <div class="stat"><div class="n alert-ink">₹1,935 cr</div><div class="l">lost to fake-police “digital arrest” calls <small>MHA data [3][4]</small></div></div>
      </div>
      <p class="lead">Scams win in minutes through fear and hurry. The people targeted most — older parents, first-time smartphone users, people who don’t read English SMS — can’t stop to type a question. But they can say what happened.</p>
      <h2 class="section">Features</h2>
      <div class="grid g3 mt-14">${FEATURES.map(([ic, h, d]) => `<div class="topic static-card"><span class="t-ic">${icon(ic)}</span><b>${esc(h)}</b><p>${esc(d)}</p></div>`).join('')}</div>
      <h2 class="section">Who it’s for</h2>
      <p class="lead">Older parents and grandparents (about 15 crore Indians are 60+ [6]), people more at ease in their own language, first-time smartphone users, and their families. Every one of India’s 100 crore+ phones receives these calls and SMS [5].</p>
      <h2 class="section">What it depends on</h2>
      <p class="lead">Browser speech recognition and the phone’s voices (free). Scam detection is Divya Raksha’s own explainable rules — no AI model, no paid API key. If browser speech ever becomes costly or stops, Divya Raksha can switch to open Indian-language speech models (AI4Bharat, Bhashini); typing and on-screen text always work.</p>
      <h2 class="section">References</h2>
      <ol class="refs">${REFS.map((r) => `<li><a href="${esc(r.u)}" target="_blank" rel="noopener">${esc(r.t)} ${icon('ext')}</a><small>${esc(r.s)}</small></li>`).join('')}</ol>
      <p class="muted text-14 mt-16">Divya Raksha gives guidance based on known scam patterns, not legal advice. If money was lost, call 1930 immediately.</p>`;
  }

  Object.assign(app, { pageAbout });
})(window.AuviraApp);
