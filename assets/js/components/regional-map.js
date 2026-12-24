/* =============================================================================
   Nature Tours and Travels Paro: getting here from India and Bangladesh, in 3D
   On the regional pages (English, Hindi, Bengali). The roads from Bagdogra,
   New Jalpaiguri, Hasimara and the Changrabandha land port to the border at
   Phuentsholing, and on up to Thimphu and Paro, draw themselves; "By air"
   swaps them for flights curving in to Paro. Each route in the list beside
   the map flies the camera to where it starts.
   The text beside the map says the same in words; without 3D it stays alone.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, REDUCE, $, $$, whenNear, whenVisible } = NT;
  const PARO = [27.4032, 89.4246];
  // Flights come in from beyond the map: a point on the way to each city, inside the relief
  const CITIES = { delhi: [28.56, 77.1], kolkata: [22.65, 88.45], guwahati: [26.11, 91.59], dhaka: [23.84, 90.4], kathmandu: [27.7, 85.36] };
  const ROADS = {
    bagdogra: ['bagdogra', 'phuentsholing'],
    njp: ['njp', 'phuentsholing'],
    hasimara: ['hasimara', 'phuentsholing'],
    changrabandha: ['changrabandha', 'phuentsholing'],
    up: ['phuentsholing', 'thimphu', 'paro']
  };
  const ROAD_FRAME = ['bagdogra', 'changrabandha', 'hasimara', 'phuentsholing', 'thimphu', 'paro'];

  // Kathmandu's true bearing puts its label on top of Delhi's, so it starts a little further north
  const EDGE = { kathmandu: [28.15, 88.45] };
  const AIR_FRAME = Object.keys(CITIES).map(k => `x-${k}`).concat('paro');

  function edgePoint(to) {
    const D = AC.DEM;
    const k = Math.cos(27.4 * Math.PI / 180);
    let dy = to[0] - PARO[0], dx = (to[1] - PARO[1]) * k;
    const len = Math.hypot(dx, dy) || 1;
    const r = 1.1; // degrees from Paro
    let lat = PARO[0] + dy / len * r, lon = PARO[1] + dx / len * r / k;
    lat = Math.min(D.north - .12, Math.max(D.south + .12, lat));
    lon = Math.min(D.east - .12, Math.max(D.west + .12, lon));
    return [lat, lon];
  }

  function initRegionalMap() {
    const host = $('[data-rmap]');
    if (!host || !NT.can3D()) return;
    const sec = host.closest('section');
    const names = JSON.parse(host.dataset.names || '{}'); // city names in the page's language
    const tabs = $$('[data-rmode]', sec);
    host.classList.add('t3');
    sec.classList.add('has-3d');
    const fail = err => {
      console.warn('[Nature Tours] 3D map not shown:', err && err.message);
      host.classList.remove('t3');
      host.innerHTML = '';
      sec.classList.remove('has-3d');
    };

    whenNear(host, async () => {
      let map;
      try {
        await NT.load3D('terrain');
        // the flights' starting points, as places the map can label
        Object.entries(CITIES).forEach(([k, c]) => {
          const [lat, lon] = EDGE[k] || edgePoint(c);
          AC.GEO.places[`x-${k}`] = [names[k] || k, lat, lon, 0, 'air'];
        });
        const routes = Object.entries(ROADS).map(([id, places]) => ({ id, places, progress: REDUCE ? 1 : 0, width: id === 'up' ? 1.2 : 1 }))
          .concat(Object.keys(CITIES).map(k => ({ id: `f-${k}`, flight: true, from: AC.GEO.places[`x-${k}`].slice(1, 3), places: ['paroairport'], color: '#ffd2c9', width: .8 })));
        const sub = names.flights || 'Flights to Paro';
        map = await NT.Terrain.create(host, {
          routes,
          labels: [
            { key: 'phuentsholing', pri: 8 }, { key: 'thimphu', pri: 6 }, { key: 'paro', pri: 7 },
            { key: 'bagdogra', pri: 5 }, { key: 'njp', pri: 4 }, { key: 'hasimara', pri: 4 }, { key: 'changrabandha', pri: 5 },
            { key: 'gelephu', pri: 2 }, { key: 'samdrupjongkhar', pri: 2 }
          ].map(l => Object.assign(l, names[l.key] ? { name: names[l.key] } : {}))
            .concat(Object.keys(CITIES).map(k => ({ key: `x-${k}`, sub, pri: 3, air: true }))),
          frame: ROAD_FRAME,
          view: { az: 0, el: 46, elSmall: 60 },
          hint: names.hint,
          onLost: () => fail(new Error('WebGL context lost'))
        });
      } catch (err) { fail(err); return; }
      host.__map = map;

      const flights = Object.keys(map.routes).filter(id => id.startsWith('f-'));
      let mode = 'road';
      function setMode(m, first) {
        mode = m;
        tabs.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.rmode === m)));
        Object.keys(ROADS).forEach(id => map.showRoute(id, m === 'road'));
        flights.forEach(id => map.showRoute(id, m === 'air'));
        map.filterLabels(l => (m === 'air' ? l.air || l.key === 'paro' : !l.air));
        if (!first) map.frame(m === 'air' ? AIR_FRAME : ROAD_FRAME, { pad: m === 'air' ? 1.4 : undefined });
      }
      setMode('road', true);
      tabs.forEach(t => t.addEventListener('click', () => setMode(t.dataset.rmode)));

      // draw the roads the first time the map is in view
      whenVisible(host, () => {
        if (REDUCE) return;
        ['bagdogra', 'njp', 'hasimara', 'changrabandha'].forEach(id => map.drive(id, { ms: 2600, follow: false, head: false }));
        setTimeout(() => map.drive('up', { ms: 3200, follow: false }), 2400);
      }, .45);

      // the routes in the list: fly to where each starts
      $$('[data-rfocus]', sec).forEach(el => {
        const go = () => {
          const want = el.dataset.rmodeFor || 'road';
          if (want !== mode) setMode(want);
          map.focus(el.dataset.rfocus, { d: el.dataset.rd ? +el.dataset.rd : 70 });
        };
        el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') go(); });
        el.addEventListener('focusin', go);
        el.addEventListener('click', go);
      });
    });
  }

  NT.register('regionalMap', initRegionalMap);
})(window.NT);
