/* =============================================================================
   Nature Tours and Travels Paro: a small 3D map of one place
   <div class="pmap" data-map-route="paro,thimphu,dochula" data-map-focus="dochula"
        data-map-frame="paro,taktsang" data-map-label="Druk Wangyel Tshechu"
        data-map-pad="1.4">  (pad: optional, more room around the frame)
   The road from Paro draws itself when the map comes into view, then the
   place is picked out. Used on the festival pages. Where the browser can't
   draw 3D, the element stays hidden (it repeats what the page says in words).
   ========================================================================== */
(function (NT) {
  'use strict';

  const { REDUCE, esc, $$, whenNear, whenVisible } = NT;

  function initPlaceMaps() {
    const hosts = $$('.pmap');
    if (!hosts.length || !NT.can3D()) return;
    hosts.forEach(host => {
      const route = (host.dataset.mapRoute || '').split(',').filter(Boolean);
      const focus = host.dataset.mapFocus;
      const around = (host.dataset.mapFrame || '').split(',').filter(Boolean);
      const label = host.dataset.mapLabel;
      const pad = +host.dataset.mapPad || undefined;
      host.classList.add('t3');
      if (label) host.innerHTML = `<p class="t3__badge">${esc(label)}</p>`;
      const fail = err => {
        console.warn('[Nature Tours] 3D map not shown:', err && err.message);
        host.classList.remove('t3');
        host.innerHTML = '';
      };
      whenNear(host, async () => {
        let map;
        const keys = [...new Set(route.concat(around).filter(k => k !== 'paroairport'))];
        const long = route.length > 2;
        try {
          await NT.load3D('terrain');
          map = await NT.Terrain.create(host, {
            routes: route.length > 1 ? [{ id: 'r', places: route, progress: REDUCE || !long ? 1 : 0 }] : [],
            labels: keys.map(k => (k === focus ? { key: k, pri: 9 } : k)),
            frame: around.length ? around : long ? 'r' : keys,
            pad,
            view: { az: 0, el: 44, elSmall: 58 },
            onLost: () => fail(new Error('WebGL context lost'))
          });
        } catch (err) { fail(err); return; }
        host.__map = map;
        const done = () => { map.frame(around.length ? around : long ? 'r' : keys, { pad }); setTimeout(() => map.highlight(focus), 500); };
        whenVisible(host, () => {
          if (long && !REDUCE) map.drive('r', { ms: 2600 + route.length * 650, d: 70, onDone: done });
          else done();
        }, .5);
      });
    });
  }

  NT.register('placeMap', initPlaceMaps);
})(window.NT);
