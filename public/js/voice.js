/* Listening overlay, examples and spoken navigation. */
(function (app) {
  'use strict';
  const ERROR_DISPLAY_MS = 3500;
  const QUIET_HINT_MS = 5000;
  const EXAMPLE_WORD_MS = 85;
  const EXAMPLE_PAUSE_MS = 450;

  const { VR, C, S, U, L, t, $, esc, icon, state, catName, api, talk, toast, banner, go, setLang, unsupported } = app;

  const LISTEN_WINDOW = {
    story: { silence: 3200, giveUp: 14_000 },
    any: { silence: 1800, giveUp: 9000 },
  };
  let ovWave = null;
  // ---------- voice: listening overlay ----------
  /** Resolve with a transcript, an empty string for silence, or null on cancellation. */
  function listen({ mode = 'any' } = {}) {
    if (!window.isSecureContext) {
      banner('err_insecure');
      return Promise.resolve(null);
    }
    if (!S.supported) {
      unsupported();
      return Promise.resolve(null);
    }
    S.stopSpeaking();
    const { silence, giveUp } = mode === 'story' ? LISTEN_WINDOW.story : LISTEN_WINDOW.any;
    return new Promise((resolve) => {
      const ov = $('#overlay');
      ov.hidden = false;
      $('#ov-label').textContent = mode === 'story' ? t('ov_story') : t('ov_listening');
      $('#ov-text').textContent = t('ov_speak');
      $('#ov-hint').textContent = t('ov_hint');
      // Animated waveform without opening a second microphone stream: two
      // simultaneous captures (getUserMedia + speech recognition) fail on some
      // Windows/Android devices and stop recognition from hearing anything.
      ovWave ??= U.Wave($('#ov-wave'));
      ovWave.startFake();
      let text = '';
      let lastHeard = null;
      const start = Date.now();
      let done = false;
      let tick = null;
      let reader = null;
      const finish = (val) => {
        if (done) return;
        done = true;
        clearInterval(tick);
        if (reader) reader.stop();
        ovWave.stop();
        ov.hidden = true;
        release();
        resolve(val);
      };
      const release = window.AuviraView.dialog(ov, () => finish(null));
      $('#ov-done').onclick = () => finish(text.trim() || '');
      $('#ov-cancel').onclick = () => finish(null);
      reader = S.createReader(L.lang, {
        onUpdate: ({ finalText, interimText }) => {
          text = (finalText + ' ' + (interimText || '')).trim();
          if (!text) return;
          lastHeard = Date.now();
          $('#ov-text').textContent = text;
        },
        onError: (err) => {
          // Say what went wrong on the listening screen itself, then close.
          const key = err === 'not-allowed' || err === 'service-not-allowed' ? 'err_mic' : err === 'audio-capture' ? 'err_nomic' : err === 'network' ? 'err_network' : 'err_voice';
          clearInterval(tick);
          ovWave.stop();
          $('#ov-text').innerHTML = icon('triangle');
          $('#ov-hint').textContent = t(key);
          banner(key);
          window.AuviraView.delay(() => finish(null), ERROR_DISPLAY_MS);
        },
      });
      try {
        reader.start();
      } catch (e) {
        banner('err_voice');
        finish(null);
        return;
      }
      tick = setInterval(() => {
        const now = Date.now();
        if (lastHeard && now - lastHeard > silence) finish(text.trim());
        else if (!lastHeard && now - start > giveUp) finish('');
        else if (!lastHeard && now - start > QUIET_HINT_MS && !$('#ov-mictest')) {
          $('#ov-hint').innerHTML = `${esc(t('ov_hint_quiet'))} · <a href="#/mic" id="ov-mictest" class="mic-test-link">Mic test →</a>`;
          $('#ov-mictest').onclick = () => finish(null);
        }
      }, 200);
    });
  }

  /** Plays a sentence through the listening overlay as if spoken (examples / no-mic demo). */
  function simulate(text, then) {
    const ov = $('#overlay');
    ov.hidden = false;
    $('#ov-label').textContent = t('ov_listening');
    $('#ov-hint').textContent = t('ov_example');
    ovWave ??= U.Wave($('#ov-wave'));
    ovWave.startFake();
    const words = text.split(' ');
    let i = 0;
    ++state.flow;
    let cancelFinish;
    const close = () => {
      clearInterval(timer);
      cancelFinish?.();
      ov.hidden = true;
      ovWave.stop();
      release();
    };
    const complete = () => {
      close();
      then(text);
    };
    const release = window.AuviraView.dialog(ov, close);
    const timer = setInterval(() => {
      $('#ov-text').textContent = words.slice(0, ++i).join(' ');
      if (i >= words.length) {
        clearInterval(timer);
        cancelFinish = window.AuviraView.delay(complete, EXAMPLE_PAUSE_MS);
      }
    }, EXAMPLE_WORD_MS);
    $('#ov-cancel').onclick = close;
    $('#ov-done').onclick = complete;
  }

  /** Listen for one request and dispatch it through the voice router. */
  async function askAnything() {
    const text = await listen({ mode: 'any' });
    if (text === null) return;
    if (!text) return toast(t('say_nothing'));
    handleUtterance(text);
  }

  // ---------- the assistant brain ----------
  /** Interpret a completed spoken or typed request and open its destination. */
  function handleUtterance(text) {
    const r = VR.route(text);
    switch (r.intent) {
      case 'check':
        return app.doCheck(text);
      case 'check_start':
        return go('/check', () => talk(t('say_check_start')));
      case 'sos':
        return go('/help', () => talk(t('say_sos')));
      case 'shield':
        return go('/shield', () => app.startShield());
      case 'about':
        return go('/about');
      case 'sms':
        return go('/sms', () => talk(t('say_sms_open')));
      case 'helpline':
        return go('/help', () => talk(t('say_helpline')));
      case 'language':
        return setLang(r.lang);
      case 'learn': {
        const cl = L.contentLang();
        const lib = C.library(r.topic, cl);
        return go('/learn/' + r.topic, () => talk(`${lib.summary} ${lib.truth}`, cl === 'en' ? 'en' : 'hi'));
      }
      case 'library':
        return go('/learn', () => talk(t('say_library')));
      case 'practice':
        return go('/practice');
      case 'alerts':
        return go('/alerts', async () => {
          try {
            const tr = await api('/trends');
            talk(t('say_alerts', { name: catName(tr.byCategory[0].id) }));
          } catch { /* ignore */ }
        });
      case 'history':
        return go('/history', () => talk(t('say_history')));
      case 'home':
        return go('/');
      case 'family':
        // "Tell my family" opens the message composer for the last check (or a help message).
        return app.openShare(app.callShareCtx(), state.result ? undefined : 'help');
      case 'capability':
        return toast(t('say_capability'));
      default:
        return toast(t('say_unknown'));
    }
  }

  Object.assign(app, { simulate, askAnything, handleUtterance, listen });
})(window.AuviraApp);
