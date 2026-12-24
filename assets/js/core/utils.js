/* =============================================================================
   Nature Tours and Travels Paro: shared helpers
   Loaded on every page, after the data files and before everything else.
   Each script adds what it shares to window.NT, and each part of a page
   registers an init function with NT.register(); they all run, in the order
   the scripts are listed, once the page has loaded.
   ========================================================================== */
window.NT = window.NT || {};

(function (NT) {
  'use strict';

  const AC = window.AC || {};
  const SITE = AC.SITE || {};
  const doc = document;
  const root = doc.documentElement;
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  const $ = (s, c = doc) => c.querySelector(s);
  const $$ = (s, c = doc) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutCubic = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const fmt = n => Number(n).toLocaleString('en-US');
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  const byId = Object.fromEntries((AC.JOURNEYS || []).map(j => [j.id, j])); // data/trips.js loads first
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const waLink = text => `https://wa.me/${SITE.whatsapp}${text ? '?text=' + encodeURIComponent(text) : ''}`;
  const scrollToEl = (el, instant) => { el = typeof el === 'string' ? $(el) : el; if (el) el.scrollIntoView({ behavior: REDUCE || instant ? 'auto' : 'smooth', block: 'start' }); };

  /* Photos are local files: assets/photos/<key>-800.webp and <key>-1600.webp.
     Images sit in fixed-ratio boxes with object-fit: cover, so no crops are needed. */
  const photoSrc = (key, w) => `assets/photos/${key}-${w}.webp`;
  const photoURL = (key, w) => (AC.PHOTOS && AC.PHOTOS[key] ? photoSrc(key, w > 800 ? 1600 : 800) : '');
  /* o = { sizes, alt, cls, eager } */
  function imgHTML(key, o) {
    if (!AC.PHOTOS || !AC.PHOTOS[key]) return '';
    return `<img${o.cls ? ` class="${o.cls}"` : ''} src="${photoSrc(key, 800)}" srcset="${photoSrc(key, 800)} 800w, ${photoSrc(key, 1600)} 1600w" sizes="${o.sizes || '100vw'}" alt="${esc(o.alt || '')}"${o.eager ? '' : ' loading="lazy" decoding="async"'}>`;
  }

  function levelHTML(j) {
    let bars = '';
    for (let i = 1; i <= 5; i++) bars += `<i${i <= j.level ? ' class="on"' : ''}></i>`;
    return `<span class="lvl" role="img" aria-label="Level ${j.level} of 5">${bars}</span>${esc(j.levelLabel)}`;
  }

  function monthsHTML(months, mini) {
    const L = 'JFMAMJJASOND';
    const names = v => months.map((m, i) => (m === v ? AC.MONTHS[i].name.slice(0, 3) : null)).filter(Boolean).join(', ');
    const label = `Best months: ${names(2) || 'none'}. Good: ${names(1) || 'none'}.`;
    const cells = months.map((v, i) => `<span class="s${v}" title="${AC.MONTHS[i].name}: ${['not ideal', 'good', 'best'][v]}">${L[i]}</span>`).join('');
    return `<div class="mstrip${mini ? ' mstrip--mini' : ''}" role="img" aria-label="${label}">${cells}</div>` +
      (mini ? '' : '<p class="mstrip-key" aria-hidden="true"><span><i class="k2"></i>Best</span><span><i class="k1"></i>Good</span><span><i></i>Not ideal</span></p>');
  }

  /* A smooth SVG path through [x, y] points that never overshoots between
     them (monotone cubic), so a pass is never drawn higher than it is.
     Used by the altitude profiles on the home and Places pages. */
  function monotonePath(pts) {
    const n = pts.length;
    const dx = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) {
      dx[i] = pts[i + 1][0] - pts[i][0];
      m[i] = (pts[i + 1][1] - pts[i][1]) / dx[i];
    }
    t[0] = m[0];
    t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / m[i], b = t[i + 1] / m[i], s = a * a + b * b;
      if (s > 9) { const k = 3 / Math.sqrt(s); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    const r = v => Math.round(v * 100) / 100;
    let d = `M${r(pts[0][0])},${r(pts[0][1])}`;
    for (let i = 0; i < n - 1; i++) {
      const h = dx[i] / 3;
      d += ` C${r(pts[i][0] + h)},${r(pts[i][1] + t[i] * h)} ${r(pts[i + 1][0] - h)},${r(pts[i + 1][1] - t[i + 1] * h)} ${r(pts[i + 1][0])},${r(pts[i + 1][1])}`;
    }
    return d;
  }

  /* This month in Bhutan (0 = January), whatever the visitor's time zone:
     Bhutan is UTC+6, so for a few hours each month it is already next month
     there. Older browsers without time zones get the visitor's own month. */
  function paroMonth() {
    try {
      const n = Number(new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'Asia/Thimphu' }).format(new Date()));
      if (n >= 1 && n <= 12) return n - 1;
    } catch (e) { /* no time zone support */ }
    return new Date().getMonth();
  }

  /* Runs fn once, the first time el is at least `share` visible.
     Without IntersectionObserver it runs straight away. */
  function whenVisible(el, fn, share = .25) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      io.disconnect();
      fn();
    }, { threshold: share });
    io.observe(el);
  }

  /* ---------------------------------------------------------------------------
     Scroll scheduler: one rAF-throttled loop. Scenes only update while near
     the viewport; layout is measured on resize, never during scroll.
     ------------------------------------------------------------------------ */
  const vp = { w: innerWidth, h: innerHeight }; // viewport size, measured on resize
  const scenes = [];
  const live = new Set();
  const always = [];
  let ticking = false;

  const sceneIO = 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
        entries.forEach(e => {
          const s = e.target.__scene;
          if (!s) return;
          if (e.isIntersecting) live.add(s); else live.delete(s);
        });
        tick();
      }, { rootMargin: '25% 0px' })
    : null;

  function addScene(el, scene) {
    el.__scene = scene;
    scenes.push(scene);
    if (scene.measure) scene.measure();
    if (sceneIO) sceneIO.observe(el); else live.add(scene);
  }
  function frame() {
    ticking = false;
    const y = scrollY;
    always.forEach(fn => fn(y));
    live.forEach(s => s.update(y));
  }
  function tick() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  function measureAll() {
    vp.h = innerHeight;
    vp.w = innerWidth;
    scenes.forEach(s => s.measure && s.measure());
    tick();
  }

  /* Runs fn once, when el comes within `margin` of the viewport: for work that
     should be ready by the time the visitor gets there (the 3D maps). */
  function whenNear(el, fn, margin = '600px') {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const nearIO = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      nearIO.disconnect();
      fn();
    }, { rootMargin: `${margin} 0px` });
    nearIO.observe(el);
  }

  /* ---------------------------------------------------------------------------
     Scripts loaded on demand. The 3D parts (three.js, about 140 KB compressed,
     and the elevation data) load only on pages that have one, and only when it
     is about to come into view. They are classic scripts, so this also works
     when the site is opened straight from disk.
     ------------------------------------------------------------------------ */
  const scriptCache = {};
  function loadScript(src) {
    if (!scriptCache[src]) {
      scriptCache[src] = new Promise((resolve, reject) => {
        const s = doc.createElement('script');
        s.src = src;
        s.async = false; // run in the order asked for, as soon as each has arrived
        s.onload = resolve;
        s.onerror = () => { delete scriptCache[src]; reject(new Error(`Could not load ${src}`)); };
        doc.head.appendChild(s);
      });
    }
    return scriptCache[src];
  }
  const loadScripts = list => Promise.all(list.map(loadScript));
  const JS3D = {
    three: 'assets/js/vendor/three.min.js',
    terrain: ['assets/js/data/dem.js', 'assets/js/data/geo.js', 'assets/js/three/terrain.js'],
    flags: ['assets/js/three/flags.js'],
    mist: ['assets/js/three/mist.js']
  };
  /* load3D('terrain', 'flags') loads three.js and the parts named */
  const load3D = (...parts) => loadScripts([JS3D.three].concat(...parts.map(p => JS3D[p])));

  /* Can this browser draw the 3D parts? WebGL 2, and DecompressionStream for the
     elevation data. Visitors who ask to save data get the flat versions. */
  let can3DResult = null;
  function can3D() {
    if (can3DResult !== null) return can3DResult;
    can3DResult = false;
    try {
      const conn = navigator.connection;
      if (conn && conn.saveData) return false;
      if (!('DecompressionStream' in window)) return false;
      const c = doc.createElement('canvas');
      const gl = c.getContext('webgl2');
      if (!gl) return false;
      const lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      can3DResult = true;
    } catch (e) { /* no WebGL */ }
    return can3DResult;
  }

  /* ---------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */
  let toastTimer = 0;
  function toast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-shown'), 2800);
  }

  // While a pop-up is open, the page behind it can't be reached by keyboard or screen reader
  function setInert(on) {
    ['main', '#nav', '.footer'].forEach(s => { const el = $(s); if (el) el.inert = on; });
  }

  /* ---------------------------------------------------------------------------
     Start-up: each part is isolated, so one failure can't blank the page
     ------------------------------------------------------------------------ */
  const inits = [];
  const register = (name, fn) => { inits.push([name, fn]); };

  function boot() {
    inits.forEach(([name, fn]) => {
      try { fn(); } catch (err) { console.error('[Nature Tours]', name, err); }
    });
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', debounce(measureAll, 120));
    addEventListener('load', measureAll);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measureAll);
    if ('ResizeObserver' in window) {
      let raf = 0;
      new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measureAll); }).observe(doc.body);
    }
    tick();
  }
  // The scripts are deferred, so they have all run by the time this fires.
  doc.addEventListener('DOMContentLoaded', boot);

  Object.assign(NT, {
    AC, SITE, doc, root, REDUCE, $, $$, clamp, lerp, easeInOutCubic, fmt, esc, plural, debounce, waLink,
    scrollToEl, photoSrc, photoURL, imgHTML, levelHTML, monthsHTML, monotonePath, whenVisible, whenNear, paroMonth, byId, vp,
    loadScript, loadScripts, load3D, can3D,
    addScene, scenes, always, tick, measureAll, toast, setInert, register
  });
})(window.NT);
