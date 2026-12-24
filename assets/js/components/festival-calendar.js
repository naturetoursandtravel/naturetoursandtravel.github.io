/* =============================================================================
   Nature Tours and Travels Paro: the festival calendar (festivals.html)
   - The year strip: each festival is a bar on the year. Point at one for its
     name and dates; pick a month (or click the strip) to show only that
     month's festivals in the list and on the map. Pick it again for the
     whole year.
   - The 3D map shows where each festival is held, with the road east drawn
     in. Pointing at a festival in the list flies the camera there.
   - Under the title: the next festival on the calendar and how far away it is.
   The calendar is in the HTML already (built from data/festivals.js), so
   without JavaScript or 3D it still reads as a list.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { REDUCE, $, $$, esc, whenNear, whenVisible } = NT;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const EAST = ['paro', 'thimphu', 'dochula', 'punakha', 'wangdue', 'phobjikha', 'trongsa', 'bumthang', 'ura', 'mongar', 'trashigang'];
  const bt = (d, end) => Date.parse(`${d}T${end ? '23:59:59' : '00:00:00'}+06:00`); // Bhutan time
  const count = n => (n === 1 ? '1 festival' : `${n} festivals`);
  const monthName = m => { const [y, mm] = m.split('-').map(Number); return `${MONTHS[mm - 1]} ${y}`; };

  function initFestivalCalendar() {
    const sec = $('[data-fcal]');
    if (!sec) return;
    const strip = $('.fyear', sec);
    const items = $$('.fcal__item', sec).map(el => {
      const a = el.querySelector('.fcal__name a');
      const d = el.dataset;
      return { el, id: d.id, place: d.place, name: d.name, start: d.start, end: d.end, m: d.start.slice(0, 7), href: a ? a.getAttribute('href') : '' };
    });
    const marks = $$('.fyear__mark', strip);
    const markOf = id => marks.find(k => k.dataset.id === id);

    /* ---- the next festival, under the page title ---- */
    const next = $('[data-fnext]');
    if (next) {
      const now = Date.now();
      const f = items.find(i => bt(i.end, true) >= now);
      if (f) {
        const name = f.href ? `<a href="${esc(f.href)}">${esc(f.name)}</a>` : esc(f.name);
        const n = Math.ceil((bt(f.start) - now) / 864e5);
        next.innerHTML = now >= bt(f.start) ? `<strong>On now</strong> in Bhutan: ${name}` : `Next: ${name}, in <strong>${n === 1 ? '1 day' : `${n.toLocaleString('en-US')} days`}</strong>`;
        next.hidden = false;
      }
    }

    /* ---- picking a month ---- */
    const groups = $$('[data-fgroup]', sec);
    const buttons = $$('[data-fmonth]', sec);
    const cols = $$('[data-col]', strip);
    const status = $('.fyear__status', strip);
    const allText = status.textContent;
    const hasMonth = m => buttons.some(b => b.dataset.fmonth === m);
    let month = 'all';
    let map = null, showOnMap = () => {};

    function select(m) {
      month = m;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fmonth === m)));
      groups.forEach(g => { g.hidden = m !== 'all' && g.dataset.fgroup !== m; });
      cols.forEach(c => c.classList.toggle('is-sel', c.dataset.col === m));
      marks.forEach(k => k.classList.toggle('is-in', m === 'all' || k.dataset.m === m));
      strip.classList.toggle('is-filtered', m !== 'all');
      status.textContent = m === 'all' ? allText : `${monthName(m)}: ${count(items.filter(i => i.m === m).length)}`;
      showOnMap();
    }
    // the month already picked, picked again: back to the whole year
    const toggle = m => select(m !== 'all' && m === month ? 'all' : m);
    buttons.forEach(b => b.addEventListener('click', () => toggle(b.dataset.fmonth)));

    /* ---- the strip: a name for the bar under the pointer, a click picks its month ---- */
    const plot = $('.fyear__plot', strip);
    const tip = $('.fyear__tip', strip);
    let hoverCol = null, tipFor = null;
    const colAt = x => cols.find(c => { const r = c.getBoundingClientRect(); return x >= r.left && x < r.right; });
    function markAt(x, y) {
      let best = null, bd = 12;
      marks.forEach(k => {
        const r = k.getBoundingClientRect();
        const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
        if (d < bd) { bd = d; best = k; }
      });
      return best;
    }
    function showTip(k) {
      if (k === tipFor) return;
      tipFor = k;
      marks.forEach(m => m.classList.toggle('is-hot', m === k));
      if (!k) { tip.classList.remove('is-on'); return; }
      tip.innerHTML = `<b>${esc(k.dataset.tip)}</b><span>${esc(k.dataset.when)}</span>`;
      const r = k.getBoundingClientRect(), box = strip.getBoundingClientRect();
      const half = tip.offsetWidth / 2 + 8;
      const x = Math.min(box.width - half, Math.max(half, r.left + r.width / 2 - box.left));
      tip.style.left = `${x.toFixed(1)}px`;
      tip.style.top = `${(r.top - box.top - 10).toFixed(1)}px`;
      tip.classList.add('is-on');
    }
    plot.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const col = colAt(e.clientX);
      if (col !== hoverCol) {
        if (hoverCol) hoverCol.classList.remove('is-hover');
        hoverCol = col && hasMonth(col.dataset.col) ? col : null;
        if (hoverCol) hoverCol.classList.add('is-hover');
      }
      plot.style.cursor = hoverCol ? 'pointer' : '';
      showTip(markAt(e.clientX, e.clientY));
    });
    plot.addEventListener('pointerleave', () => {
      if (hoverCol) hoverCol.classList.remove('is-hover');
      hoverCol = null;
      showTip(null);
    });
    plot.addEventListener('click', e => {
      const col = colAt(e.clientX);
      if (col && hasMonth(col.dataset.col)) toggle(col.dataset.col);
    });

    // the bars grow onto the year the first time the strip is seen
    marks.forEach((k, i) => k.style.setProperty('--i', i));
    whenVisible(strip, () => strip.classList.add('is-drawn'), .3);

    /* ---- the list: point at a festival to find it on the strip and the map ---- */
    let rest = 0;
    items.forEach(i => {
      const go = () => {
        clearTimeout(rest);
        const k = markOf(i.id);
        marks.forEach(m => m.classList.toggle('is-hot', m === k));
        // wait for the pointer to settle, so running down the list doesn't throw the camera about
        rest = setTimeout(() => { if (map) map.focus(i.place, { d: 150 }); }, 140);
      };
      i.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') go(); });
      i.el.addEventListener('focusin', go);
    });
    const list = $('.fgrid__list', sec);
    list.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(rest);
      marks.forEach(m => m.classList.remove('is-hot'));
      rest = setTimeout(() => showOnMap(), 200);
    });

    /* ---- the 3D map ---- */
    const host = $('[data-fmap]', sec);
    if (!host || !NT.can3D()) return;
    host.classList.add('t3');
    sec.classList.add('has-3d');
    const fail = err => {
      console.warn('[Nature Tours] 3D map not shown:', err && err.message);
      host.classList.remove('t3');
      host.innerHTML = '';
      sec.classList.remove('has-3d');
      map = null;
      showOnMap = () => {};
    };

    whenNear(host, async () => {
      // one label per place for the whole year, and one per place for each month
      const group = key => items.reduce((o, i) => { (o[key(i)] = o[key(i)] || []).push(i); return o; }, {});
      const byPlace = group(i => i.place);
      const byMonth = group(i => `${i.m} ${i.place}`);
      const sub = l => (l.length === 1 ? l[0].name : count(l.length));
      const link = l => { const h = [...new Set(l.map(i => i.href))]; return h.length === 1 && h[0] ? h[0] : undefined; };
      // Paro first when names would overlap: it's where everyone lands
      const labels = Object.entries(byPlace).map(([key, l]) => ({ key, m: 'all', kind: 'town', sub: sub(l), href: link(l), pri: (key === 'paro' ? 9 : 3) + l.length }))
        .concat(Object.entries(byMonth).map(([k, l]) => { const [m, key] = k.split(' '); return { key, m, kind: 'town', sub: sub(l), href: link(l), pri: 5 }; }));
      const allPlaces = Object.keys(byPlace);
      try {
        await NT.load3D('terrain');
        map = await NT.Terrain.create(host, {
          routes: [{ id: 'east', places: EAST, progress: REDUCE ? 1 : 0, width: .9 }],
          labels,
          frame: allPlaces,
          view: { az: 0, el: 58, elSmall: 66 },
          onLost: () => fail(new Error('WebGL context lost'))
        });
      } catch (err) { fail(err); return; }
      host.__map = map;

      showOnMap = instant => {
        if (!map) return;
        map.filterLabels(l => l.m === month);
        const keys = month === 'all' ? allPlaces : [...new Set(items.filter(i => i.m === month).map(i => i.place))];
        if (keys.length === 1) map.focus(keys[0], { d: 130, spot: false, instant });
        else map.frame(keys, { pad: month === 'all' ? 1.32 : 1.7, instant });
      };
      showOnMap(true);

      // draw the road east the first time the map is in view
      whenVisible(host, () => { if (!REDUCE) map.drive('east', { ms: 4200, follow: false, head: false }); }, .4);
    });
  }

  NT.register('festivalCalendar', initFestivalCalendar);
})(window.NT);
