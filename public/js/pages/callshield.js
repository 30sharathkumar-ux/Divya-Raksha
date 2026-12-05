/* Live call risk meter and warnings. */
(function (app) {
  'use strict';
  const { D, S, L, t, $, esc, icon, state, catName, talk, banner, reasonsOf, riskOf, unsupported } = app;

  // ---------- Live Call Shield (real-time call scam detection) ----------
  const SHIELD_DEMO = {
    hi: ['हैलो, मैं मुंबई क्राइम ब्रांच से इंस्पेक्टर बोल रहा हूँ।', 'आपके आधार कार्ड से एक पार्सल में ड्रग्स मिले हैं।', 'आप पर मनी लॉन्ड्रिंग का केस है, अभी अरेस्ट होगा।', 'वीडियो कॉल पर रहिए और किसी को मत बताना।', 'जाँच के लिए अभी पैसे ट्रांसफर कीजिए।'],
    en: ['Hello, this is an inspector from Mumbai crime branch.', 'A parcel with drugs was found on your Aadhaar card.', 'There is a money laundering case and you will be arrested.', 'Stay on the video call and keep this secret.', 'Transfer money now for verification.'],
  };
  let shield = null;

  function shieldUpdate(text) {
    if (!shield) return;
    shield.text = text;
    const words = text.split(/\s+/);
    $('#sh-text').textContent = (words.length > 60 ? '… ' : '') + words.slice(-60).join(' ');
    const r = D.analyze(text);
    const risk = riskOf(r);
    const st = r.verdict === 'scam' ? 'scam' : r.verdict === 'suspicious' ? 'warn' : 'safe';
    const card = $('#sh-card');
    card.dataset.state = st;
    $('#sh-status').textContent = t('sh_' + st);
    $('#sh-bar').style.width = risk + '%';
    $('#sh-pct').textContent = risk + '%';
    const reasons = reasonsOf(r);
    $('#sh-flags').innerHTML = reasons.length ? reasons.map((x) => `<li>${esc(x)}</li>`).join('') : `<li class="muted">${t('sh_none')}</li>`;
    if (r.verdict === 'scam' && !shield.alerted) {
      shield.alerted = true;
      showShieldAlert(r, text);
    }
  }

  async function startShield(demo = false) {
    if (shield) return stopShield();
    if (!demo && !S.supported) return unsupported();
    if (!demo && !window.isSecureContext) return banner('err_insecure');
    shield = { text: '', alerted: false, reader: null, timer: null, demo };
    const btn = $('#sh-start');
    if (btn) btn.innerHTML = `${icon('stop')} ${t('sh_stop')}`;
    $('#sh-card').dataset.state = 'listening';
    $('#sh-status').textContent = t('sh_listening');
    if (demo) {
      const lines = SHIELD_DEMO[L.contentLang() === 'en' ? 'en' : 'hi'];
      const words = lines.join(' ').split(' ');
      let i = 0;
      shield.timer = setInterval(() => {
        if (!shield) return;
        shieldUpdate(words.slice(0, ++i).join(' '));
        if (i >= words.length) clearInterval(shield.timer);
      }, 170);
      return;
    }
    // Speak first, then listen, so Auvira doesn't hear itself.
    const session = shield;
    await talk(t('sh_say_start'));
    if (shield !== session) return;
    shield.reader = S.createReader(L.lang, {
      onUpdate: ({ finalText, interimText }) => shieldUpdate((finalText + ' ' + (interimText || '')).trim()),
      onError: (err) => {
        stopShield();
        banner(err === 'not-allowed' || err === 'service-not-allowed' ? 'err_mic' : err === 'network' ? 'err_network' : err === 'audio-capture' ? 'err_nomic' : 'err_voice');
      },
    });
    try {
      shield.reader.start();
    } catch {
      stopShield();
      banner('err_voice');
    }
  }

  function stopShield() {
    if (!shield) return;
    if (shield.reader) shield.reader.stop();
    clearInterval(shield.timer);
    shield = null;
    const btn = $('#sh-start');
    if (btn) btn.innerHTML = `${icon('micline')} ${t('sh_start')}`;
    const card = $('#sh-card');
    if (card && card.dataset.state === 'listening') {
      card.dataset.state = 'idle';
      $('#sh-status').textContent = t('sh_idle');
    }
  }

  function showShieldAlert(r, text) {
    let a = $('#sh-alert');
    if (!a) {
      a = document.createElement('div');
      a.id = 'sh-alert';
      a.className = 'sms-alert';
      a.setAttribute('role', 'alertdialog');
      document.body.appendChild(a);
    }
    a.innerHTML = `
      <div class="sa-card big">
        <div class="sa-top" role="alert"><span class="sa-ic">${icon('octagon')}</span><div><b>${t('sh_alert_t')}</b><small>${r.category ? esc(catName(r.category.id)) : ''}</small></div></div>
        <p class="sa-why">${t('sh_alert_s')}</p>
        <ul class="sa-list">${reasonsOf(r).slice(0, 3).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="actions mt-16"><button class="btn light" data-sh="ok">${icon('phoneOff')} ${t('sh_hungup')}</button><a class="btn ghost-light" href="tel:1930">${icon('phone')} 1930</a><button class="btn ghost-light" data-sh="family">${icon('chat')} ${t('tell_family')}</button></div>
      </div>`;
    a.hidden = false;
    a.setAttribute('aria-modal', 'true');
    a.setAttribute('aria-label', t('sh_alert_t'));
    const release = window.AuviraView.dialog(a, () => $('[data-sh=ok]', a).click());
    navigator.vibrate && navigator.vibrate([400, 150, 400, 150, 400]);
    talk(t('sh_say_alert'));
    $('[data-sh=ok]', a).onclick = () => {
      a.hidden = true;
      release();
      stopShield();
    };
    $('[data-sh=family]', a).onclick = () => {
      a.hidden = true;
      release();
      stopShield();
      app.openShare({ source: 'call', verdict: 'scam', category: r.category ? catName(r.category.id) : '', reasonIds: r.reasonIds || [], text, tip: r.category ? t('steps_' + r.category.id)[0] : t('steps_general')[0] }, 'inform');
    };
  }

  function pageShield(el) {
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('radar')} ${t('sh_eyebrow')}</span><h1>${t('sh_h1')}</h1><p class="lead">${t('sh_lead')}</p></div>
      <div class="shield-card" id="sh-card" data-state="idle">
        <div class="sh-top"><span class="sh-dot"></span><b id="sh-status">${t('sh_idle')}</b></div>
        <div class="sh-meter-lbl"><span>${t('sh_risk')}</span><b id="sh-pct">0%</b></div>
        <div class="sh-meter"><span id="sh-bar"></span></div>
        <div class="actions"><button class="btn brand big" id="sh-start">${icon('micline')} ${t('sh_start')}</button><button class="btn outline big" id="sh-demo">${icon('play')} ${t('sh_demo')}</button></div>
      </div>
      <div class="grid g2 section">
        <div class="card"><h3>${icon('micline')} ${t('sh_heard')}</h3><p id="sh-text" class="sh-text">—</p></div>
        <div class="card"><h3>${icon('flag')} ${t('sh_flags')}</h3><ul class="list reasons mt-12" id="sh-flags"><li class="muted">${t('sh_none')}</li></ul></div>
      </div>
      <div class="card section"><h3>${t('sh_how')}</h3><ol class="list steps mt-12">${t('sh_steps').map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
        <p class="note">${icon('lock')} ${t('sh_privacy')}</p><p class="note">${icon('info')} ${t('sh_app_note')}</p></div>`;
    $('#sh-start').onclick = () => startShield(false);
    $('#sh-demo').onclick = () => {
      if (shield) stopShield();
      startShield(true);
    };
  }

  Object.assign(app, { stopShield, pageShield, startShield });
})(window.AuviraApp);
