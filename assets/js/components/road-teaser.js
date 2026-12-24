/* =============================================================================
   Nature Tours and Travels Paro: the road east, in short (home page)
   An altitude profile that drives itself from Paro to Bumthang the first time
   it comes into view, above a row of the stops. Pointing at a stop picks it
   out on the profile; on a touch screen, the stop scrolled into place does.
   Each stop's name goes in the first place around its dot that is clear of
   the line and of the other names. On a narrow screen there is only room to
   name one stop at a time: the one picked out, or Paro.
   Distances and altitudes come from AC.ROUTE (data/places.js).
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, REDUCE, $, $$, clamp, fmt, esc, debounce, monotonePath, whenVisible } = NT;
  const DRIVE = 2600; // ms from Paro to Bumthang
  const M0 = 1000, M1 = 3700; // altitude axis, metres

  // do two boxes, [left, top, right, bottom], overlap?
  const overlap = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

  function initRoad() {
    const sec = $('#road');
    const R = AC.ROUTE;
    if (!sec || !R) return;
    const fig = $('.road__chart', sec);
    const svg = $('svg', fig);
    const rail = $('.road__rail', sec);
    const cards = $$('.rstop', sec);
    const stops = R.filter(p => p.stop !== undefined).sort((a, b) => a.stop - b.stop);
    const kmMax = R[R.length - 1].km;
    const f = v => v.toFixed(1);
    let line = null, car = null, total = 0, pts = [], lastW = 0, small = false;
    let state = REDUCE ? 'done' : 'waiting'; // waiting → driving → done
    let active = -1;

    function build() {
      const w = svg.clientWidth, h = svg.clientHeight;
      if (!w || !h || w === lastW) return;
      lastW = w;
      small = w < 560; // phones; a tablet has room to name every stop
      fig.classList.toggle('is-small', small);
      const padL = small ? 12 : 62, padR = small ? 12 : 20, padT = 46, padB = 40;
      const X = km => padL + (km / kmMax) * (w - padL - padR);
      const Y = m => padT + (1 - (m - M0) / (M1 - M0)) * (h - padT - padB);
      const base = Y(M0);
      const d = monotonePath(R.map(p => [X(p.km), Y(p.m)]));

      const grid = [1000, 2000, 3000].map(m =>
        `<line x1="${f(padL)}" x2="${f(w - padR)}" y1="${f(Y(m))}" y2="${f(Y(m))}"/>` +
        (small ? '' : `<text x="0" y="${f(Y(m) + 4)}">${fmt(m)} m</text>`)).join('');
      // the labels are drawn at 0,0 and moved into place by placeLabels()
      const stopsSVG = stops.map((p, i) => {
        const x = X(p.km), y = Y(p.m);
        return `<g class="rd-pt rd-stop" data-i="${i}" data-x="${f(x)}">` +
          `<line class="rd-drop" x1="${f(x)}" x2="${f(x)}" y1="${f(y + 8)}" y2="${f(base)}"/>` +
          `<circle cx="${f(x)}" cy="${f(y)}" r="5"/>` +
          `<text class="rd-label"><tspan class="rd-name" x="0" y="0">${esc(p.name)}</tspan>` +
          `<tspan class="rd-alt" x="0" y="15">${fmt(p.m)} m</tspan></text></g>`;
      }).join('');
      // a pass gets a tick over the top and its name; its height too, where there's room
      const passSVG = R.filter(p => p.pass).map(p => {
        const x = X(p.km), y = Y(p.m);
        return `<g class="rd-pt rd-pass" data-x="${f(x)}"><path d="M${f(x)},${f(y - 6)}V${f(y - 14)}"/>` +
          `<text x="${f(x)}" y="${f(y - 20)}" text-anchor="middle">${esc(p.name)}${small ? '' : ` · ${fmt(p.m)} m`}</text></g>`;
      }).join('');

      svg.innerHTML = `<defs><linearGradient id="rd-fill" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="0" stop-color="#d9542c" stop-opacity=".22"/><stop offset="1" stop-color="#d9542c" stop-opacity="0"/></linearGradient></defs>` +
        `<g class="rd-grid">${grid}</g>` +
        `<path class="rd-area" d="${d} L${f(X(kmMax))},${f(base)} L${f(X(0))},${f(base)} Z"/>` +
        `<path class="rd-base" d="${d}"/><path class="rd-line" d="${d}"/>` +
        passSVG + stopsSVG +
        `<circle class="rd-car" r="6" cx="${f(X(0))}" cy="${f(Y(R[0].m))}"/>`;

      line = $('.rd-line', svg);
      car = $('.rd-car', svg);
      total = line.getTotalLength();
      placeLabels(w, h, base, X, Y);
      // how far along the line each stop and pass is, so it appears as the car reaches it
      pts = $$('.rd-pt', svg).map(g => ({ g, t: lengthAt(+g.dataset.x) / total }));
      if (state === 'done') finish();
      else if (state === 'waiting') paint(0);
      setActive(active);
    }

    /* Tries the places around a stop's dot in turn (the side AC.ROUTE prefers,
       then the other side, then left and right) and keeps the first that is
       inside the chart and clear of the line, the dots, the passes, the axis
       labels and the names already placed. If none is clear, the one that
       covers least. On a narrow screen only one name shows at a time, so the
       names don't have to clear each other. */
    function placeLabels(w, h, base, X, Y) {
      const path = [];
      for (let s = 0; s <= total; s += 3) { const q = line.getPointAtLength(s); path.push([q.x, q.y]); }
      const taken = stops.map(p => { const x = X(p.km), y = Y(p.m); return [x - 8, y - 8, x + 8, y + 8]; });
      $$('.rd-pass, .rd-grid text', svg).forEach(el => {
        const b = el.getBBox();
        taken.push([b.x - 3, b.y - 2, b.x + b.width + 3, b.y + b.height + 2]);
      });
      const cost = b => (b[0] < 0 || b[2] > w || b[1] < 0 || b[3] > h + 8 ? 1000 : 0) +
        taken.filter(t => overlap(b, t)).length * 50 +
        path.filter(([x, y]) => x > b[0] - 3 && x < b[2] + 3 && y > b[1] - 3 && y < b[3] + 3).length;

      $$('.rd-stop', svg).forEach((g, i) => {
        const p = stops[i], x = X(p.km), y = Y(p.m);
        const text = $('.rd-label', g);
        const bb = text.getBBox(); // drawn from 0,0, left-aligned
        const W = bb.width, H = bb.height;
        const up = y - 14 - H, down = y + 14;
        // [text-anchor, left edge, top edge]
        const places = [];
        (p.label === 'above' ? [up, down] : [down, up])
          .forEach(t => places.push(['middle', x - W / 2, t], ['start', x - 6, t], ['end', x + 6 - W, t]));
        places.push(['start', x + 14, y - H / 2], ['end', x - 14 - W, y - H / 2]);

        let best = places[0], least = Infinity;
        for (const pl of places) {
          const c = cost([pl[1], pl[2], pl[1] + W, pl[2] + H]);
          if (c < least) { best = pl; least = c; }
          if (!c) break;
        }
        const [anchor, left, top] = best;
        const ax = anchor === 'middle' ? left + W / 2 : anchor === 'end' ? left + W : left;
        text.setAttribute('text-anchor', anchor);
        text.setAttribute('transform', `translate(${f(ax - (anchor === 'start' ? bb.x : 0))} ${f(top - bb.y)})`);
        // the dotted line down from a picked-out stop starts under its name, if the name is in the way
        const y1 = top > y && left < x && left + W > x ? top + H + 5 : y + 8;
        $('.rd-drop', g).setAttribute('y1', f(Math.min(y1, base)));
        if (!small) taken.push([left - 4, top - 2, left + W + 4, top + H + 2]);
      });
    }

    // the line only ever moves right, so a binary search on x finds the length
    function lengthAt(x) {
      let lo = 0, hi = total;
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        if (line.getPointAtLength(mid).x < x) lo = mid; else hi = mid;
      }
      return lo;
    }

    function paint(p) {
      line.style.strokeDasharray = `${f(total)} ${f(total)}`;
      line.style.strokeDashoffset = f(total * (1 - p));
      const pt = line.getPointAtLength(total * p);
      car.setAttribute('cx', f(pt.x));
      car.setAttribute('cy', f(pt.y));
      car.classList.toggle('is-on', p > 0 && p < 1);
      pts.forEach(o => o.g.classList.toggle('is-on', p >= o.t - .004));
      fig.classList.toggle('is-filled', p >= .55);
    }
    function finish() {
      state = 'done';
      line.style.strokeDasharray = '';
      line.style.strokeDashoffset = '';
      car.classList.remove('is-on');
      pts.forEach(o => o.g.classList.add('is-on'));
      fig.classList.add('is-filled');
    }
    function drive() {
      if (state !== 'waiting' || !line) return;
      state = 'driving';
      let t0 = 0;
      const step = now => {
        if (state !== 'driving') return;
        if (!t0) t0 = now;
        const p = clamp((now - t0) / DRIVE, 0, 1);
        paint(p);
        if (p < 1) requestAnimationFrame(step); else finish();
      };
      requestAnimationFrame(step);
    }

    // i is the stop picked out, or -1; a narrow screen names Paro when none is
    function setActive(i) {
      active = i;
      const named = i >= 0 ? i : small ? 0 : -1;
      fig.classList.toggle('has-active', i >= 0);
      $$('.rd-stop', svg).forEach(g => {
        const k = +g.dataset.i;
        g.classList.toggle('is-active', k === i);
        g.classList.toggle('is-named', k === named);
      });
    }

    build();
    if (!REDUCE) whenVisible(fig, drive, .5);
    addEventListener('resize', debounce(() => { lastW = 0; build(); }, 150));

    // Pointing at a stop (mouse or keyboard) picks it out on the profile
    const touch = matchMedia('(hover: none)').matches;
    cards.forEach((c, i) => {
      if (!touch) {
        c.addEventListener('pointerenter', () => setActive(i));
        c.addEventListener('pointerleave', () => setActive(-1));
      }
      c.addEventListener('focusin', () => setActive(i));
      c.addEventListener('focusout', () => setActive(touch ? active : -1));
    });
    // On a touch screen, the stop at the start of the row is the one picked out
    if (touch && rail) {
      const edge = $('.sec-head', sec); // the cards snap to the same left edge as the heading
      const pick = () => {
        const left = edge.getBoundingClientRect().left;
        let best = 0, bestD = Infinity;
        cards.forEach((c, i) => {
          const dist = Math.abs(c.getBoundingClientRect().left - left);
          if (dist < bestD) { bestD = dist; best = i; }
        });
        if (best !== active) setActive(best);
      };
      let raf = 0;
      rail.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pick); }, { passive: true });
      pick();
    }
  }

  NT.register('road-teaser', initRoad);
})(window.NT);
