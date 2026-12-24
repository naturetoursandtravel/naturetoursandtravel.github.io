/* =============================================================================
   Nature Tours and Travels Paro: home page hero
   The photo grows from a card to full screen as you scroll.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { REDUCE, $, clamp, easeInOutCubic, addScene } = NT;

  /* ---------------------------------------------------------------------------
     Hero: the photo starts as a card under the headline and grows to full
     bleed as you scroll, then a caption fades in.
     ------------------------------------------------------------------------ */
  function initHero() {
    const hero = $('.hero');
    if (!hero || REDUCE) return;
    const sticky = $('.hero__sticky', hero);
    const media = $('.hero__media', hero);
    const img = $('.hero__media img', hero);
    const intro = $('.hero__intro', hero);
    const cap = $('.hero__caption', hero);
    const shade = $('.hero__shade', hero);
    let top = 0, range = 1, cardTop = 0, side = 0, bottom = 0, last = -1;

    addScene(hero, {
      measure() {
        top = hero.offsetTop;
        const sh = sticky.offsetHeight;
        const w = sticky.offsetWidth;
        range = Math.max(1, hero.offsetHeight - sh);
        cardTop = Math.min(intro.offsetTop + intro.offsetHeight + (w < 735 ? 28 : 44), sh * .72);
        side = w < 735 ? 16 : Math.max(24, (w - Math.min(w * .9, 1360)) / 2);
        bottom = w < 735 ? 16 : 24;
        last = -1;
        this.update(scrollY);
      },
      update(y) {
        const p = clamp((y - top) / range, 0, 1);
        if (p === last) return;
        last = p;
        const e = easeInOutCubic(clamp(p / .72, 0, 1));
        const inv = 1 - e;
        media.style.clipPath = `inset(${(cardTop * inv).toFixed(1)}px ${(side * inv).toFixed(1)}px ${(bottom * inv).toFixed(1)}px ${(side * inv).toFixed(1)}px round ${(28 * inv).toFixed(1)}px)`;
        img.style.transform = `translate3d(0, ${(cardTop * .62 * inv).toFixed(1)}px, 0) scale(${(1 + .16 * inv).toFixed(4)})`;
        const io = clamp(1 - p / .3, 0, 1);
        intro.style.opacity = io.toFixed(3);
        intro.style.transform = `translate3d(0, ${(-p * 140).toFixed(1)}px, 0) scale(${(1 - p * .1).toFixed(4)})`;
        intro.style.visibility = io < .01 ? 'hidden' : '';
        shade.style.opacity = e.toFixed(3);
        const c = clamp((p - .74) / .2, 0, 1);
        cap.style.opacity = c.toFixed(3);
        cap.style.transform = `translate3d(0, ${((1 - c) * 24).toFixed(1)}px, 0)`;
      }
    });
  }

  NT.register('hero', initHero);
})(window.NT);
