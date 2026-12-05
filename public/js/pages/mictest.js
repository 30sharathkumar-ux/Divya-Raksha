/* Microphone and recognition diagnostics. */
(function (app) {
  'use strict';
  const LEVEL_TEST_MS = 8000;

  const { L, $, esc, icon } = app;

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
    const ok = (v) => `<span class="st ${v ? 'ok' : 'bad'}">${icon(v ? 'check' : 'x')}</span>`;
    const goodBrowser = ['Chrome', 'Edge'].includes(b);
    el.innerHTML = `
      <div class="page-head"><span class="eyebrow">${icon('micline')} Mic test · माइक टेस्ट</span><h1>आवाज़ क्यों नहीं सुनाई दे रही?</h1>
        <p class="lead">3 छोटे टेस्ट — इनसे पता चलेगा कि गड़बड़ी कहाँ है। · Three quick tests to find what’s wrong.</p></div>
      <div class="card"><h3>1 · बुनियादी जाँच · Basics</h3>
        <ul class="list mt-12">
          <li>${ok(window.isSecureContext)} सुरक्षित पेज (localhost / https) · Secure page</li>
          <li>${ok(goodBrowser)} ब्राउज़र: <b>${esc(b)}</b> ${goodBrowser ? '' : '— Chrome या Edge इस्तेमाल कीजिए · use Chrome or Edge'}</li>
          <li>${ok(!!Rec)} आवाज़ पहचान उपलब्ध · Speech recognition available ${b === 'Brave' ? '(Brave में बंद रहती है · disabled in Brave)' : ''}</li>
          <li id="mt-perm">माइक अनुमति · Mic permission</li>
          <li>${ok(navigator.onLine)} इंटरनेट · Internet</li>
        </ul>
        <div id="mt-devices" class="muted mt-10 text-15"></div>
      </div>
      <div class="card section"><h3>2 · माइक लेवल · Mic level</h3>
        <p class="muted mt-6">बटन दबाइए और कुछ बोलिए — बार हिलनी चाहिए। · Press and speak — the bar should move.</p>
        <div class="level"><span id="mt-level"></span></div>
        <p id="mt-level-msg" class="muted mt-8"></p>
        <div class="actions"><button class="btn primary" id="mt-level-btn">माइक लेवल जाँचें · Test level</button></div>
      </div>
      <div class="card section"><h3>3 · आवाज़ पहचान · Speech recognition</h3>
        <p class="muted mt-6">बटन दबाकर बोलिए: “नमस्ते, मेरा नाम …” · Press and say a sentence.</p>
        <div class="actions mt-10">
          <select aria-label="Language" id="mt-lang" class="sms-input mic-language">${L.LANGS.map((l) => `<option value="${esc(l.code)}" ${l.code === L.lang ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select>
          <button class="btn primary" id="mt-rec-btn">पहचान टेस्ट · Test recognition</button>
        </div>
        <p id="mt-heard" class="mt-heard"></p>
        <pre id="mt-log" class="mt-log"></pre>
        <p id="mt-verdict" class="mt-verdict" hidden></p>
      </div>
      <div class="card section"><h3>अगर बार नहीं हिलती · If the bar doesn’t move</h3>
        <ol class="list steps mt-12">
          <li>Chrome में <code>chrome://settings/content/microphone</code> खोलिए और ऊपर सही माइक चुनिए। · Pick the right mic at the top.</li>
          <li>Windows: Settings → Privacy &amp; security → Microphone → “Let desktop apps access” चालू कीजिए। · Turn on mic access for desktop apps.</li>
          <li>लैपटॉप का माइक म्यूट (Fn key / mute light) तो नहीं? हेडसेट लगा हो तो उसका माइक चुनिए। · Check hardware mute; pick your headset mic.</li>
          <li>Zoom/Meet/Teams जैसे ऐप बंद कीजिए जो माइक पकड़े हों, फिर पेज रीलोड कीजिए। · Close apps holding the mic, then reload.</li>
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
        const label = { granted: 'दी गई · granted', denied: 'मना है · denied — Lock icon → Microphone → Allow', prompt: 'पूछा जाएगा · will ask' }[p.state] || p.state;
        $('#mt-perm').innerHTML = `${ok(p.state !== 'denied')} माइक अनुमति · Mic permission: ${esc(label)}`;
      } catch {
        if (!active) return;
        $('#mt-perm').textContent = 'माइक अनुमति · Mic permission: unknown';
      }
      try {
        const devs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
        if (!active) return;
        $('#mt-devices').innerHTML = devs.length
          ? 'माइक डिवाइस · Mic devices: ' + devs.map((d) => `<code>${esc(d.label || 'Microphone')}${d.deviceId === 'default' ? ' (default)' : ''}</code>`).join(' ')
          : 'कोई माइक डिवाइस नहीं मिला · No microphone device found';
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
        $('#mt-level-msg').textContent = `${track ? track.label : ''} — अब बोलिए · speak now`;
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
        $('#mt-level-btn').textContent = 'रोकें · Stop';
        const timer = setTimeout(() => levelStop && levelStop(), LEVEL_TEST_MS);
        levelStop = () => {
          clearTimeout(timer);
          cancelAnimationFrame(raf);
          stream.getTracks().forEach((tr) => tr.stop());
          ctx.close().catch(() => {});
          levelStop = null;
          const btn = $('#mt-level-btn');
          if (!btn) return;
          btn.textContent = 'माइक लेवल जाँचें · Test level';
          $('#mt-level-msg').textContent = peak > 0.04
            ? 'माइक आवाज़ पकड़ रहा है · Your mic hears you. अब टेस्ट 3 कीजिए · Now try test 3.'
            : 'माइक से कोई आवाज़ नहीं आई — नीचे दिए कदम देखिए (गलत माइक चुना हो सकता है) · No sound from the mic — see the steps below.';
        };
      } catch (e) {
        stream?.getTracks().forEach((track) => track.stop());
        ctx?.close().catch(() => {});
        if (!active) return;
        $('#mt-level-btn').disabled = false;
        $('#mt-level-msg').textContent = '' + (e.name === 'NotAllowedError' ? 'माइक की अनुमति नहीं · Permission denied' : e.name === 'NotFoundError' ? 'कोई माइक नहीं मिला · No microphone found' : e.name === 'NotReadableError' ? 'माइक कोई और ऐप इस्तेमाल कर रहा है · Another app is using the mic' : e.name + ': ' + e.message);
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
        verdict.textContent = 'इस ब्राउज़र में आवाज़ पहचान नहीं है — Chrome या Edge खोलिए। · This browser has no speech recognition — use Chrome or Edge.';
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
        if (heard) msg = 'आवाज़ पहचान ठीक चल रही है! होम पेज पर ओर्ब दबाकर बोलिए। · Speech recognition works! Go back and use the orb.';
        else if (error === 'not-allowed' || error === 'service-not-allowed') msg = 'माइक/आवाज़ पहचान की अनुमति नहीं — Lock icon → Microphone → Allow, फिर रीलोड। · Permission blocked.';
        else if (error === 'network') msg = 'नेटवर्क गड़बड़ — Chrome की आवाज़ पहचान Google सर्वर से चलती है। इंटरनेट/VPN/फ़ायरवॉल जाँचिए। Brave में यह बंद रहती है। · Network error reaching Google speech service — check internet, VPN or firewall.';
        else if (error === 'audio-capture') msg = 'माइक नहीं मिला या कोई और ऐप इस्तेमाल कर रहा है। · No mic, or another app is using it.';
        else if (error === 'language-not-supported') msg = 'यह भाषा इस ब्राउज़र में नहीं चलती — हिंदी या English चुनिए। · Language not supported here.';
        else if (!seen.has('audiostart')) msg = 'ब्राउज़र माइक शुरू नहीं कर पाया — पेज रीलोड कीजिए, दूसरे ऐप बंद कीजिए। · The browser never started the mic — reload and close other apps.';
        else if (!seen.has('soundstart')) msg = 'माइक चालू हुआ पर कोई आवाज़ नहीं पहुँची — शायद गलत माइक चुना है या म्यूट है। नीचे के कदम देखिए। · Mic started but heard silence — wrong device or muted.';
        else msg = 'आवाज़ आई पर शब्द नहीं पहचाने गए — थोड़ा पास से, साफ़ बोलिए, या भाषा बदलकर देखिए। · Sound arrived but no words were recognised — speak closer or try another language.';
        verdict.textContent = msg;
      };
      $('#mt-rec-btn').disabled = true;
      add('starting… बोलिए · speak');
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
