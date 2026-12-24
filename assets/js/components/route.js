/* =============================================================================
   Nature Tours and Travels Paro: the road east
   Sticky photo stage and a scroll-driven altitude profile (Places page).
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, $, $$, lerp, fmt, esc, vp, addScene, monotonePath } = NT;

  /* ---------------------------------------------------------------------------
     Route: sticky photo stage, scroll-driven altitude profile
     ------------------------------------------------------------------------ */
  function initRoute() {
    const sec = $('#route');
    const R = AC.ROUTE;
    if (!sec || !R) return;
    const stops = $$('.stop', sec);
    const frames = $$('.route__frame img', sec);
    const badge = $('.route__badge', sec);
    const stage = $('.route__stage', sec);
    const svg = $('.route__profile svg', sec);
    const stopPts = R.filter(p => p.stop !== undefined).sort((a, b) => a.stop - b.stop);
    const stopKm = stopPts.map(p => p.km);
    const kmMax = R[R.length - 1].km;
    const M0 = 800, M1 = 3900;
    let g = null, centers = [], active = -1, lastKm = -1, narrow = false, stageOffset = 0;

    function build() {
      const w = svg.clientWidth, h = svg.clientHeight;
      if (!w || !h) { g = null; return; }
      narrow = w < 520;
      const padL = 6, padR = 6, padT = 22, padB = 24;
      const X = km => padL + (km / kmMax) * (w - padL - padR);
      const Y = m => padT + (1 - (m - M0) / (M1 - M0)) * (h - padT - padB);
      const d = monotonePath(R.map(p => [X(p.km), Y(p.m)]));
      const base = h - padB + 6;
      const grid = [1000, 2000, 3000].map(m => `<line x1="${padL}" x2="${w - padR}" y1="${Y(m).toFixed(1)}" y2="${Y(m).toFixed(1)}"/>`).join('');
      const stopsSvg = stopPts.map((p, i) => {
        const x = X(p.km), y = Y(p.m);
        const anchor = i === 0 ? 'start' : i === stopPts.length - 1 ? 'end' : 'middle';
        const ty = p.label === 'above' ? y - 11 : y + 19;
        return `<g class="rp-stop"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/><text x="${(i === 0 ? x - 4 : i === stopPts.length - 1 ? x + 4 : x).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${anchor}">${esc(p.name)}</text></g>`;
      }).join('');
      const passes = R.filter(p => p.pass).map(p => `<g class="rp-pass"><text x="${X(p.km).toFixed(1)}" y="${(Y(p.m) - 10).toFixed(1)}" text-anchor="middle">${esc(p.name)}${narrow ? '' : ` · ${fmt(p.m)} m`}</text></g>`).join('');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.classList.toggle('rp-small', narrow);
      svg.innerHTML = `<defs>
          <linearGradient id="rp-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e5533d" stop-opacity=".34"/><stop offset="1" stop-color="#e5533d" stop-opacity="0"/></linearGradient>
          <clipPath id="rp-clip"><rect x="0" y="0" width="0" height="${h}"/></clipPath>
        </defs>
        <g class="rp-grid">${grid}</g>
        <path class="rp-area" clip-path="url(#rp-clip)" d="${d} L${X(kmMax).toFixed(1)},${base} L${X(0).toFixed(1)},${base} Z"/>
        <path class="rp-base" d="${d}"/>
        <path class="rp-line" d="${d}"/>
        ${passes}${stopsSvg}
        <circle class="rp-dot" r="6" cx="0" cy="0"/>`;
      const line = $('.rp-line', svg);
      const total = line.getTotalLength();
      const N = 240, lut = [];
      for (let i = 0; i <= N; i++) { const l = (total * i) / N; lut.push([l, line.getPointAtLength(l).x]); }
      line.style.strokeDasharray = `${total} ${total}`;
      line.style.strokeDashoffset = total;
      g = { X, line, total, lut, dot: $('.rp-dot', svg), clip: $('#rp-clip rect', svg), stops: $$('.rp-stop', svg) };
      lastKm = -1;
      const a = active;
      active = -1;
      if (a >= 0) setActive(a);
    }

    function lenAtX(x) {
      const lut = g.lut;
      let lo = 0, hi = lut.length - 1;
      if (x <= lut[0][1]) return 0;
      if (x >= lut[hi][1]) return g.total;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (lut[mid][1] < x) lo = mid; else hi = mid; }
      const [l0, x0] = lut[lo], [l1, x1] = lut[hi];
      return l0 + ((x - x0) / (x1 - x0 || 1)) * (l1 - l0);
    }

    function drawTo(km) {
      if (!g || km === lastKm) return;
      lastKm = km;
      const x = g.X(km);
      const len = lenAtX(x);
      g.line.style.strokeDashoffset = g.total - len;
      const pt = g.line.getPointAtLength(len);
      g.dot.setAttribute('cx', pt.x.toFixed(1));
      g.dot.setAttribute('cy', pt.y.toFixed(1));
      g.clip.setAttribute('width', x.toFixed(1));
    }

    function setActive(a) {
      if (a === active) return;
      active = a;
      stops.forEach((s, i) => s.classList.toggle('is-active', i === a));
      frames.forEach((f, i) => f.classList.toggle('is-active', i === a));
      if (badge) badge.textContent = stops[a].dataset.name || '';
      if (g) g.stops.forEach((s, i) => { s.classList.toggle('is-active', i === a); s.classList.toggle('is-past', i <= a); });
    }

    addScene(sec, {
      measure() {
        centers = stops.map(s => { const r = s.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
        stageOffset = vp.w <= 900 && stage ? stage.offsetHeight / 2 : 0;
        build();
        this.update(scrollY);
      },
      update(y) {
        if (!centers.length) return;
        const c = y + vp.h / 2 + stageOffset;
        let km, a = 0, best = Infinity;
        if (c <= centers[0]) km = stopKm[0];
        else if (c >= centers[centers.length - 1]) km = stopKm[stopKm.length - 1];
        else {
          let i = 0;
          while (c > centers[i + 1]) i++;
          km = lerp(stopKm[i], stopKm[i + 1], (c - centers[i]) / (centers[i + 1] - centers[i]));
        }
        centers.forEach((cc, i) => { const dd = Math.abs(cc - c); if (dd < best) { best = dd; a = i; } });
        setActive(a);
        drawTo(km);
      }
    });
  }

  NT.register('route', initRoute);
})(window.NT);
