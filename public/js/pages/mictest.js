/* Microphone and recognition diagnostics. */
(function (app) {
  'use strict';
  const LEVEL_TEST_MS = 8000;

  const { L, t, $, esc, icon } = app;

  // ---------- mic test (diagnosis when voice doesn't work) ----------
  function browserName() {
    const ua = navigator.userAgent;
    if (navigator.brave) return 'Brave';
    if (/Edg\//.test(ua)) return 'Edge';
    if (/OPR\//.test(ua)) return 'Opera';
    if (/Firefox\//.test(ua)) return 'Firefox';
    if (/Chrome\//.test(ua)) return 'Chrome';
    if (/Safari\//.test(ua)) return 'Safari';
    return 'Unknown';
  }

  /** Render the microphone diagnostics, level meter and recognition controls in the supplied page container. */
  function pageMic(el) {
    const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const b = browserName();
    const copy = t('mic_copy');
    const ok = (v) => `<span class="st ${v ? 'ok' : 'bad'}">${icon(v ? 'check' : 'x')}</span>`;
    const goodBrowser = ['Chrome', 'Edge'].includes(b);
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('micline')} ${esc(copy.eyebrow)}</span><h1>${esc(copy.heading)}</h1>
        <p class="lead">${esc(copy.lead)}</p></div>
      <div class="card"><h3>1 · ${esc(copy.basics)}</h3>
        <ul class="list mt-12">
          <li>${ok(window.isSecureContext)} ${esc(copy.securePage)}</li>
          <li>${ok(goodBrowser)} ${esc(copy.browser)}: <b>${esc(b)}</b> ${goodBrowser ? '' : '— ' + esc(copy.browserHelp)}</li>
          <li>${ok(!!Rec)} ${esc(copy.recognitionAvailable)} ${b === 'Brave' ? '(' + esc(copy.braveDisabled) + ')' : ''}</li>
          <li id="mt-perm">${esc(copy.permission)}</li>
          <li>${ok(navigator.onLine)} ${esc(copy.internet)}</li>
        </ul>
        <div id="mt-devices" class="muted mt-10 text-15"></div>
      </div>
      <div class="card section"><h3>2 · ${esc(copy.levelTitle)}</h3>
        <p class="muted mt-6">${esc(copy.levelInstructions)}</p>
        <div class="level"><span id="mt-level"></span></div>
        <p id="mt-level-msg" class="muted mt-8" aria-live="polite"></p>
        <div class="actions"><button class="btn primary" id="mt-level-btn">${esc(copy.levelButton)}</button></div>
      </div>
      <div class="card section"><h3>3 · ${esc(copy.recognitionTitle)}</h3>
        <p class="muted mt-6">${esc(copy.recognitionInstructions)}</p>
        <div class="actions mt-10">
          <select aria-label="${esc(copy.language)}" id="mt-lang" class="sms-input mic-language">${L.LANGS.map((l) => `<option value="${esc(l.code)}" ${l.code === L.lang ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select>
          <button class="btn primary" id="mt-rec-btn">${esc(copy.recognitionButton)}</button>
        </div>
        <p id="mt-heard" class="mt-heard" aria-live="polite"></p>
        <pre id="mt-log" class="mt-log"></pre>
        <p id="mt-verdict" class="mt-verdict" aria-live="polite" hidden></p>
      </div>
      <div class="card section"><h3>${esc(copy.troubleshootingTitle)}</h3>
        <ol class="list steps mt-12">
          ${copy.tips.map((tip) => `<li>${esc(tip)}</li>`).join('')}
        </ol>
      </div>`;

    let active = true;
    let recording;
    let levelStop = null;
    window.AuviraView.onLeave(() => {
      active = false;
      levelStop?.();
      recording?.abort();
    });
    // Permission + devices
    (async () => {
      try {
        const p = await navigator.permissions.query({ name: 'microphone' });
        if (!active) return;
        const label = copy.permissionStates[p.state] || copy.permissionStates.unknown;
        $('#mt-perm').innerHTML = `${ok(p.state !== 'denied')} ${esc(copy.permission)}: ${esc(label)}`;
      } catch {
        if (!active) return;
        $('#mt-perm').textContent = `${copy.permission}: ${copy.permissionStates.unknown}`;
      }
      try {
        const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
        if (!active) return;
        $('#mt-devices').innerHTML = devs.length
          ? `${esc(copy.devices)}: ` + devs.map((d) => `<code>${esc(d.label || copy.microphone)}${d.deviceId === 'default' ? ' (' + esc(copy.defaultDevice) + ')' : ''}</code>`).join(' ')
          : copy.noDevices;
      } catch { /* ignore */ }
    })();

    // Level meter (its own stream; stopped before recognition test)
    $('#mt-level-btn').onclick = async () => {
      if (levelStop) return levelStop();
      let stream;
      let ctx;
      try {
        $('#mt-level-btn').disabled = true;
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!active) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        $('#mt-level-btn').disabled = false;
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        const data = new Uint8Array(an.fftSize);
        let peak = 0;
        let raf;
        const track = stream.getAudioTracks()[0];
        $('#mt-level-msg').textContent = `${track ? track.label : ''} — ${copy.speakNow}`;
        const loop = () => {
          an.getByteTimeDomainData(data);
          let sum = 0;
          for (const v of data) sum += ((v - 128) / 128) ** 2;
          const rms = Math.sqrt(sum / data.length);
          peak = Math.max(peak, rms);
          const bar = $('#mt-level');
          if (bar) bar.style.width = Math.min(100, Math.round(rms * 400)) + '%';
          raf = requestAnimationFrame(loop);
        };
        loop();
        $('#mt-level-btn').textContent = copy.stopButton;
        const timer = setTimeout(() => levelStop && levelStop(), LEVEL_TEST_MS);
        levelStop = () => {
          clearTimeout(timer);
          cancelAnimationFrame(raf);
          stream.getTracks().forEach((tr) => tr.stop());
          ctx.close().catch(() => {});
          levelStop = null;
          const btn = $('#mt-level-btn');
          if (!btn) return;
          btn.textContent = copy.levelButton;
          $('#mt-level-msg').textContent = peak > 0.04
            ? copy.levelHeard
            : copy.levelSilent;
        };
      } catch (e) {
        stream?.getTracks().forEach((track) => track.stop());
        ctx?.close().catch(() => {});
        if (!active) return;
        $('#mt-level-btn').disabled = false;
        $('#mt-level-msg').textContent = e.name === 'NotAllowedError' ? copy.levelPermissionError
          : e.name === 'NotFoundError' ? copy.levelDeviceError
            : e.name === 'NotReadableError' ? copy.levelInUseError
              : `${copy.levelError}: ${e.message}`;
      }
    };

    // Raw recognition test with every event logged
    $('#mt-rec-btn').onclick = () => {
      if (levelStop) levelStop();
      const log = $('#mt-log');
      const verdict = $('#mt-verdict');
      log.textContent = '';
      verdict.hidden = true;
      $('#mt-heard').textContent = '';
      if (!Rec) {
        verdict.hidden = false;
        verdict.textContent = copy.noRecognition;
        return;
      }
      const seen = new Set();
      const t0 = Date.now();
      const add = (m) => (log.textContent += `${((Date.now() - t0) / 1000).toFixed(1)}s  ${m}\n`);
      const r = recording = new Rec();
      r.lang = { hi: 'hi-IN', en: 'en-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN' }[$('#mt-lang').value];
      r.interimResults = true;
      r.continuous = false;
      ['start', 'audiostart', 'soundstart', 'speechstart', 'speechend', 'soundend', 'audioend'].forEach((ev) => (r['on' + ev] = () => { seen.add(ev); add(ev); }));
      let heard = '';
      let error = null;
      r.onresult = (e) => {
        if (!active) return;
        seen.add('result');
        heard = Array.from(e.results).map((x) => x[0].transcript).join(' ');
        $('#mt-heard').textContent = '“' + heard + '”';
      };
      r.onerror = (e) => {
        error = e.error;
        add('error: ' + e.error);
      };
      r.onend = () => {
        if (!active) return;
        recording = null;
        add('end');
        $('#mt-rec-btn').disabled = false;
        verdict.hidden = false;
        let msg;
        if (heard) msg = copy.recognitionWorks;
        else if (error === 'not-allowed' || error === 'service-not-allowed') msg = copy.recognitionPermissionError;
        else if (error === 'network') msg = copy.recognitionNetworkError;
        else if (error === 'audio-capture') msg = copy.recognitionDeviceError;
        else if (error === 'language-not-supported') msg = copy.recognitionLanguageError;
        else if (!seen.has('audiostart')) msg = copy.recognitionStartError;
        else if (!seen.has('soundstart')) msg = copy.recognitionSilence;
        else msg = copy.recognitionUnclear;
        verdict.textContent = msg;
      };
      $('#mt-rec-btn').disabled = true;
      add(copy.starting);
      try {
        r.start();
      } catch (e) {
        add('start failed: ' + e.message);
        $('#mt-rec-btn').disabled = false;
      }
    };
  }

  Object.assign(app, { pageMic });
})(window.AuviraApp);
