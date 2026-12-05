/* Mascot, text escaping and the listening waveform. */
(function () {
  'use strict';

  // ---------- Peeku: Divya Raksha's guardian (a minimal owl who "peeks" at scams) ----------
  const MASCOT = `
<svg class="peeku" viewBox="0 0 120 124" role="img" aria-label="Peeku">
  <ellipse cx="60" cy="117" rx="30" ry="4" fill="#0E1330" opacity=".08"/>
  <g class="p-body">
    <path d="M27 34 31 9l17 16zM93 34 89 9 72 25z" fill="#4F46E5"/>
    <rect x="18" y="18" width="84" height="94" rx="42" fill="#4F46E5"/>
    <path d="M30 86c8 14 52 14 60 0" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="4" stroke-linecap="round"/>
    <path d="M36 98c7 8 41 8 48 0" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="60" cy="56" rx="33" ry="26" fill="#EEF0FF"/>
    <g class="p-eyes">
      <circle cx="46" cy="55" r="10.5" fill="#0E1330"/>
      <circle cx="74" cy="55" r="10.5" fill="#0E1330"/>
      <circle cx="49.5" cy="51.5" r="3.2" fill="#fff"/>
      <circle cx="77.5" cy="51.5" r="3.2" fill="#fff"/>
    </g>
    <path class="p-beak" d="M55 69h10l-5 7z" fill="#E5484D" stroke="#E5484D" stroke-width="2" stroke-linejoin="round"/>
  </g>
</svg>`;

  /** Populate empty mascot containers under the given DOM root. */
  function mountMascots(root = document) {
    root.querySelectorAll('.mascot-slot').forEach((slot) => {
      if (!slot.firstElementChild) slot.innerHTML = MASCOT;
    });
  }

  /** Synchronize mascot speech animation with the active utterance. */
  function setTalking(on) {
    document.querySelectorAll('.peeku').forEach((m) => m.classList.toggle('talking', !!on));
  }

  /** Encode text for insertion into HTML text or quoted attribute values. */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------- voice waveform ----------
  /** Create a listening waveform controller bound to a canvas. */
  function Wave(canvas) {
    const ctx = canvas.getContext('2d');
    let raf = null;
    const bars = 48;
    const levels = new Array(bars).fill(0);

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 600;
      const h = canvas.clientHeight || 56;
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      return { w: canvas.width, h: canvas.height, dpr };
    }

    function frame(t) {
      const { w, h, dpr } = resize();
      ctx.clearRect(0, 0, w, h);
      const gap = 4 * dpr;
      const bw = (w - gap * (bars - 1)) / bars;
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#a5a1ff');
      grad.addColorStop(0.5, '#c7c4ff');
      grad.addColorStop(1, '#a5a1ff');
      ctx.fillStyle = grad;
      for (let i = 0; i < bars; i++) {
        const target = 0.25 + 0.55 * Math.abs(Math.sin(t / 180 + i * 0.55)) * (0.5 + 0.5 * Math.sin(t / 700 + i));
        levels[i] += (target - levels[i]) * 0.25;
        const bh = Math.max(4 * dpr, levels[i] * h);
        const x = i * (bw + gap);
        const y = (h - bh) / 2;
        const r = Math.min(bw / 2, bh / 2);
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, r);
        else ctx.rect(x, y, bw, bh);
        ctx.fill();
      }
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(frame);
    }

    return {
      /** Animate the listening indicator without opening a second microphone. */
      startFake() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) frame(0);
        else if (raf === null) raf = requestAnimationFrame(frame);
      },
      /** Release the canvas animation when listening ends. */
      stop() {
        cancelAnimationFrame(raf);
        raf = null;
      },
    };
  }

  window.AuviraUI = { mountMascots, setTalking, escapeHtml, Wave };
})();
