/* =============================================================================
   Nature Tours and Travels Paro: prayer flags along the top of the footer
   (three.js). A string of lungta in the usual order, blue, white, red, green
   and yellow (sky, wind, fire, water and earth), moving in a breeze. Moving
   the pointer across them sends a gust along the string, and scrolling the
   page stirs them. They are drawn only while on screen; with reduced motion
   they hang still. Loaded on demand by NT.load3D('flags') from core/site.js.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { REDUCE } = NT;
  const T = window.THREE;
  const COLOURS = ['#2f6ea8', '#f3ecdf', '#c8402a', '#2e8b57', '#f0a63a']; // the --flags palette in base.css
  const PX = 40;                         // CSS pixels per world unit
  const FW = .9, FH = 1.15, GAP = .26;   // a flag: 36 x 46 px, 10 px apart

  const VS = `
    attribute vec3 aOffset;
    attribute float aSlope;
    attribute vec3 aColor;
    attribute float aPhase;
    uniform float uTime;
    uniform float uWind;
    uniform vec2 uGust;
    varying vec3 vColor;
    varying float vShade;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 p = position;
      float s = clamp(-p.y / ${FH.toFixed(2)}, 0.0, 1.0);
      float g = uGust.y * exp(-pow((aOffset.x - uGust.x) / 2.6, 2.0));
      float w = uWind + g;
      float t = uTime * (1.0 + w * 0.9) + aPhase;
      float ph = p.x * 3.2 - t * 2.4;
      float wave = sin(ph) * 0.55 + sin(p.x * 5.3 - t * 3.6 + s * 1.7) * 0.22;
      p.z += wave * s * (0.10 + w * 0.42);
      p.x += s * w * 0.18 + sin(t * 0.8 + aPhase) * 0.03 * s;
      p.y += s * w * 0.16;
      vShade = 0.84 + 0.16 * cos(ph) * s * (0.5 + w) + 0.06 * (1.0 - s);
      p.y += p.x * aSlope;
      vColor = aColor;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p + aOffset, 1.0);
    }`;
  const FS = `
    varying vec3 vColor;
    varying float vShade;
    varying vec2 vUv;
    void main() {
      float edge = 0.94 + 0.06 * smoothstep(0.0, 0.06, min(vUv.x, 1.0 - vUv.x));
      gl_FragColor = vec4(vColor * clamp(vShade, 0.0, 1.05) * edge, 1.0);
    }`;

  function create(host) {
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = 'footer__flags-canvas';
    host.appendChild(canvas);
    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(20, 1, .1, 200);

    const plane = new T.PlaneGeometry(FW, FH, 14, 8);
    plane.translate(FW / 2, -FH / 2, 0);
    const geo = new T.InstancedBufferGeometry();
    geo.index = plane.index;
    geo.setAttribute('position', plane.getAttribute('position'));
    geo.setAttribute('uv', plane.getAttribute('uv'));
    const uni = { uTime: { value: 0 }, uWind: { value: .35 }, uGust: { value: new T.Vector2(0, 0) } };
    const mesh = new T.Mesh(geo, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: uni, side: T.DoubleSide }));
    mesh.frustumCulled = false;
    scene.add(mesh);
    const lineGeo = new T.BufferGeometry();
    const line = new T.Line(lineGeo, new T.LineBasicMaterial({ color: 0x8e8e93 }));
    scene.add(line);

    let W = 0, H = 0, viewW = 1;
    const curveY = (x, top, sag) => top - sag + sag * Math.pow(2 * x / viewW, 2);
    function layout() {
      W = host.clientWidth; H = host.clientHeight;
      if (!W || !H) return;
      renderer.setSize(W, H, false);
      cam.aspect = W / H;
      const viewH = H / PX;
      viewW = W / PX;
      cam.position.set(0, 0, viewH / 2 / Math.tan(10 * Math.PI / 180));
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
      const top = viewH / 2 - .25, sag = Math.min(.9, viewW * .02);
      const n = Math.floor((viewW - GAP) / (FW + GAP));
      const x0 = -((n * (FW + GAP)) - GAP) / 2;
      const off = new Float32Array(n * 3), slope = new Float32Array(n), col = new Float32Array(n * 3), phase = new Float32Array(n);
      const c = new T.Color();
      for (let i = 0; i < n; i++) {
        const x = x0 + i * (FW + GAP);
        off.set([x, curveY(x, top, sag), 0], i * 3);
        slope[i] = sag * 8 * (x + FW / 2) / (viewW * viewW);
        c.setStyle(COLOURS[i % 5], T.LinearSRGBColorSpace);
        col.set([c.r, c.g, c.b], i * 3);
        phase[i] = i * .55 + Math.sin(i * 12.9898) * .8;
      }
      geo.setAttribute('aOffset', new T.InstancedBufferAttribute(off, 3));
      geo.setAttribute('aSlope', new T.InstancedBufferAttribute(slope, 1));
      geo.setAttribute('aColor', new T.InstancedBufferAttribute(col, 3));
      geo.setAttribute('aPhase', new T.InstancedBufferAttribute(phase, 1));
      geo.instanceCount = n;
      const pts = [];
      for (let i = 0; i <= 64; i++) { const x = -viewW / 2 + viewW * i / 64; pts.push(x, curveY(x, top, sag), 0); }
      lineGeo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      render(performance.now());
    }

    let raf = 0, visible = false, last = 0, gust = 0, gustX = 0, wind = .35, boost = 0, lastY = scrollY;
    function render(now) {
      uni.uTime.value = REDUCE ? 2 : now / 1000;
      renderer.render(scene, cam);
    }
    function loop(now) {
      raf = 0;
      const dt = Math.min(.05, (now - last) / 1000 || .016);
      last = now;
      gust *= Math.exp(-dt * 1.4);
      boost *= Math.exp(-dt * 1.1);
      uni.uWind.value = wind + boost;
      uni.uGust.value.set(gustX, gust);
      render(now);
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    }
    const start = () => { if (!raf && visible && !REDUCE) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const io = new IntersectionObserver(entries => {
      visible = entries.some(e => e.isIntersecting);
      if (visible) { if (REDUCE) render(0); else start(); }
    });
    io.observe(host);
    const ro = new ResizeObserver(layout);
    ro.observe(host);
    document.addEventListener('visibilitychange', start);

    if (!REDUCE) {
      const footer = host.closest('footer') || host;
      footer.addEventListener('pointermove', e => {
        const r = host.getBoundingClientRect();
        gustX = (e.clientX - r.left) / PX - viewW / 2;
        gust = Math.min(1.6, gust + Math.min(Math.abs(e.movementX || 0), 40) * .03);
      }, { passive: true });
      addEventListener('scroll', () => {
        if (!visible) { lastY = scrollY; return; }
        boost = Math.min(1.2, boost + Math.abs(scrollY - lastY) * .004);
        lastY = scrollY;
      }, { passive: true });
    }
    host.classList.add('is-ready');
  }

  NT.Flags = { create };
})(window.NT);
