/* =============================================================================
   Nature Tours and Travels Paro: mist over the hero photo (home page)
   Loads three.js and three/mist.js once the page has loaded and the browser
   is idle, so the photo itself is never held up. Not used with reduced motion,
   on browsers without WebGL 2, or for visitors saving data.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { doc, $ } = NT;
  const idle = fn => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 800));

  NT.register('heroMist', () => {
    const media = $('.hero__media');
    if (!media || NT.REDUCE || !NT.can3D()) return;
    const go = () => NT.load3D('mist')
      .then(() => NT.Mist.create(media, $('.hero__shade', media)))
      .catch(err => console.warn('[Nature Tours] mist:', err.message));
    if (doc.readyState === 'complete') idle(go);
    else addEventListener('load', () => idle(go), { once: true });
  });
})(window.NT);
