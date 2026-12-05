/* Family message composer and voice controls. */
(function (app) {
  'use strict';
  const VOICE_TURN_MS = 8000;
  const OPEN_PROMPT_MS = 350;

  const { D, S, L, t, $, $$, esc, MIC, icon, state, catName, talk, micDenied } = app;

  // ---------- share with family ----------
  /** Context for the family message from the current call check. */
  function callShareCtx() {
    const r = state.result;
    if (!r) return { source: 'sos' };
    const cat = r.category ? r.category.id : null;
    return { source: 'call', verdict: r.verdict, category: cat ? catName(cat) : '', reasonIds: r.reasonIds || [], text: state.text, tip: cat ? t('steps_' + cat)[0] : t('steps_general')[0] };
  }

  /** Open an editable family message using the current call, SMS or SOS context. */
  function openShare(ctx, mode) {
    let sheet = $('#share-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'share-sheet';
      sheet.className = 'share-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      document.body.appendChild(sheet);
    }
    const st = { mode: mode || (ctx.source === 'sos' ? 'help' : 'inform'), include: false, note: '', open: true };
    const savedName = window.AuviraStorage.get('name') || '';
    sheet.innerHTML = `
      <div class="ss-card">
        <div class="ss-head"><div><h2>${icon('chat')} ${esc(t('share_title'))}</h2><p class="muted">${esc(t('share_sub'))}</p></div><button class="icon-btn" data-ss="close" aria-label="${esc(t('share_close'))}">✕</button></div>
        <div class="ss-voice">
          <button class="mic-round" id="ss-mic" aria-label="${esc(t('ss_voice_t'))}">${MIC}</button>
          <div class="ss-voice-body"><b>${esc(t('ss_voice_t'))}</b><p class="ss-hint">${esc(t('ss_voice_hint'))}</p><p class="heard" id="ss-heard" aria-live="polite"></p></div>
        </div>
        <label class="ss-lbl">${esc(t('share_name_lbl'))}<input id="ss-name" class="sms-input" placeholder="${esc(t('share_name_ph'))}" value="${esc(savedName)}" autocomplete="name"></label>
        <p class="ss-lbl">${esc(t('share_mode_lbl'))}</p>
        <div class="ss-modes">${['inform', 'help', 'warn'].map((m) => `<button class="ss-mode" data-mode="${m}">${esc(t('share_mode_' + m))}</button>`).join('')}</div>
        ${ctx.text ? `<label class="ss-check"><input type="checkbox" id="ss-include"> ${esc(t('share_include'))}</label>` : ''}
        <p class="ss-lbl">${esc(t('share_preview'))}</p>
        <textarea aria-label="${esc(t('share_preview'))}" id="ss-msg" class="ss-msg" rows="10"></textarea>
        <div class="actions mt-12">
          <a class="btn green big" id="ss-wa" target="_blank" rel="noopener">${icon('chat')} ${esc(t('share_whatsapp'))}</a>
          <a class="btn outline" id="ss-sms">${icon('message')} ${esc(t('share_sms'))}</a>
          <button class="btn soft" id="ss-copy">${esc(t('share_copy'))}</button>
        </div>
      </div>`;
    sheet.hidden = false;
    sheet.setAttribute('aria-label', t('share_title'));
    const msgBox = $('#ss-msg', sheet);
    const update = () => {
      const name = $('#ss-name', sheet).value.trim();
      window.AuviraStorage.set('name', name);
      msgBox.value = window.ShareMsg.compose(ctx, { mode: st.mode, name, includeOriginal: st.include, note: st.note }, t);
      $$('.ss-mode', sheet).forEach((b) => b.classList.toggle('on', b.dataset.mode === st.mode));
      syncLinks();
    };
    const syncLinks = () => {
      const text = msgBox.value;
      $('#ss-wa', sheet).href = 'https://wa.me/?text=' + encodeURIComponent(text);
      $('#ss-sms', sheet).href = 'sms:?&body=' + encodeURIComponent(text);
    };
    $('#ss-name', sheet).addEventListener('input', update);
    $$('.ss-mode', sheet).forEach((b) => (b.onclick = () => {
      st.mode = b.dataset.mode;
      update();
    }));
    const inc = $('#ss-include', sheet);
    if (inc) inc.onchange = () => {
      st.include = inc.checked;
      update();
    };
    msgBox.addEventListener('input', syncLinks);
    $('#ss-copy', sheet).onclick = async () => {
      try {
        await navigator.clipboard.writeText(msgBox.value);
        $('#ss-copy', sheet).textContent = '✓ ' + t('share_copied');
      } catch {
        msgBox.select();
      }
    };
    const close = () => {
      st.open = false;
      voiceFlow++;
      S.stopSpeaking();
      sheet.hidden = true;
      cancelPrompt();
      speech.abort();
      release();
    };
    const speech = new AbortController();
    const release = window.AuviraView.dialog(sheet, close);
    $('[data-ss=close]', sheet).onclick = close;
    sheet.onclick = (e) => {
      if (e.target === sheet) close();
    };

    // ----- voice: the whole sheet can be driven by speaking -----
    let voiceFlow = 0;
    const send = (kind) => {
      const url = kind === 'sms' ? $('#ss-sms', sheet).href : $('#ss-wa', sheet).href;
      const popup = window.open('about:blank', '_blank');
      if (popup) {
        popup.opener = null;
        popup.location.href = url;
      } else window.location.href = url;
    };
    /** Understands: name, "I need help" / "warn others" / "just tell", "read it", "send", "SMS", "add the original", or any note to add. */
    const handle = async (said, askingName) => {
      const n = D.normalize(said);
      const has = (list) => list.some((w) => n.includes(D.normalize(w).trim()));
      const m = said.match(/(?:my name is|i am|i'm|this is|मेरा नाम|मैं)\s+([^\s,.।]+(?:\s+[^\s,.।]+)?)/i);
      if (has(['बंद', 'रहने दो', 'cancel', 'close', 'बाद में'])) { close(); return 'stop'; }
      if (has(['व्हाट्सऐप', 'व्हाट्सएप', 'whatsapp', 'भेज', 'send', 'शेयर', 'share'])) {
        await talk(t('ss_sending'));
        if (!st.open) return 'stop';
        send(has(['एसएमएस', 'sms']) && !has(['whatsapp', 'व्हाट्सऐप', 'व्हाट्सएप']) ? 'sms' : 'wa');
        return 'stop';
      }
      if (has(['पढ़', 'सुना', 'read', 'सुनो', 'सुनाओ', 'सुनाइए'])) {
        await talk(msgBox.value.replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, ''));
        return 'again';
      }
      if (has(['असली मैसेज', 'original'])) {
        st.include = !st.include;
        if ($('#ss-include', sheet)) $('#ss-include', sheet).checked = st.include;
        update();
        await talk(t('ss_done'));
        return 'again';
      }
      const modes = [['help', ['मदद', 'help', 'पैसे गए', 'पैसे कट', 'धोखा हो गया']], ['warn', ['सावधान', 'warn', 'दूसरों', 'सबको', 'ग्रुप']], ['inform', ['बस बताना', 'just tell', 'inform', 'ठीक हूँ', 'ठीक हूं', "i'm fine", 'i am fine']]];
      const mode = modes.find(([, words]) => has(words));
      if (!mode && (m || (askingName && said.trim().split(/\s+/).length <= 3))) {
        const name = (m ? m[1] : said).replace(/\s+(है|हूँ|हूं|hai|hoon)$/i, '').trim();
        $('#ss-name', sheet).value = name;
        update();
        await talk(t('ss_name_set', { name }));
        return 'again';
      }
      if (mode) {
        st.mode = mode[0];
        update();
        await talk(t('ss_mode_set', { mode: t('share_mode_' + mode[0]) }));
        return 'again';
      }
      st.note = said.trim();
      update();
      await talk(t('ss_note_set'));
      return 'again';
    };
    const voiceTurn = async (prompt, askingName) => {
      if (!S.supported || !st.open) return;
      const flow = ++voiceFlow;
      const mic = $('#ss-mic', sheet);
      const heard = $('#ss-heard', sheet);
      if (prompt) await talk(prompt);
      if (flow !== voiceFlow || !st.open) return;
      mic.classList.add('on');
      heard.textContent = t('ss_listening');
      const r = await S.listenOnce(L.lang, { signal: speech.signal, timeoutMs: VOICE_TURN_MS, onInterim: (x) => (heard.textContent = '“' + x + '”') });
      mic.classList.remove('on');
      if (flow !== voiceFlow || !st.open) return;
      if (r.error) {
        if (r.error === 'not-allowed' || r.error === 'service-not-allowed') micDenied();
        heard.textContent = t('ss_tap');
        return;
      }
      heard.textContent = '“' + r.text + '”';
      const next = await handle(r.text, askingName);
      if (next === 'again' && st.open && flow === voiceFlow) voiceTurn(t('ss_more'), false);
    };
    $('#ss-mic', sheet).onclick = () => {
      voiceFlow++;
      S.stopSpeaking();
      voiceTurn('', !$('#ss-name', sheet).value.trim());
    };

    update();
    // Voice-first: Peeku asks for the name (or reads out the options) as soon as the sheet opens.
    const cancelPrompt = window.AuviraView.delay(() => {
      if (!st.open) return;
      const hasName = !!$('#ss-name', sheet).value.trim();
      voiceTurn(hasName ? t('ss_ready') : t('ss_ask_name'), !hasName);
    }, OPEN_PROMPT_MS);
  }

  Object.assign(app, { callShareCtx, openShare });
})(window.AuviraApp);
