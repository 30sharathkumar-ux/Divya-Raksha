/*
 * Divya Raksha - thin wrapper around the browser Web Speech API.
 * Speech-to-text: SpeechRecognition (Chrome / Edge / Android Chrome).
 * Text-to-speech: speechSynthesis.
 * No API keys needed.
 */
(function () {
  'use strict';
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const LANG = { hi: 'hi-IN', en: 'en-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN' };

  let voices = [];
  function loadVoices() {
    voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
  }
  if (window.speechSynthesis) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function pickVoice(lang) {
    const code = LANG[lang] || lang;
    const base = code.slice(0, 2);
    return (
      voices.find((v) => v.lang === code && /female|swara|kalpana|heera|google/i.test(v.name)) ||
      voices.find((v) => v.lang === code) ||
      voices.find((v) => v.lang && v.lang.startsWith(base)) ||
      null
    );
  }

  let finishSpeaking;
  /** Speak text; resolves when finished (or after a safety timeout). */
  function speak(text, lang = 'hi', { rate = 0.92 } = {}) {
    return new Promise((resolve) => {
      if (!window.speechSynthesis) return resolve();
      stopSpeaking();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANG[lang] || lang;
      const v = pickVoice(lang);
      if (v) u.voice = v;
      u.rate = rate;
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          finishSpeaking = undefined;
          clearTimeout(timer);
          resolve();
        }
      };
      finishSpeaking = finish;
      u.onend = finish;
      u.onerror = finish;
      // Some browsers never fire onend: fall back to an estimate.
      const timer = setTimeout(finish, 1500 + text.length * 90);
      window.speechSynthesis.speak(u);
    });
  }

  /** Cancel the current spoken reply and settle its completion promise. */
  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    finishSpeaking?.();
  }

  /**
   * Listen for one short utterance (a name, a word, a question).
   * Resolves {text, confidence} or {error}.
   */
  function listenOnce(lang = 'hi', { timeoutMs = 7000, onInterim, signal } = {}) {
    return new Promise((resolve) => {
      if (!Rec) return resolve({ error: 'unsupported' });
      const r = new Rec();
      r.lang = LANG[lang] || lang;
      r.interimResults = true;
      r.continuous = false;
      r.maxAlternatives = 3;
      let best = { text: '', confidence: 0 };
      let settled = false;
      const settle = (v) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        remove();
        signal?.removeEventListener('abort', cancel);
        try { r.abort(); } catch (_) { /* ignore */ }
        resolve(v);
      };
      const timer = setTimeout(() => settle(best.text ? best : { error: 'no-speech' }), timeoutMs);
      const cancel = () => settle({ error: 'aborted' });
      const remove = window.AuviraView.onLeave(cancel);
      if (signal?.aborted) return cancel();
      signal?.addEventListener('abort', cancel, { once: true });
      r.onresult = (e) => {
        if (settled) return;
        const res = e.results[e.results.length - 1];
        const alt = res[0];
        best = { text: alt.transcript.trim(), confidence: alt.confidence || 0, alternatives: Array.from(res).map((a) => a.transcript.trim()) };
        if (onInterim) onInterim(best.text);
        if (res.isFinal) settle(best);
      };
      r.onerror = (e) => settle({ error: e.error || 'error' });
      r.onend = () => settle(best.text ? best : { error: 'no-speech' });
      try {
        r.start();
      } catch (e) {
        settle({ error: 'start-failed' });
      }
    });
  }

  /**
   * Continuous listening for reading a passage. Chrome stops recognition after
   * silences or ~60s, so we restart transparently until stop() is called.
   * onUpdate({finalText, interimText, confidence}) fires on every result.
   */
  function createReader(lang, { onUpdate, onError }) {
    if (!Rec) return null;
    let active = false;
    let finals = [];
    let rec = null;
    let lastConfidence = 1;

    function startSession() {
      rec = new Rec();
      rec.lang = LANG[lang] || lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        if (!active) return;
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) {
            finals.push(res[0].transcript.trim());
            if (typeof res[0].confidence === 'number' && res[0].confidence > 0) lastConfidence = res[0].confidence;
          } else interim += ' ' + res[0].transcript;
        }
        onUpdate({ finalText: finals.join(' '), interimText: interim.trim(), confidence: lastConfidence });
      };
      rec.onerror = (e) => {
        if (!active || e.error === 'no-speech' || e.error === 'aborted') return; // restart in onend
        active = false;
        if (onError) onError(e.error);
      };
      rec.onend = () => {
        if (active) {
          try { startSession(); } catch (_) { /* ignore */ }
        }
      };
      rec.start();
    }

    return {
      /** Begin a continuous recognition session with an empty transcript. */
      start() {
        finals = [];
        active = true;
        startSession();
      },
      /** Stop recognition and prevent automatic session restarts. */
      stop() {
        active = false;
        try { rec && rec.stop(); } catch (_) { /* ignore */ }
      },
      /** Return the finalised transcript accumulated in this session. */
      get text() {
        return finals.join(' ');
      },
    };
  }

  window.AuviraSpeech = {
    supported: !!Rec,
    ttsSupported: !!window.speechSynthesis,
    speak,
    stopSpeaking,
    listenOnce,
    createReader,
  };
})();
