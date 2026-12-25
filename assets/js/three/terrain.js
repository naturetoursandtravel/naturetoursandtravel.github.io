/* =============================================================================
   Nature Tours and Travels Paro: the 3D map (three.js)
   Bhutan in relief, built from real elevation data (data/dem.js), with roads
   traced along OpenStreetMap (data/geo.js) that draw themselves, place names
   as HTML labels, and a camera that glides from place to place. Visitors can
   drag to look around; on a touch screen a sideways drag turns the map and an
   up-and-down swipe still scrolls the page.

   Loaded on demand by NT.load3D('terrain'), after three.js. Use:
     const map = await NT.Terrain.create(element, {
       routes: [{ id: 'road', places: ['paro', 'thimphu', ...] }],
       labels: ['paro', 'thimphu', { key: 'jomolhari', kind: 'peak' }],
       frame: 'road'                       // a route id, or a list of places
       pad: 1.3                            // optional: more room around what's framed
     });
     map.drive('road')                     // draw the route, camera following
     map.focus('punakha')                  // fly to a place
     map.frame('road')                     // back to the whole route
     map.filterLabels(l => l.month === 3)  // show only some places (labels can carry data)
   Everything is drawn only when something moves, and nothing at all while
   the map is off screen. With reduced motion the camera jumps instead.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, REDUCE, doc, esc } = NT;
  const T = window.THREE;
  const DEG = Math.PI / 180;
  const LAT0 = 27.3, LON0 = 90.2;                          // the middle of the map
  const KM_LAT = 110.57, KM_LON = 111.32 * Math.cos(LAT0 * DEG);
  const EXAG = 2.2;                                         // mountains drawn 2.2 times taller than they are
  const toX = lon => (lon - LON0) * KM_LON;                 // world units are kilometres
  const toZ = lat => -(lat - LAT0) * KM_LAT;                // north is -z
  const fmtM = m => `${Number(m).toLocaleString('en-US')} m`;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // The shaders write colours straight to the screen, so they are read in as they are, not converted to linear
  const colour = hex => new T.Color().setStyle(hex, T.LinearSRGBColorSpace);

  /* ---------------------------------------------------------------------------
     Elevation: decoded once per page (see data/dem.js for the format)
     ------------------------------------------------------------------------ */
  let demPromise = null;
  function loadDEM() {
    if (demPromise) return demPromise;
    const D = AC.DEM;
    demPromise = (async () => {
      const bin = Uint8Array.from(atob(D.data), c => c.charCodeAt(0));
      const stream = new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'));
      const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
      const n = D.w * D.h, q = new Int32Array(n);
      let p = 0;
      for (let k = 0; k < n; k++) {
        let x = 0, shift = 0, b;
        do { b = bytes[p++]; x |= (b & 0x7f) << shift; shift += 7; } while (b & 0x80);
        const r = (x >>> 1) ^ -(x & 1);
        const i = k % D.w;
        const pred = k < D.w ? (i ? q[k - 1] : 0) : (i ? q[k - 1] + q[k - D.w] - q[k - D.w - 1] : q[k - D.w]);
        q[k] = r + pred;
      }
      const m = new Float32Array(n);
      for (let k = 0; k < n; k++) m[k] = q[k] * D.q;
      return m;
    })();
    return demPromise;
  }

  function makeSampler(m) {
    const D = AC.DEM;
    return (lat, lon) => {
      const x = (lon - D.west) / (D.east - D.west) * D.w - .5;
      const y = (D.north - lat) / (D.north - D.south) * D.h - .5;
      const x0 = clamp(Math.floor(x), 0, D.w - 2), y0 = clamp(Math.floor(y), 0, D.h - 2);
      const fx = clamp(x - x0, 0, 1), fy = clamp(y - y0, 0, 1);
      const k = y0 * D.w + x0;
      return m[k] * (1 - fx) * (1 - fy) + m[k + 1] * fx * (1 - fy) + m[k + D.w] * (1 - fx) * fy + m[k + D.w + 1] * fx * fy;
    };
  }

  /* ---------------------------------------------------------------------------
     Roads
     ------------------------------------------------------------------------ */
  function decodePolyline(str) {
    const pts = [];
    let i = 0, lat = 0, lon = 0;
    while (i < str.length) {
      for (let c = 0; c < 2; c++) {
        let b, shift = 0, v = 0;
        do { b = str.charCodeAt(i++) - 63; v |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
        const d = v & 1 ? ~(v >> 1) : v >> 1;
        if (c === 0) lat += d; else lon += d;
      }
      pts.push([lat / 1e5, lon / 1e5]);
    }
    return pts;
  }
  const place = key => AC.GEO.places[key];
  function road(a, b) {
    const S = AC.GEO.segs;
    if (S[`${a}|${b}`]) return decodePolyline(S[`${a}|${b}`]);
    if (S[`${b}|${a}`]) return decodePolyline(S[`${b}|${a}`]).reverse();
    const A = place(a), B = place(b);           // no road between them: a straight line
    return [[A[1], A[2]], [B[1], B[2]]];
  }
  function joinRoads(keys) {
    let out = [];
    for (let i = 0; i < keys.length - 1; i++) {
      const seg = road(keys[i], keys[i + 1]);
      out = out.concat(out.length ? seg.slice(1) : seg);
    }
    return out;
  }
  const kmBetween = (a, b) => Math.hypot((b[1] - a[1]) * KM_LON, (b[0] - a[0]) * KM_LAT);

  /* ---------------------------------------------------------------------------
     Shaders
     ------------------------------------------------------------------------ */
  const TERRAIN_VS = `
    attribute float elev;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying float vElev;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vElev = elev;
      vNormal = normal;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`;
  const TERRAIN_FS = `
    uniform vec3 uLight;
    uniform vec3 uBg;
    uniform float uFogNear;
    uniform float uFogFar;
    uniform vec3 uFocus;
    uniform float uFocusR;
    varying vec3 vWorld;
    varying vec3 vNormal;
    varying float vElev;
    varying vec2 vUv;
    void main() {
      vec3 n = normalize(vNormal);
      float diff = clamp(dot(n, uLight), 0.0, 1.0);
      float slope = 1.0 - n.y;
      float e = vElev;
      // a light relief map: sage valleys, green forest, bare rock, then snow
      vec3 c = mix(vec3(0.86, 0.87, 0.76), vec3(0.64, 0.73, 0.56), smoothstep(150.0, 1800.0, e));
      c = mix(c, vec3(0.45, 0.58, 0.45), smoothstep(1800.0, 3200.0, e));
      c = mix(c, vec3(0.71, 0.69, 0.65), smoothstep(3400.0, 4600.0, e));
      float snowLine = 5050.0 + slope * 1300.0;
      c = mix(c, vec3(0.99, 0.99, 1.0), smoothstep(snowLine - 350.0, snowLine + 350.0, e));
      vec3 col = c * (0.6 + 0.55 * diff);
      float ce = e / 500.0;
      float w = fwidth(ce);
      float line = 1.0 - smoothstep(0.0, 1.4 * w, abs(fract(ce + 0.5) - 0.5));
      col -= vec3(line) * 0.045 * smoothstep(250.0, 700.0, e) * (1.0 - smoothstep(0.06, 0.22, w));
      if (uFocusR > 0.0) {
        float dd = distance(vWorld.xz, uFocus.xz);
        col = mix(col, uBg, 0.55 * smoothstep(uFocusR, uFocusR * 2.8, dd));
      }
      // the edges of the data fade out: widest along the top (north), where the horizon is
      float edge = min(min(smoothstep(0.0, 0.07, vUv.x), smoothstep(0.0, 0.07, 1.0 - vUv.x)), min(smoothstep(0.0, 0.3, vUv.y), smoothstep(0.0, 0.09, 1.0 - vUv.y)));
      float fog = smoothstep(uFogNear, uFogFar, distance(vWorld, cameraPosition));
      col = mix(col, uBg, max(fog, 1.0 - edge));
      gl_FragColor = vec4(col, 1.0);
    }`;
  const ROUTE_VS = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`;
  const ROUTE_FS = `
    uniform vec3 uColor;
    uniform float uProgress;
    uniform float uOpacity;
    uniform float uDash;
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      if (vUv.x > uProgress) discard;
      if (uDash > 0.0 && fract(vUv.x * uDash - uTime * 0.6) > 0.55) discard;
      float head = smoothstep(uProgress - 0.02, uProgress, vUv.x) * step(uProgress, 0.999);
      gl_FragColor = vec4(uColor * (1.0 + head * 0.9), uOpacity);
    }`;
  const POINT_VS = `
    attribute float aKind;
    attribute float aState;
    uniform float uSize;
    varying float vKind;
    varying float vState;
    void main() {
      vKind = aKind;
      vState = aState;
      gl_PointSize = uSize * (aState > 1.5 ? 1.7 : (aKind > 0.5 ? 0.78 : 1.0));
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`;
  const POINT_FS = `
    uniform vec3 uHi;
    varying float vKind;
    varying float vState;
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float r = length(p);
      if (r > 1.0 || vState < 0.5) discard;
      float aa = fwidth(r);
      float disc = 1.0 - smoothstep(0.62 - aa, 0.62, r);
      float ring = (1.0 - smoothstep(1.0 - aa, 1.0, r)) * smoothstep(0.62, 0.64, r);
      vec3 fill = vState > 1.5 ? uHi : (vKind > 0.5 ? vec3(0.70) : vec3(0.96));
      vec3 col = mix(vec3(0.0), fill, disc);
      float a = max(disc, ring * 0.85);
      gl_FragColor = vec4(col, a);
    }`;
  const HEAD_FS = `
    uniform vec3 uColor;
    void main() {
      vec2 p = gl_PointCoord * 2.0 - 1.0;
      float r = length(p);
      if (r > 1.0) discard;
      float core = 1.0 - smoothstep(0.22, 0.32, r);
      float glow = pow(1.0 - r, 2.2) * 0.75;
      gl_FragColor = vec4(mix(uColor, vec3(1.0), core), max(core, glow));
    }`;
  const HEAD_VS = `
    uniform float uSize;
    void main() {
      gl_PointSize = uSize;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`;

  /* ---------------------------------------------------------------------------
     A map
     ------------------------------------------------------------------------ */
  async function create(host, opts = {}) {
    const dem = await loadDEM();
    const heightAt = makeSampler(dem);
    const D = AC.DEM;
    const small = host.clientWidth < 700;
    const lowMem = navigator.deviceMemory && navigator.deviceMemory < 4;
    const step = small || lowMem ? 2 : 1;
    const PR = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2);

    /* renderer and scene */
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(PR);
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = 't3__canvas';
    const scene = new T.Scene();
    const view = Object.assign({ az: 0, el: 36, fov: 30 }, opts.view || {});
    if (small && opts.view && opts.view.elSmall) view.el = opts.view.elSmall; // narrow screens look further down, so the horizon stays out of view
    const cam = new T.PerspectiveCamera(view.fov, 1, .5, 4000);

    /* overlay: labels, hint, reset button and credits */
    const overlay = doc.createElement('div');
    overlay.className = 't3__overlay';
    overlay.innerHTML = `<div class="t3__labels"></div>` +
      (opts.interactive === false ? '' : `<p class="t3__hint" aria-hidden="true">${esc(opts.hint || 'Drag to look around')}</p>` +
        '<button type="button" class="t3__reset" hidden>Reset view</button>') +
      '<p class="t3__credit">Relief: SRTM (NASA) via Mapzen. Roads: © <a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">OpenStreetMap</a> contributors</p>';
    host.append(canvas, overlay);
    const labelBox = overlay.querySelector('.t3__labels');

    /* the terrain */
    const tw = Math.floor((D.w - 1) / step) + 1, th = Math.floor((D.h - 1) / step) + 1;
    const pos = new Float32Array(tw * th * 3), elev = new Float32Array(tw * th), uv = new Float32Array(tw * th * 2);
    for (let j = 0; j < th; j++) {
      for (let i = 0; i < tw; i++) {
        const si = Math.min(i * step, D.w - 1), sj = Math.min(j * step, D.h - 1);
        const lon = D.west + (si + .5) / D.w * (D.east - D.west);
        const lat = D.north - (sj + .5) / D.h * (D.north - D.south);
        const m = dem[sj * D.w + si], k = j * tw + i;
        pos[k * 3] = toX(lon); pos[k * 3 + 1] = m / 1000 * EXAG; pos[k * 3 + 2] = toZ(lat);
        elev[k] = m; uv[k * 2] = i / (tw - 1); uv[k * 2 + 1] = j / (th - 1);
      }
    }
    const idx = new Uint32Array((tw - 1) * (th - 1) * 6);
    let q = 0;
    for (let j = 0; j < th - 1; j++) {
      for (let i = 0; i < tw - 1; i++) {
        const a = j * tw + i, b = a + 1, c = a + tw, d = c + 1;
        idx[q++] = a; idx[q++] = c; idx[q++] = b;
        idx[q++] = b; idx[q++] = c; idx[q++] = d;
      }
    }
    const tGeo = new T.BufferGeometry();
    tGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
    tGeo.setAttribute('elev', new T.BufferAttribute(elev, 1));
    tGeo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    tGeo.setIndex(new T.BufferAttribute(idx, 1));
    tGeo.computeVertexNormals();
    const tUni = {
      uLight: { value: new T.Vector3(-.62, .66, .42).normalize() },
      uBg: { value: new T.Vector3(.957, .965, .976) }, // the frame's colour (#f4f6f9, map3d.css)
      uFogNear: { value: 200 }, uFogFar: { value: 600 },
      uFocus: { value: new T.Vector3() }, uFocusR: { value: 0 }
    };
    const terrain = new T.Mesh(tGeo, new T.ShaderMaterial({ vertexShader: TERRAIN_VS, fragmentShader: TERRAIN_FS, uniforms: tUni }));
    scene.add(terrain);

    const worldAt = (lat, lon, lift = 0) => new T.Vector3(toX(lon), heightAt(lat, lon) / 1000 * EXAG + lift, toZ(lat));
    const DATA = colour(getComputedStyle(doc.documentElement).getPropertyValue('--data').trim() || '#cf7a00');

    /* routes */
    const routes = {};
    const clock = { t: 0 };
    function addRoute(r) {
      let pts3;
      if (r.flight) {
        // a flight comes in from off the map: an arc from r.from ([lat, lon]) to the first place
        const to = place(r.places[0]), a = r.from, b = [to[1], to[2]];
        const A = worldAt(a[0], a[1], 1), B = worldAt(b[0], b[1], .4);
        const H = Math.max(14, kmBetween(a, b) * .16);
        pts3 = [];
        for (let i = 0; i <= 60; i++) {
          const t = i / 60;
          const p = A.clone().lerp(B, t);
          p.y += H * 4 * t * (1 - t);
          pts3.push(p);
        }
      } else {
        const ll = joinRoads(r.places);
        const dense = [];
        for (let i = 0; i < ll.length - 1; i++) {
          const n = Math.max(1, Math.ceil(kmBetween(ll[i], ll[i + 1]) / .5));
          for (let s = 0; s < n; s++) dense.push([ll[i][0] + (ll[i + 1][0] - ll[i][0]) * s / n, ll[i][1] + (ll[i + 1][1] - ll[i][1]) * s / n]);
        }
        dense.push(ll[ll.length - 1]);
        const raw = dense.map(p => heightAt(p[0], p[1]));
        pts3 = dense.map((p, i) => {
          const sm = (raw[Math.max(0, i - 2)] + raw[Math.max(0, i - 1)] + raw[i] + raw[Math.min(raw.length - 1, i + 1)] + raw[Math.min(raw.length - 1, i + 2)]) / 5;
          return new T.Vector3(toX(p[1]), Math.max(sm, raw[i]) / 1000 * EXAG + .32, toZ(p[0]));
        });
      }
      const curve = new T.CatmullRomCurve3(pts3, false, 'centripetal');
      const segs = Math.min(3000, pts3.length * 3);
      const radius = (r.width || 1) * (small ? .42 : .28);
      const color = r.color ? colour(r.color) : DATA.clone();
      const uni = {
        uColor: { value: color }, uProgress: { value: r.progress ?? 1 }, uOpacity: { value: 1 },
        uDash: { value: r.flight ? Math.round(curve.getLength() / 3) : 0 }, uTime: clock
      };
      const geo = new T.TubeGeometry(curve, segs, radius, 8, false);
      const main = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: ROUTE_VS, fragmentShader: ROUTE_FS, uniforms: uni, transparent: true }));
      main.renderOrder = 3;
      // the same line, faint, where a ridge hides it
      const ghostUni = Object.assign({}, uni, { uOpacity: { value: .26 } });
      const ghost = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: ROUTE_VS, fragmentShader: ROUTE_FS, uniforms: ghostUni, transparent: true, depthTest: false, depthWrite: false }));
      ghost.renderOrder = 2;
      const group = new T.Group();
      group.add(ghost, main);
      scene.add(group);
      routes[r.id] = { r, curve, uni, ghostUni, group, geo, pts3, visible: 1 };
    }
    (opts.routes || []).forEach(addRoute);

    /* the moving dot at the head of a route being drawn */
    const headGeo = new T.BufferGeometry();
    headGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(3), 3));
    const head = new T.Points(headGeo, new T.ShaderMaterial({
      vertexShader: HEAD_VS, fragmentShader: HEAD_FS, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uColor: { value: DATA.clone() }, uSize: { value: 26 * PR } }
    }));
    head.renderOrder = 5;
    head.visible = false;
    scene.add(head);

    /* places: a dot each, and an HTML label */
    const KINDS = { town: 0, air: 0, rail: 0, border: 0, sight: 0, pass: 1, peak: 2 };
    const labels = (opts.labels || []).map(l => (typeof l === 'string' ? { key: l } : l)).filter(l => place(l.key)).map((l, i) => {
      const p = place(l.key);
      const kind = l.kind || p[4];
      const el = doc.createElement(l.href ? 'a' : 'span');
      el.className = `t3-l t3-l--${kind}`;
      if (l.href) { el.href = l.href; el.tabIndex = -1; }
      el.innerHTML = `<b>${esc(l.name || p[0])}</b>${l.sub === '' ? '' : `<i>${esc(l.sub || fmtM(p[3]))}</i>`}`;
      labelBox.appendChild(el);
      return { ...l, i, kind, name: p[0], el, pos: worldAt(p[1], p[2], .45), w: 0, h: 0, shown: false, pri: l.pri ?? (kind === 'peak' ? 1 : kind === 'pass' ? 2 : 3) };
    });
    const ptPos = new Float32Array(labels.length * 3), ptKind = new Float32Array(labels.length), ptState = new Float32Array(labels.length);
    labels.forEach((l, i) => {
      ptPos.set([l.pos.x, l.pos.y, l.pos.z], i * 3);
      ptKind[i] = KINDS[l.kind] === undefined ? 0 : Math.min(1, KINDS[l.kind]);
      ptState[i] = l.kind === 'peak' ? 0 : 1;
    });
    const ptGeo = new T.BufferGeometry();
    ptGeo.setAttribute('position', new T.BufferAttribute(ptPos, 3));
    ptGeo.setAttribute('aKind', new T.BufferAttribute(ptKind, 1));
    ptGeo.setAttribute('aState', new T.BufferAttribute(ptState, 1));
    const points = new T.Points(ptGeo, new T.ShaderMaterial({
      vertexShader: POINT_VS, fragmentShader: POINT_FS, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uSize: { value: 13 * PR }, uHi: { value: DATA.clone() } }
    }));
    points.renderOrder = 4;
    scene.add(points);

    /* ---- camera ---- */
    const cur = { x: 0, y: 0, z: 0, d: 300, az: view.az, el: view.el };
    const goal = { ...cur };
    const base = { az: view.az, el: view.el };
    let framed = null; // what to frame again after a resize
    let framePad; // and with how much room around it
    function applyCamera() {
      const e = cur.el * DEG, a = cur.az * DEG;
      cam.position.set(cur.x + cur.d * Math.cos(e) * Math.sin(a), cur.y + cur.d * Math.sin(e), cur.z + cur.d * Math.cos(e) * Math.cos(a));
      cam.lookAt(cur.x, cur.y, cur.z);
      tUni.uFogNear.value = cur.d * .85;
      tUni.uFogFar.value = cur.d * 2.3;
    }
    function stepCamera(dt) {
      const k = 1 - Math.exp(-dt * 2.8);
      let moving = false;
      ['x', 'y', 'z', 'd', 'el'].forEach(key => {
        const diff = goal[key] - cur[key];
        if (Math.abs(diff) > (key === 'd' ? .02 : .005)) { cur[key] += diff * k; moving = true; } else cur[key] = goal[key];
      });
      const da = ((goal.az - cur.az + 540) % 360) - 180;
      if (Math.abs(da) > .02) { cur.az += da * k; moving = true; } else cur.az = goal.az;
      applyCamera();
      return moving;
    }
    function jump() { Object.assign(cur, goal); applyCamera(); }

    // the distance at which a box of points fills the view
    function fitPoints(list, pad = 1.18) {
      const box = new T.Box3().setFromPoints(list);
      const c = box.getCenter(new T.Vector3());
      const size = box.getSize(new T.Vector3());
      const e = goal.el * DEG;
      const tanV = Math.tan(cam.fov * DEG / 2), tanH = tanV * cam.aspect;
      const az = goal.az * DEG;
      // width across the view and depth along it, at the current heading
      const across = Math.abs(size.x * Math.cos(az)) + Math.abs(size.z * Math.sin(az));
      const along = Math.abs(size.x * Math.sin(az)) + Math.abs(size.z * Math.cos(az));
      const halfH = (along * Math.sin(e) + size.y * Math.cos(e)) / 2;
      const d = Math.max(across / 2 / tanH, halfH / tanV) * pad + along * Math.cos(e) / 2 * .2;
      return { x: c.x, y: c.y, z: c.z, d: clamp(d, 12, 900) };
    }
    const keyPoints = what => {
      if (Array.isArray(what)) return what.map(k => place(k)).filter(Boolean).map(p => worldAt(p[1], p[2]));
      if (routes[what]) return routes[what].pts3;
      return labels.map(l => l.pos);
    };

    function frame(what, o = {}) {
      framed = what;
      framePad = o.pad;
      const pts = keyPoints(what);
      if (!pts.length) return;
      if (!o.keepView) { goal.az = base.az; goal.el = base.el; }
      Object.assign(goal, fitPoints(pts, framePad));
      tUni.uFocusR.value = 0;
      setHighlight(null);
      if (o.instant || REDUCE) jump();
      invalidate();
    }
    function focus(key, o = {}) {
      const p = place(key);
      if (!p) return;
      framed = null;
      const w = worldAt(p[1], p[2]);
      Object.assign(goal, { x: w.x, y: w.y, z: w.z, d: o.d || 46 });
      if (!o.keepView) { goal.az = base.az + (o.az || 0); goal.el = o.el || base.el + 6; }
      tUni.uFocus.value.copy(w);
      tUni.uFocusR.value = o.spot === false ? 0 : (o.d || 46) * .32;
      setHighlight(key);
      if (o.instant || REDUCE) jump();
      invalidate();
    }

    /* ---- routes: progress, drive, show ---- */
    function setProgress(id, p) {
      const R = routes[id];
      if (!R) return;
      R.uni.uProgress.value = p;
      invalidate();
    }
    const tweens = [];
    function tween(ms, fn, done) {
      tweens.push({ start: performance.now(), ms, fn, done });
      invalidate();
    }
    function drive(id, o = {}) {
      const R = routes[id];
      if (!R) return;
      if (REDUCE) { setProgress(id, 1); if (o.onDone) o.onDone(); return; }
      const ms = o.ms || 5200;
      tween(ms, t => {
        const p = ease(t);
        R.uni.uProgress.value = p;
        const pt = R.curve.getPointAt(clamp(p, .0001, 1));
        if (o.head !== false) {
          head.geometry.attributes.position.setXYZ(0, pt.x, pt.y, pt.z);
          head.geometry.attributes.position.needsUpdate = true;
          head.visible = t < 1;
        }
        if (o.follow !== false) Object.assign(goal, { x: pt.x, y: pt.y, z: pt.z, d: o.d || 62 });
      }, () => { if (o.head !== false) head.visible = false; if (o.onDone) o.onDone(); });
    }
    function showRoute(id, on) {
      const R = routes[id];
      if (!R) return;
      R.group.visible = true;
      const from = R.uni.uOpacity.value, to = on ? 1 : 0;
      if (REDUCE) { R.uni.uOpacity.value = to; R.ghostUni.uOpacity.value = to * .26; R.group.visible = on; invalidate(); return; }
      tween(450, t => {
        R.uni.uOpacity.value = from + (to - from) * t;
        R.ghostUni.uOpacity.value = R.uni.uOpacity.value * .26;
      }, () => { R.group.visible = on; });
    }

    /* ---- labels ---- */
    let hlKey = null;
    function setHighlight(key) {
      hlKey = key;
      labels.forEach((l, i) => {
        l.el.classList.toggle('is-hl', l.key === key);
        ptState[i] = l.off || l.kind === 'peak' ? 0 : l.key === key ? 2 : 1;
      });
      ptGeo.attributes.aState.needsUpdate = true;
    }
    // show only the places for which fn(label) is true (no fn: all of them)
    function filterLabels(fn) {
      labels.forEach(l => { l.off = fn ? !fn(l) : false; });
      setHighlight(hlKey);
      invalidate();
    }
    const v = new T.Vector3();
    let W = 1, H = 1;
    function placeLabels() {
      const placed = [];
      const order = labels.slice().sort((a, b) => (b.key === hlKey) - (a.key === hlKey) || b.pri - a.pri);
      for (const l of order) {
        v.copy(l.pos).project(cam);
        let ok = !l.off && v.z < 1 && v.x > -1.05 && v.x < 1.05 && v.y > -1.05 && v.y < 1.1;
        const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
        let cx = x, below = false;
        if (ok) {
          if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
          // keep the name inside the map, even when its place is near the edge
          cx = clamp(x, l.w / 2 + 6, W - l.w / 2 - 6);
          const hit = b => placed.some(p => b[0] < p[2] && b[2] > p[0] && b[1] < p[3] && b[3] > p[1]);
          const above = [cx - l.w / 2, y - l.h - 12, cx + l.w / 2, y - 8];
          const under = [cx - l.w / 2, y + 8, cx + l.w / 2, y + l.h + 12];
          // above the dot; if another name is there, below it; if both are taken, not at all
          if (!hit(above)) placed.push(above);
          else if (y + l.h + 12 < H && !hit(under)) { placed.push(under); below = true; }
          else ok = false;
        }
        if (ok) {
          l.el.style.transform = `translate3d(${cx.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          if (below !== !!l.below) { l.el.classList.toggle('is-below', below); l.below = below; }
        }
        if (ok !== l.shown) { l.el.classList.toggle('is-on', ok); l.shown = ok; }
      }
    }

    /* ---- drawing ---- */
    let raf = 0, last = 0, visible = true, alive = true, wantsTime = false;
    function loop(now) {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(.05, (now - last) / 1000 || .016);
      last = now;
      clock.value = now / 1000;
      let busy = false;
      for (let i = tweens.length - 1; i >= 0; i--) {
        const tw = tweens[i];
        const t = Math.min(1, (now - tw.start) / tw.ms);
        tw.fn(t);
        if (t >= 1) { tweens.splice(i, 1); if (tw.done) tw.done(); } else busy = true;
      }
      if (stepCamera(dt)) busy = true;
      renderer.render(scene, cam);
      placeLabels();
      if ((busy || wantsTime) && visible) raf = requestAnimationFrame(loop);
    }
    function invalidate() {
      if (!raf && visible && alive) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }
    wantsTime = (opts.routes || []).some(r => r.flight) && !REDUCE; // dashes that move

    function resize() {
      W = host.clientWidth; H = host.clientHeight;
      if (!W || !H) return;
      renderer.setSize(W, H, false);
      cam.aspect = W / H;
      cam.updateProjectionMatrix();
      labels.forEach(l => { l.w = 0; });
      if (framed !== null) Object.assign(goal, fitPoints(keyPoints(framed), framePad)), jump();
      invalidate();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(entries => {
      visible = entries.some(e => e.isIntersecting);
      if (visible) invalidate();
    }, { rootMargin: '100px 0px' });
    io.observe(host);

    /* ---- dragging ---- */
    const hint = overlay.querySelector('.t3__hint');
    const reset = overlay.querySelector('.t3__reset');
    let drag = null;
    if (opts.interactive !== false) {
      host.classList.add('is-interactive');
      canvas.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, id: e.pointerId, touch: e.pointerType === 'touch', moved: false };
      });
      canvas.addEventListener('pointermove', e => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        if (!drag.moved) {
          drag.moved = true;
          try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* already released */ }
          host.classList.add('is-dragging');
          if (hint) hint.classList.add('is-gone');
          if (reset) reset.hidden = false;
        }
        drag.x = e.clientX; drag.y = e.clientY;
        goal.az = (goal.az - dx * .32 + 360) % 360;
        if (!drag.touch) goal.el = clamp(goal.el + dy * .18, 14, 80);
        if (REDUCE) jump();
        invalidate();
      });
      const end = e => {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        drag = null;
        host.classList.remove('is-dragging');
      };
      canvas.addEventListener('pointerup', end);
      canvas.addEventListener('pointercancel', end);
      canvas.addEventListener('lostpointercapture', end);
      if (reset) reset.addEventListener('click', () => {
        goal.az = base.az; goal.el = base.el;
        reset.hidden = true;
        if (framed !== null) frame(framed, { keepView: true, pad: framePad });
        if (REDUCE) jump();
        invalidate();
      });
      if (hint) setTimeout(() => hint.classList.add('is-gone'), 9000);
    }

    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      alive = false;
      if (opts.onLost) opts.onLost();
    });

    resize();
    if (opts.frame !== undefined) frame(opts.frame, { instant: true, pad: opts.pad });
    else frame(null, { instant: true });
    host.classList.add('is-ready');

    function dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
      canvas.remove();
      overlay.remove();
      host.classList.remove('is-ready', 'is-interactive');
    }

    return {
      frame, focus, drive, setProgress, showRoute, filterLabels, dispose, invalidate,
      highlight: key => { setHighlight(key); invalidate(); },
      get view() { return { ...goal }; },
      setView(o) { Object.assign(base, o); Object.assign(goal, o); invalidate(); },
      routes
    };
  }

  NT.Terrain = { create };
})(window.NT);
