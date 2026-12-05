/* Auvira - visual helpers: Peeku the mascot, avatars, voice waveform,
 * score gauge, confetti, sparklines and story art. No dependencies. */
(function () {
  'use strict';

  // ---------- Peeku: Auvira's guardian (a minimal owl who "peeks" at scams) ----------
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

  function mountMascots(root = document) {
    root.querySelectorAll('.mascot-slot').forEach((slot) => {
      if (!slot.firstElementChild) slot.innerHTML = MASCOT;
    });
  }

  function setTalking(on) {
    document.querySelectorAll('.peeku').forEach((m) => m.classList.toggle('talking', !!on));
  }

  // ---------- avatars ----------
  const AVATAR_COLORS = [
    ['#ff8a3d', '#ff5e7e'], ['#5b3df5', '#9b7bff'], ['#0ea5a4', '#34d399'],
    ['#f59e0b', '#f97316'], ['#ec4899', '#a855f7'], ['#2563eb', '#06b6d4'],
  ];
  function hash(s) {
    let h = 0;
    for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return h;
  }
  function firstLetter(name) {
    const s = String(name || '?').trim();
    if (window.Intl && Intl.Segmenter) {
      const seg = new Intl.Segmenter('hi', { granularity: 'grapheme' }).segment(s)[Symbol.iterator]().next();
      if (!seg.done) return seg.value.segment.toUpperCase();
    }
    return s.slice(0, 1).toUpperCase();
  }
  function avatar(name) {
    const [a, b] = AVATAR_COLORS[hash(name) % AVATAR_COLORS.length];
    return `<span class="avatar-in" style="background:linear-gradient(135deg,${a},${b})">${escapeHtml(firstLetter(name))}</span>`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ---------- story art ----------
  const STORY_ART = {
    'hi-1': { emoji: '🐄', bg: ['#ffe8cc', '#ffd0a8'], deco: '🌿' },
    'hi-2': { emoji: '⛵', bg: ['#d7ecff', '#b9dcff'], deco: '🌧️' },
    'hi-3': { emoji: '🐦', bg: ['#e6ddff', '#d3c5ff'], deco: '🪺' },
    'en-2': { emoji: '🪁', bg: ['#d8f8e6', '#b8f0d2'], deco: '☁️' },
  };
  function storyArt(id) {
    return STORY_ART[id] || { emoji: '📖', bg: ['#eee', '#ddd'], deco: '✨' };
  }

  // ---------- voice waveform ----------
  function Wave(canvas) {
    const ctx = canvas.getContext('2d');
    let raf = null;
    let analyser = null;
    let stream = null;
    let audioCtx = null;
    let mode = 'idle';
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
      let data = null;
      if (analyser) {
        data = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteFrequencyData(data);
      }
      const gap = 4 * dpr;
      const bw = (w - gap * (bars - 1)) / bars;
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, '#a5a1ff');
      grad.addColorStop(0.5, '#c7c4ff');
      grad.addColorStop(1, '#a5a1ff');
      ctx.fillStyle = mode === 'idle' ? 'rgba(255,255,255,0.18)' : grad;
      for (let i = 0; i < bars; i++) {
        let target;
        if (mode === 'mic' && data) {
          const idx = Math.floor((i / bars) * data.length * 0.55);
          target = data[idx] / 255;
        } else if (mode === 'fake') {
          target = 0.25 + 0.55 * Math.abs(Math.sin(t / 180 + i * 0.55)) * (0.5 + 0.5 * Math.sin(t / 700 + i));
        } else target = 0.06;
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
      raf = requestAnimationFrame(frame);
    }

    return {
      async startMic() {
        mode = 'fake';
        if (!raf) raf = requestAnimationFrame(frame);
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          audioCtx.createMediaStreamSource(stream).connect(analyser);
          mode = 'mic';
        } catch (_) {
          mode = 'fake'; // still show activity if the analyser is unavailable
        }
      },
      startFake() {
        mode = 'fake';
        if (!raf) raf = requestAnimationFrame(frame);
      },
      idle() {
        mode = 'idle';
        if (!raf) raf = requestAnimationFrame(frame);
      },
      stop() {
        mode = 'idle';
        if (stream) stream.getTracks().forEach((tr) => tr.stop());
        if (audioCtx) audioCtx.close().catch(() => {});
        stream = null;
        audioCtx = null;
        analyser = null;
      },
    };
  }

  // ---------- gauge + count-up ----------
  function gauge(fillEl, targetEl, value, target) {
    const C = 2 * Math.PI * 84;
    const max = Math.max(target * 1.5, value, 1);
    fillEl.style.strokeDasharray = `${C} ${C}`;
    fillEl.style.strokeDashoffset = C;
    requestAnimationFrame(() => {
      fillEl.style.strokeDashoffset = C * (1 - value / max);
    });
    const angle = (target / max) * 360;
    targetEl.setAttribute('transform', `rotate(${angle} 100 100)`);
  }

  function countUp(el, to, ms = 900) {
    const start = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - start) / ms);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- confetti ----------
  function confetti(canvas, amount = 140) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    const colors = ['#5b3df5', '#ff5e7e', '#ff8a3d', '#ffc83d', '#2fbf71', '#38bdf8'];
    const parts = Array.from({ length: amount }, () => ({
      x: canvas.width / 2 + (Math.random() - 0.5) * canvas.width * 0.3,
      y: canvas.height * 0.35,
      vx: (Math.random() - 0.5) * 22 * dpr,
      vy: (-Math.random() * 18 - 6) * dpr,
      s: (6 + Math.random() * 6) * dpr,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    const t0 = performance.now();
    const tick = (t) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach((p) => {
        p.vy += 0.55 * dpr;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66);
        ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    requestAnimationFrame(tick);
  }

  // ---------- sparkline ----------
  function sparkline(values, w = 110, h = 34) {
    if (!values || values.length < 2) return '<span class="spark-empty">—</span>';
    const max = Math.max(...values) * 1.1 || 1;
    const min = Math.min(...values) * 0.8;
    const pts = values.map((v, i) => [
      (i / (values.length - 1)) * (w - 8) + 4,
      h - 4 - ((v - min) / (max - min || 1)) * (h - 8),
    ]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const last = pts[pts.length - 1];
    const up = values[values.length - 1] >= values[0];
    const col = up ? '#16a34a' : '#e11d48';
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
      <path d="${d} L${last[0]} ${h} L4 ${h}Z" fill="${col}" opacity=".1"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="${col}"/></svg>`;
  }

  window.AuviraUI = { mountMascots, setTalking, avatar, escapeHtml, storyArt, Wave, gauge, countUp, confetti, sparkline };
})();
