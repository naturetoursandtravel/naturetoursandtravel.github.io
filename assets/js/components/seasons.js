/* =============================================================================
   Nature Tours and Travels Paro: the year, month by month (When to go page)
   A scroll story built the same way as the road on the Places page (route.js):
   the month's photo and a chart of typical temperatures stay put while the
   months scroll past, and the chart draws up to the month you're reading.
   Everything comes from AC.MONTHS and AC.SEASONS in data/seasons.js.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, doc, REDUCE, $, $$, esc, lerp, vp, addScene, monotonePath, paroMonth, photoSrc, imgHTML } = NT;

  const T0 = -5, T1 = 30; // the chart's temperature range, °C
  const WORDS = { rain: ['Mostly dry', 'Some showers', 'Monsoon'], trek: ['Limited', 'Good', 'Excellent'], crowd: ['Quiet', 'Moderate', 'Busy'] };
  const temp = v => `${v < 0 ? '−' : ''}${Math.abs(v)}°`;
  const andList = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

  function initYear() {
    const sec = $('#story');
    const M = AC.MONTHS, S = AC.SEASONS;
    if (!sec || !M || !S) return;
    const list = $('.months', sec);
    const stage = $('.year__stage', sec);
    const frame = $('.year__frame', sec);
    const badge = $('.year__badge', sec);
    const fig = $('.year__chart', sec);
    const svg = $('svg', fig);
    const tip = $('.year__tip', fig);
    const index = $('.year__index', sec);
    const now = paroMonth();
    const slug = m => m.name.toLowerCase();
    const fromHash = () => M.findIndex(m => `#${slug(m)}` === location.hash.toLowerCase());
    const fn = /^\d+$/.test(sec.dataset.festNote || '') ? sec.dataset.festNote : ''; // the page's footnote on festival dates
    const sup = fn ? `<sup><a href="#fn-${fn}" aria-label="Footnote ${fn}">${fn}</a></sup>` : '';

    /* -------------------------------------------------------------------------
       The months. The first sentence of each note is the headline, in white.
       ---------------------------------------------------------------------- */
    list.innerHTML = M.map((m, i) => {
      const s = S[m.season];
      const lead = (m.note.match(/^[^.]*\./) || [m.note])[0];
      const rest = m.note.slice(lead.length).trim();
      const meters = [['Rain', 'rain'], ['Trekking', 'trek'], ['Crowds', 'crowd']].map(([label, k]) =>
        `<div class="meter"><p class="meter__label">${label}</p><p class="meter__val">${WORDS[k][m[k] - 1]}</p><div class="meter__bars" aria-hidden="true">${[1, 2, 3].map(n => `<i${n <= m[k] ? ' class="on"' : ''}></i>`).join('')}</div></div>`).join('');
      return `<li class="month" id="${slug(m)}" style="--c: ${s.color}">
        ${m.photo ? imgHTML(m.photo, { cls: 'month__img', sizes: '(max-width: 900px) 92vw, 1px', alt: m.alt }) : ''}
        <h2 class="month__name" tabindex="-1">${esc(m.name)} <span class="month__season">${esc(s.name)}</span></h2>
        <p class="month__meta"><span class="hi"><i></i>High ${temp(m.hi)}</span><span class="lo"><i></i>Low ${temp(m.lo)}</span>${i === now ? '<span class="is-now">This month</span>' : ''}</p>
        <p class="month__text"><strong>${esc(lead)}</strong>${rest ? ` ${esc(rest)}` : ''}</p>
        <div class="meters">${meters}</div>
        <h3 class="month__h">Festivals and events${sup}</h3>
        <ul class="month__tags" role="list">${m.fests.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
        <a class="link-chevron month__plan" href="plan.html#month-${slug(m)}">Plan a trip in ${esc(m.name)}</a>
      </li>`;
    }).join('');
    const panels = $$('.month', list);

    // the months under the chart: links that scroll to each one
    index.innerHTML = M.map(m => `<a href="#${slug(m)}" style="--c: ${S[m.season].color}" aria-label="${esc(m.name)}"><span class="i3" aria-hidden="true">${esc(m.name.slice(0, 3))}</span><span class="i1" aria-hidden="true">${esc(m.name[0])}</span></a>`).join('');
    const links = $$('a', index);

    // the photos, one a month. A photo loads only when its month, or the one
    // either side, is reached, and only on desktop: on phones the frame is
    // hidden and each month shows its own photo instead.
    frame.insertAdjacentHTML('afterbegin', M.map(m => `<img alt="" loading="lazy" decoding="async" data-photo="${esc(m.photo || S[m.season].photo)}">`).join(''));
    const frames = $$('img', frame);
    const want = i => {
      const im = frames[i];
      if (!im || im.dataset.set) return;
      const k = im.dataset.photo;
      if (!AC.PHOTOS || !AC.PHOTOS[k]) return;
      im.dataset.set = '1';
      im.sizes = '(min-width: 901px) 58vw, 1px';
      im.srcset = `${photoSrc(k, 800)} 800w, ${photoSrc(k, 1600)} 1600w`;
      im.src = photoSrc(k, 800);
    };

    // this month, for the link under the heading
    const nowLink = $('[data-this-month]', sec);
    if (nowLink) {
      nowLink.href = `#${slug(M[now])}`;
      nowLink.textContent = `Skip to ${M[now].name}, this month in Bhutan`;
      nowLink.parentElement.hidden = false;
    }

    // what the chart shows, for screen readers
    const at = (k, v) => M.filter(m => m[k] === v).map(m => m.name);
    const his = M.map(m => m.hi), los = M.map(m => m.lo);
    const [hMin, hMax, lMin, lMax] = [Math.min(...his), Math.max(...his), Math.min(...los), Math.max(...los)];
    svg.setAttribute('aria-label', `Typical temperatures in Thimphu: highs from ${temp(hMin)} in ${andList(at('hi', hMin))} to ${temp(hMax)} in ${andList(at('hi', hMax))}, lows from ${temp(lMin)} in ${andList(at('lo', lMin))} to ${temp(lMax)} in ${andList(at('lo', lMax))}.`);

    /* -------------------------------------------------------------------------
       Scrolling to a month: on desktop its middle goes to the middle of the
       window; on phones its top goes just under the bar with the chart.
       ---------------------------------------------------------------------- */
    function goTo(i, smooth) {
      const el = panels[i];
      if (!el) return;
      const r = el.getBoundingClientRect();
      const navH = parseFloat(getComputedStyle(doc.documentElement).getPropertyValue('--nav-h')) || 52;
      const y = vp.w <= 900
        ? scrollY + r.top - navH - stage.offsetHeight - 12
        : scrollY + r.top + r.height / 2 - vp.h / 2;
      // 'instant', not 'auto': the page sets scroll-behavior: smooth, which 'auto' would follow
      scrollTo({ top: Math.max(0, y), behavior: smooth && !REDUCE ? 'smooth' : 'instant' });
    }

    doc.addEventListener('click', e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const i = M.findIndex(m => `#${slug(m)}` === a.getAttribute('href').toLowerCase());
      if (i < 0) return;
      e.preventDefault();
      goTo(i, true);
      const h = $('.month__name', panels[i]);
      if (h) h.focus({ preventScroll: true });
    });
    addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0) goTo(i, true); });

    /* -------------------------------------------------------------------------
       The chart
       ---------------------------------------------------------------------- */
    let g = null, colX = [], centers = [], active = -1, lastX = -1, stageOffset = 0, hover = -1;

    function build() {
      const w = svg.clientWidth, h = svg.clientHeight;
      if (!w || !h) { g = null; return; }
      const sr = svg.getBoundingClientRect();
      const lr = links.map(a => a.getBoundingClientRect());
      colX = lr.map(r => r.left + r.width / 2 - sr.left);
      const x0 = lr[0].left - sr.left, x1 = lr[11].right - sr.left;
      const small = w < 560;
      const padT = small ? 20 : 24, padB = small ? 20 : 24;
      const Y = t => padT + (1 - (t - T0) / (T1 - T0)) * (h - padT - padB);
      const hiPts = M.map((m, i) => [colX[i], Y(m.hi)]);
      const loPts = M.map((m, i) => [colX[i], Y(m.lo)]);
      const hiD = monotonePath(hiPts), loD = monotonePath(loPts);
      const band = `${hiD} L${monotonePath(loPts.slice().reverse()).slice(1)} Z`;
      const grid = [0, 10, 20].map(t => {
        const y = Y(t).toFixed(1);
        return `<line x1="${x0.toFixed(1)}" x2="${x1.toFixed(1)}" y1="${y}" y2="${y}"/><text x="${(x0 - 6).toFixed(1)}" y="${(+y + 3.5).toFixed(1)}" text-anchor="end">${t}°</text>`;
      }).join('');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.innerHTML = `<defs>
          <linearGradient id="yc-band" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f0715c" stop-opacity=".18"/><stop offset="1" stop-color="#4a9bf0" stop-opacity=".18"/></linearGradient>
          <clipPath id="yc-clip"><rect x="0" y="0" width="0" height="${h}"/></clipPath>
        </defs>
        <g class="yc-grid">${grid}</g>
        <path class="yc-band" clip-path="url(#yc-clip)" d="${band}"/>
        <path class="yc-base" d="${hiD}"/><path class="yc-base" d="${loD}"/>
        <path class="yc-hi" d="${hiD}"/><path class="yc-lo" d="${loD}"/>
        <line class="yc-now" x1="0" x2="0" y1="0" y2="0"/>
        <circle class="yc-dot yc-dot--hi" r="5" cx="0" cy="0"/><circle class="yc-dot yc-dot--lo" r="5" cx="0" cy="0"/>
        <text class="yc-val" text-anchor="middle"></text><text class="yc-val" text-anchor="middle"></text>
        <g class="yc-hover"><line x1="0" x2="0" y1="${padT - 12}" y2="${h - padB + 12}"/></g>
        <rect class="yc-hit" x="${x0.toFixed(1)}" y="0" width="${(x1 - x0).toFixed(1)}" height="${h}"/>`;
      const line = el => {
        const total = el.getTotalLength(), lut = [];
        for (let k = 0; k <= 240; k++) { const l = (total * k) / 240; lut.push([l, el.getPointAtLength(l).x]); }
        el.style.strokeDasharray = `${total} ${total}`;
        el.style.strokeDashoffset = total;
        return { el, total, lut };
      };
      const vals = $$('.yc-val', svg);
      g = {
        Y, w, hi: line($('.yc-hi', svg)), lo: line($('.yc-lo', svg)),
        clip: $('#yc-clip rect', svg), now: $('.yc-now', svg),
        dotHi: $('.yc-dot--hi', svg), dotLo: $('.yc-dot--lo', svg),
        valHi: vals[0], valLo: vals[1], hover: $('.yc-hover', svg)
      };
      lastX = -1;
      const a = active;
      active = -1;
      if (a >= 0) setActive(a);
    }

    function lenAtX(L, x) {
      const lut = L.lut;
      let lo = 0, hi = lut.length - 1;
      if (x <= lut[0][1]) return 0;
      if (x >= lut[hi][1]) return L.total;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (lut[mid][1] < x) lo = mid; else hi = mid; }
      const [l0, x0] = lut[lo], [l1, x1] = lut[hi];
      return l0 + ((x - x0) / (x1 - x0 || 1)) * (l1 - l0);
    }

    // draws both lines and the band up to x, with a dot at the head of each
    function drawTo(x) {
      if (!g || x === lastX) return;
      lastX = x;
      const head = L => {
        const len = lenAtX(L, x);
        L.el.style.strokeDashoffset = L.total - len;
        return L.el.getPointAtLength(len);
      };
      const ph = head(g.hi), pl = head(g.lo);
      g.clip.setAttribute('width', x.toFixed(1));
      g.dotHi.setAttribute('cx', ph.x.toFixed(1));
      g.dotHi.setAttribute('cy', ph.y.toFixed(1));
      g.dotLo.setAttribute('cx', pl.x.toFixed(1));
      g.dotLo.setAttribute('cy', pl.y.toFixed(1));
      g.now.setAttribute('x1', ph.x.toFixed(1));
      g.now.setAttribute('x2', pl.x.toFixed(1));
      g.now.setAttribute('y1', (ph.y + 7).toFixed(1));
      g.now.setAttribute('y2', (pl.y - 7).toFixed(1));
    }

    // the month you're reading: its high and low, written beside the lines
    function label(a) {
      if (!g) return;
      const m = M[a], x = colX[a].toFixed(1);
      g.valHi.setAttribute('x', x);
      g.valHi.setAttribute('y', (g.Y(m.hi) - 11).toFixed(1));
      g.valHi.textContent = temp(m.hi);
      g.valLo.setAttribute('x', x);
      g.valLo.setAttribute('y', (g.Y(m.lo) + 20).toFixed(1));
      g.valLo.textContent = temp(m.lo);
    }

    function setActive(a) {
      if (a === active) return;
      active = a;
      const m = M[a], s = S[m.season];
      panels.forEach((p, i) => p.classList.toggle('is-active', i === a));
      links.forEach((l, i) => {
        l.classList.toggle('is-active', i === a);
        if (i === a) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
      });
      if (vp.w > 900) [a, a + 1, a - 1].forEach(want); // the frame is hidden on phones
      frames.forEach((f, i) => f.classList.toggle('is-active', i === a));
      badge.textContent = `${m.name} · ${s.name}`;
      frame.style.setProperty('--c', s.color);
      label(a);
    }

    /* -------------------------------------------------------------------------
       Hover (or focus on a month link) shows that month's high and low;
       a click on the chart goes to the month
       ---------------------------------------------------------------------- */
    const nearest = x => {
      let best = 0;
      colX.forEach((cx, i) => { if (Math.abs(cx - x) < Math.abs(colX[best] - x)) best = i; });
      return best;
    };
    function showTip(i) {
      if (!g || !colX.length) return;
      hover = i;
      const m = M[i];
      tip.textContent = '';
      const b = doc.createElement('b');
      b.textContent = m.name;
      tip.appendChild(b);
      [['k-hi', m.hi, 'high'], ['k-lo', m.lo, 'low']].forEach(([k, v, word]) => {
        const row = doc.createElement('span');
        const key = doc.createElement('i');
        key.className = k;
        const val = doc.createElement('strong');
        val.textContent = temp(v);
        row.append(key, val, ` ${word}`);
        tip.appendChild(row);
      });
      tip.hidden = false;
      const half = tip.offsetWidth / 2;
      tip.style.left = `${Math.min(Math.max(colX[i], half), g.w - half).toFixed(1)}px`;
      tip.style.top = `${Math.min(g.Y(m.hi), g.Y(m.lo)).toFixed(1)}px`;
      const hl = $('line', g.hover);
      hl.setAttribute('x1', colX[i].toFixed(1));
      hl.setAttribute('x2', colX[i].toFixed(1));
      g.hover.classList.add('is-on');
    }
    function hideTip() {
      hover = -1;
      tip.hidden = true;
      if (g) g.hover.classList.remove('is-on');
    }
    const xIn = e => e.clientX - svg.getBoundingClientRect().left;
    svg.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !colX.length) return;
      const i = nearest(xIn(e));
      if (i !== hover) showTip(i);
    });
    svg.addEventListener('pointerleave', hideTip);
    svg.addEventListener('click', e => { if (colX.length) goTo(nearest(xIn(e)), true); });
    links.forEach((l, i) => {
      l.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') showTip(i); });
      l.addEventListener('pointerleave', hideTip);
      l.addEventListener('focus', () => showTip(i));
      l.addEventListener('blur', hideTip);
    });

    /* -------------------------------------------------------------------------
       Scroll: the month nearest the reading line is the active one, and the
       chart is drawn to a point between month centres in proportion
       ---------------------------------------------------------------------- */
    addScene(sec, {
      measure() {
        centers = panels.map(p => { const r = p.getBoundingClientRect(); return r.top + scrollY + r.height / 2; });
        const narrow = vp.w <= 900;
        stageOffset = narrow ? stage.offsetHeight / 2 : 0;
        sec.style.setProperty('--stage-h', `${narrow ? stage.offsetHeight : 0}px`);
        build();
        if (hover >= 0) showTip(hover);
        this.update(scrollY);
      },
      update(y) {
        if (!centers.length) return;
        const c = y + vp.h / 2 + stageOffset;
        let a = 0, best = Infinity;
        centers.forEach((cc, i) => { const d = Math.abs(cc - c); if (d < best) { best = d; a = i; } });
        setActive(a);
        if (!colX.length) return;
        let x;
        if (c <= centers[0]) x = colX[0];
        else if (c >= centers[11]) x = colX[11];
        else {
          let i = 0;
          while (c > centers[i + 1]) i++;
          x = lerp(colX[i], colX[i + 1], (c - centers[i]) / (centers[i + 1] - centers[i]));
        }
        drawTo(x);
      }
    });

    // when-to-go.html#<month> (from the home page, say) opens on that month.
    // The browser also scrolls to the #month as the page loads, smoothly
    // (the page sets scroll-behavior: smooth), and that animation would carry
    // on past ours, so smooth scrolling is off until the page has loaded.
    const start = fromHash();
    if (start >= 0) {
      const html = doc.documentElement;
      html.style.scrollBehavior = 'auto';
      goTo(start, false);
      const done = () => {
        if (active === start) goTo(start, false);
        requestAnimationFrame(() => { html.style.scrollBehavior = ''; });
      };
      if (doc.readyState === 'complete') done(); else addEventListener('load', done, { once: true });
    }
  }

  NT.register('seasons', initYear);
})(window.NT);
