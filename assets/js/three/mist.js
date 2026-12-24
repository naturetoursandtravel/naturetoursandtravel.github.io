/* =============================================================================
   Nature Tours and Travels Paro: morning mist over the hero photo (three.js)
   Two layers of soft noise drifting across the lower part of the Tiger's Nest
   photo, as the valley cloud does on a spring morning. The layers shift a
   little with the pointer, the nearer one more, which gives the photo depth.
   Drawn at low resolution (mist is soft), about 30 times a second, and only
   while the hero is on screen. Not used with reduced motion.
   Loaded on demand by NT.load3D('mist') from components/hero-mist.js.
   ========================================================================== */
(function (NT) {
  'use strict';

  const T = window.THREE;
  const VS = `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
  const FS = `
    uniform float uTime;
    uniform vec2 uRes;
    uniform vec2 uPtr;
    uniform float uFade;
    varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; }
      return v;
    }
    void main() {
      vec2 uv = vUv;
      vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
      float t = uTime;
      float far = fbm(p * 1.4 + vec2(t * 0.016, t * 0.003) + uPtr * 0.035);
      float near = fbm(p * 2.6 + vec2(t * 0.03, -t * 0.005) + uPtr * 0.09 + far * 0.7);
      float m = smoothstep(0.46, 0.9, far * 0.55 + near * 0.6);
      float band = (1.0 - smoothstep(0.18, 0.78, uv.y)) * (0.35 + 0.65 * smoothstep(0.0, 0.22, uv.y));
      float a = m * band * 0.34 * uFade;
      gl_FragColor = vec4(vec3(0.93, 0.95, 0.98) * a, a);
    }`;

  function create(host, before) {
    const renderer = new T.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(.5);
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = 'hero__mist';
    canvas.setAttribute('aria-hidden', 'true');
    host.insertBefore(canvas, before || null);
    const scene = new T.Scene();
    const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uni = { uTime: { value: 0 }, uRes: { value: new T.Vector2(1, 1) }, uPtr: { value: new T.Vector2() }, uFade: { value: 0 } };
    scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: uni, transparent: true, depthTest: false })));

    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      uni.uRes.value.set(w, h);
    }
    let raf = 0, visible = true, last = 0, born = performance.now();
    function loop(now) {
      raf = 0;
      if (now - last >= 32) {          // about 30 frames a second is plenty for mist
        last = now;
        ptr.x += (ptr.tx - ptr.x) * .06;
        ptr.y += (ptr.ty - ptr.y) * .06;
        uni.uPtr.value.set(ptr.x, ptr.y);
        uni.uTime.value = now / 1000;
        uni.uFade.value = Math.min(1, (now - born) / 2500);
        renderer.render(scene, cam);
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    }
    const start = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
    new ResizeObserver(resize).observe(host);
    new IntersectionObserver(entries => { visible = entries.some(e => e.isIntersecting); start(); }).observe(host);
    document.addEventListener('visibilitychange', start);
    addEventListener('pointermove', e => {
      ptr.tx = e.clientX / innerWidth - .5;
      ptr.ty = e.clientY / innerHeight - .5;
    }, { passive: true });
    resize();
    start();
  }

  NT.Mist = { create };
})(window.NT);
