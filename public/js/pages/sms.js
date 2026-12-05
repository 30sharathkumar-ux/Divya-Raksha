/* SMS checks, share targets and demo inbox. */
(function (app) {
  'use strict';
  const DEMO_MESSAGE_INTERVAL_MS = 2600;

  const { t, $, $$, esc, icon, state, catName, api, talk, toast, liveBadge } = app;

  // ---------- SMS guard ----------
  const SG = window.SmsGuard;
  const DEMO_SMS = [
    { sender: 'JD-AIRTEL', text: 'Your Airtel bill of Rs 499 is generated. Pay easily using the Airtel Thanks app.' },
    { sender: 'VM-SBIOTP', text: '482913 is your OTP for a transaction of Rs. 24,999.00 at FLIPKART on your SBI card ending 4321. Do not share this OTP with anyone.' },
    { sender: '+91 98765 43210', text: 'Dear customer your SBI KYC is pending, account will be blocked today. Update now: bit.ly/sbi-kyc-upd' },
    { sender: 'BZ-SWIGGY', text: 'Your order is on the way! It will reach you in 20 minutes.' },
    { sender: '+91 81234 56789', text: 'Dear consumer your electricity power will be disconnected tonight at 9.30 pm. Download power-update.apk or call 8123456789' },
  ];
  const SMS_ICON = { otp: 'lock', scam: 'octagon', suspicious: 'triangle', safe: 'checkCircle' };
  let demoTimer = null;

  function smsHeadline(r) {
    return t('sms_v_' + r.verdict + '_t');
  }
  function smsSub(r) {
    if (r.verdict !== 'otp') return t('sms_v_' + r.verdict + '_s');
    if (r.purpose === 'payment') {
      const amount = r.amount ? Number(r.amount).toLocaleString('en-IN') : '—';
      const merchant = r.merchant ? t('sms_otp_merchant', { merchant: r.merchant }) : '';
      return t('sms_otp_pay', { amount, merchant }) + ' ' + t('sms_otp_pay_warn');
    }
    if (r.purpose === 'login') return t('sms_otp_login');
    return t('sms_otp_plain');
  }
  function smsReasons(r) {
    const out = r.flags.map((f) => t(f));
    (r.scam.reasonIds || []).forEach((id) => out.push(t(id)));
    return [...new Set(out)].slice(0, 5);
  }
  function smsSpeech(r) {
    return [smsHeadline(r) + '.', smsSub(r), smsReasons(r)[0] || ''].join(' ');
  }
  function smsReport(r) {
    const cat = r.scam.category ? r.scam.category.id : r.verdict === 'otp' ? 'otp' : 'other';
    const verdict = r.verdict === 'otp' ? (r.purpose === 'payment' ? 'suspicious' : 'safe') : r.verdict;
    api('/reports', { method: 'POST', body: { category: cat, verdict } }).catch(() => {});
  }

  function smsResultHtml(r) {
    const cls = r.verdict;
    const reasons = smsReasons(r);
    const facts = [];
    if (r.otpMasked) facts.push([t('sms_lbl_otp'), r.otpMasked]);
    if (r.amount) facts.push([t('sms_lbl_amount'), '₹' + Number(r.amount).toLocaleString('en-IN')]);
    if (r.merchant) facts.push([t('sms_lbl_merchant'), r.merchant]);
    if (r.sender) facts.push([t('sms_lbl_sender'), `${r.sender} · ${t('sms_sender_' + r.senderType)}`]);
    const steps = t('sms_steps_' + (r.verdict === 'otp' ? 'otp' : r.verdict));
    return `
      <div class="verdict ${cls}" ${cls === 'scam' ? 'role="alert"' : ''}>
        <div class="v-badge" aria-hidden="true">${icon(SMS_ICON[r.verdict])}</div>
        <div class="relative"><span class="cat">${icon('message')} SMS</span><h1 id="sms-result-title">${esc(smsHeadline(r))}</h1><p>${esc(smsSub(r))}</p></div>
      </div>
      ${facts.length ? `<div class="facts">${facts.map(([k, v]) => `<div><small>${esc(k)}</small><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
      ${r.links.length ? `<div class="links-box">${icon('globe')}<div><small>${esc(t('sms_lbl_links'))}</small>${r.links.map((l) => `<code>${esc(l)}</code>`).join(' ')}</div></div>` : ''}
      <div class="grid g2 section">
        ${reasons.length ? `<div class="card"><h3>${esc(t('why'))}</h3><ul class="list reasons mt-14">${reasons.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
        <div class="card"><h3>${esc(t('what_now'))}</h3><ol class="list steps mt-14">${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div>
      </div>
      <div class="actions">
        ${r.verdict !== 'safe' ? `<a class="btn red" href="tel:1930">${icon('phone')} ${esc(t('call_1930'))}</a>` : ''}
        ${r.verdict === 'scam' || r.verdict === 'suspicious' ? `<a class="btn outline" href="https://sancharsaathi.gov.in" target="_blank" rel="noopener">${icon('flag')} ${esc(t('report_chakshu'))}</a>` : ''}
        ${r.verdict !== 'safe' ? `<button class="btn green" data-sms-share>${icon('chat')} ${esc(t('tell_family'))}</button>` : ''}
        <button class="btn soft" data-sms-hear>${icon('speaker')} ${esc(t('hear_again'))}</button>
      </div>`;
  }

  function checkSms(text, sender, { speak = true } = {}) {
    const box = $('#sms-result');
    if (!box) return;
    const r = SG.analyzeSms(text, sender);
    box.innerHTML = smsResultHtml(r);
    box.hidden = false;
    const announcement = $('#sms-announcement');
    if (announcement) announcement.textContent = r.verdict === 'scam' ? '' : `${smsHeadline(r)}. ${smsSub(r)}`;
    $('[data-sms-hear]', box).onclick = () => talk(smsSpeech(r));
    const sb = $('[data-sms-share]', box);
    if (sb) {
      const cat = r.scam.category ? r.scam.category.id : null;
      sb.onclick = () => app.openShare({
        source: 'sms',
        verdict: r.verdict,
        category: cat ? catName(cat) : '',
        reasonIds: r.flags.concat(r.scam.reasonIds || []),
        sms: r,
        text,
        tip: r.verdict === 'otp' ? t('sms_steps_otp')[0] : t('sms_steps_' + (r.verdict === 'scam' ? 'scam' : 'suspicious'))[0],
      }, r.verdict === 'otp' && r.purpose === 'payment' ? 'help' : 'inform');
    }
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    smsReport(r);
    if (r.verdict === 'scam' || (r.verdict === 'otp' && r.purpose === 'payment')) navigator.vibrate && navigator.vibrate([200, 100, 200]);
    if (speak) talk(smsSpeech(r));
    return r;
  }

  function showSmsAlert(sms, r) {
    let a = $('#sms-alert');
    if (!a) {
      a = document.createElement('div');
      a.id = 'sms-alert';
      a.className = 'sms-alert';
      a.setAttribute('role', 'alertdialog');
      document.body.appendChild(a);
    }
    a.className = 'sms-alert ' + r.verdict;
    a.innerHTML = `
      <div class="sa-card">
        <div class="sa-top" role="alert"><span class="sa-ic">${icon(SMS_ICON[r.verdict])}</span><div><b>${esc(r.verdict === 'otp' ? t('alert_otp_t') : t('alert_scam_t'))}</b><small>${esc(sms.sender)}</small></div></div>
        <p class="sa-msg">“${esc(sms.text)}”</p>
        <p class="sa-why">${esc(smsSub(r))}</p>
        <div class="actions mt-14"><button class="btn light" data-a="open">${esc(t('alert_open'))}</button>${r.verdict !== 'safe' ? `<a class="btn red" href="tel:1930">${icon('phone')} 1930</a>` : ''}<button class="btn ghost-light" data-a="ok">${esc(t('alert_ok'))}</button></div>
      </div>`;
    a.hidden = false;
    a.setAttribute('aria-modal', 'true');
    a.setAttribute('aria-label', r.verdict === 'otp' ? t('alert_otp_t') : t('alert_scam_t'));
    const close = () => { a.hidden = true; release(); };
    const release = window.AuviraView.dialog(a, () => $('[data-a=ok]', a).click());
    navigator.vibrate && navigator.vibrate([300, 120, 300, 120, 300]);
    $('[data-a=ok]', a).onclick = () => close();
    $('[data-a=open]', a).onclick = () => {
      close();
      $('#sms-text').value = sms.text;
      $('#sms-sender').value = sms.sender;
      checkSms(sms.text, sms.sender, { speak: false });
    };
    talk(`${r.verdict === 'otp' ? t('alert_otp_t') : t('alert_scam_t')}. ${smsSub(r)}`);
  }

  function runSmsDemo() {
    clearInterval(demoTimer);
    const list = $('#inbox');
    if (!list) return;
    list.replaceChildren();
    $('#demo-btn').textContent = t('sms_demo_again');
    let i = 0;
    const flow = state.flow;
    const push = () => {
      if (flow !== state.flow || !$('#inbox') || i >= DEMO_SMS.length) return clearInterval(demoTimer);
      const sms = DEMO_SMS[i++];
      const r = SG.analyzeSms(sms.text, sms.sender);
      const row = document.createElement('button');
      row.className = 'sms-row ' + r.verdict;
      row.innerHTML = `<span class="sr-av">${esc(sms.sender.replace(/[^A-Za-z0-9+]/g, '').slice(0, 2))}</span><span class="sr-body"><b>${esc(sms.sender)}</b><span>${esc(sms.text)}</span></span><span class="sr-tag">${icon(SMS_ICON[r.verdict])}</span>`;
      row.onclick = () => {
        $('#sms-text').value = sms.text;
        $('#sms-sender').value = sms.sender;
        checkSms(sms.text, sms.sender);
      };
      list.prepend(row);
      if (r.verdict === 'scam' || (r.verdict === 'otp' && r.purpose === 'payment')) {
        clearInterval(demoTimer);
        showSmsAlert(sms, r);
        const resume = () => {
          if (flow === state.flow) demoTimer = setInterval(push, DEMO_MESSAGE_INTERVAL_MS);
        };
        const a = $('#sms-alert');
        $$('[data-a]', a).forEach((b) => b.addEventListener('click', resume, { once: true }));
      }
    };
    push();
    demoTimer = setInterval(push, DEMO_MESSAGE_INTERVAL_MS);
  }

  /** Render the SMS input, share target and demo inbox in the supplied page container. */
  function pageSms(el) {
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('message')} ${esc(t('sms_eyebrow'))}</span><h1>${esc(t('sms_h1'))}</h1><p class="lead">${esc(t('sms_lead'))}</p></div>
      <div class="sms-grid">
        <div class="card">
          <input id="sms-sender" class="sms-input" placeholder="${esc(t('sms_sender_ph'))}" aria-label="${esc(t('sms_lbl_sender'))}">
          <textarea id="sms-text" aria-label="${esc(t('sms_text_ph'))}" class="story mt-10" placeholder="${esc(t('sms_text_ph'))}"></textarea>
          <div id="sms-live" class="live"></div>
          <div class="actions mt-12">
            <button class="btn primary" id="sms-go">${icon('shield')} ${esc(t('sms_check'))}</button>
            <button class="btn outline" id="sms-paste">${icon('clipboard')} ${esc(t('sms_paste'))}</button>
            <button class="btn soft" id="sms-mic">${icon('speaker')} ${esc(t('sms_read'))}</button>
          </div>
          <p class="muted note">${icon('lock')} ${esc(t('sms_privacy'))}</p>
        </div>
        <div class="card share-card">
          <h3>${icon('download')} ${esc(t('sms_share_t'))}</h3>
          <ol class="list steps mt-14">${t('sms_share_steps').map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
          <button class="btn brand mt-16" id="install-btn">${icon('download')} ${esc(t('sms_install'))}</button>
          <p class="muted text-14 mt-8" id="install-hint" hidden>${esc(t('sms_install_hint'))}</p>
        </div>
      </div>
      <div id="sms-result" class="section" hidden></div>
      <div id="sms-announcement" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="section demo-wrap">
        <div>
          <span class="pill">DEMO</span>
          <h2 class="mt-10">${esc(t('sms_demo_t'))}</h2>
          <p class="lead text-17">${esc(t('sms_demo_lead'))}</p>
          <div class="actions"><button class="btn brand big" id="demo-btn">${icon('play')} ${esc(t('sms_demo_start'))}</button></div>
        </div>
        <div class="phone"><div class="phone-top"><span>${esc(t('sms_inbox'))}</span><span>9:41</span></div><div class="inbox" id="inbox"><p class="muted inbox-empty">${icon('inbox')}</p></div></div>
      </div>`;
    // Real-time SMS check: risk updates while typing; pasting runs the full check at once.
    const smsLive = () => {
      const v = $('#sms-text').value.trim();
      if (v.length < 12) return liveBadge($('#sms-live'));
      const r = SG.analyzeSms(v, $('#sms-sender').value.trim());
      liveBadge($('#sms-live'), r.verdict, smsHeadline(r), smsReasons(r)[0] || (r.verdict === 'otp' ? smsSub(r).split('. ')[0] : ''));
    };
    const SMS_DEBOUNCE_MS = 150;
    const updateRisk = window.AuviraView.debounce(smsLive, SMS_DEBOUNCE_MS);
    for (const input of [$('#sms-text'), $('#sms-sender')]) {
      input.addEventListener('input', updateRisk);
      input.addEventListener('change', updateRisk);
    }
    window.AuviraView.onLeave(() => clearInterval(demoTimer));
    $('#sms-text').addEventListener('paste', () => window.AuviraView.delay(() => {
      smsLive();
      const v = $('#sms-text').value.trim();
      if (v) checkSms(v, $('#sms-sender').value.trim());
    }, 30));
    smsLive();
    $('#sms-go').onclick = () => {
      const text = $('#sms-text').value.trim();
      if (!text) return toast(t('sms_empty'));
      checkSms(text, $('#sms-sender').value.trim());
    };
    $('#sms-paste').onclick = async () => {
      try {
        const txt = await navigator.clipboard.readText();
        if (!txt) throw new Error('empty');
        $('#sms-text').value = txt;
        checkSms(txt, $('#sms-sender').value.trim());
      } catch {
        toast(t('sms_clip_fail'));
      }
    };
    $('#sms-mic').onclick = async () => {
      const said = await app.listen({ mode: 'story' });
      if (said === null) return;
      if (!said) return toast(t('say_nothing'));
      $('#sms-text').value = said;
      checkSms(said, $('#sms-sender').value.trim());
    };
    $('#demo-btn').onclick = runSmsDemo;
    $('#install-btn').onclick = async () => {
      if (state.installPrompt) {
        state.installPrompt.prompt();
        state.installPrompt = null;
      } else $('#install-hint').hidden = false;
    };
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) $('#install-btn').hidden = true;
    // An SMS shared into the app from another app.
    if (state.shared) {
      const s = state.shared;
      state.shared = null;
      $('#sms-text').value = s.text;
      $('#sms-sender').value = s.sender || '';
      window.AuviraView.delay(() => checkSms(s.text, s.sender), 200);
    }
  }

  Object.assign(app, { pageSms });
})(window.AuviraApp);
