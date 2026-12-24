/* =============================================================================
   Nature Tours and Travels Paro: the road east in 3D (home page)
   Where the browser can draw it, the altitude profile is replaced by Bhutan in
   relief: the road from Paro to Bumthang draws itself across the mountains the
   first time the map comes into view, with the camera following it. Pointing
   at a stop below (or tabbing to it) flies there; on a touch screen, swiping
   the row of stops does. Visitors can drag the map to look around.
   If the 3D map can't be shown, the altitude profile (road-teaser.js) stays.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { REDUCE, doc, $, $$, whenNear, whenVisible, debounce } = NT;
  const STOPS = ['paro', 'thimphu', 'dochula', 'punakha', 'phobjikha', 'trongsa', 'bumthang'];
  const ROAD = ['paro', 'thimphu', 'dochula', 'punakha', 'wangdue', 'phobjikha', 'trongsa', 'bumthang'];

  function initRoad3D() {
    const sec = $('#road');
    if (!sec || !NT.can3D()) return;
    const chart = $('.road__chart', sec);
    const host = doc.createElement('div');
    host.className = 't3 road__map';
    host.setAttribute('aria-hidden', 'true'); // the stops below give the same in words
    host.innerHTML = '<p class="t3__badge">Paro to Bumthang by road</p>';
    chart.parentNode.insertBefore(host, chart);
    sec.classList.add('has-3d');

    const fail = err => {
      console.warn('[Nature Tours] 3D map not shown:', err && err.message);
      host.remove();
      sec.classList.remove('has-3d');
      NT.measureAll();
    };

    whenNear(sec, async () => {
      let map;
      try {
        await NT.load3D('terrain');
        map = await NT.Terrain.create(host, {
          routes: [{ id: 'road', places: ROAD, progress: REDUCE ? 1 : 0 }],
          // the two big peaks only where there's room for their names
          labels: STOPS.concat(['pelela', 'yotongla'], host.clientWidth > 700 ? [{ key: 'jomolhari', kind: 'peak' }, { key: 'gangkhar', kind: 'peak' }] : []),
          frame: 'road',
          view: { az: 0, el: 42, elSmall: 58 },
          onLost: () => fail(new Error('WebGL context lost'))
        });
      } catch (err) { fail(err); return; }
      host.__map = map; // for tests and the browser console

      let driven = REDUCE;
      whenVisible(host, () => {
        if (driven) return;
        driven = true;
        map.drive('road', { ms: 7000, d: 78, onDone: () => map.frame('road') });
      }, .5);

      // the stops below the map
      const cards = $$('.rstop', sec);
      let back = 0;
      const go = i => { clearTimeout(back); if (driven) map.focus(STOPS[i], { d: 40 }); };
      const leave = () => { clearTimeout(back); back = setTimeout(() => map.frame('road'), 650); };
      cards.forEach((card, i) => {
        card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') go(i); });
        card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leave(); });
        card.addEventListener('focusin', () => go(i));
        card.addEventListener('focusout', leave);
      });

      // touch screens: the stop swiped into place, once the row has been swiped
      const rail = $('.road__rail', sec);
      if (rail && matchMedia('(hover: none)').matches) {
        rail.addEventListener('scroll', debounce(() => {
          const left = rail.getBoundingClientRect().left + parseFloat(getComputedStyle(rail).scrollPaddingLeft || 0);
          let best = 0, bestD = Infinity;
          cards.forEach((c, i) => { const d = Math.abs(c.getBoundingClientRect().left - left); if (d < bestD) { bestD = d; best = i; } });
          go(best);
        }, 140), { passive: true });
      }
    });
  }

  NT.register('road3d', initRoad3D);
})(window.NT);
