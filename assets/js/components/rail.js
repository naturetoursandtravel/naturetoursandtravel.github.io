/* =============================================================================
   Nature Tours and Travels Paro: sideways scrollers
   A scroller is an element with data-rail and an id. Its buttons carry
   data-rail-step="-1" or "1" and aria-controls="<the scroller's id>". The
   buttons and the left and right arrow keys move it a card or more at a time,
   and each button turns off at its end.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { REDUCE, $$, debounce } = NT;

  function initRail(rail) {
    const track = rail.firstElementChild;
    if (!track) return;
    const btns = rail.id ? $$(`[data-rail-step][aria-controls="${rail.id}"]`) : [];

    // as many whole cards as fit in most of the width, and at least one
    const step = dir => {
      const card = track.firstElementChild;
      if (!card) return;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const w = card.getBoundingClientRect().width + gap;
      const n = Math.max(1, Math.floor((rail.clientWidth * .8) / w));
      rail.scrollBy({ left: dir * n * w, behavior: REDUCE ? 'auto' : 'smooth' });
    };
    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      btns.forEach(b => {
        b.disabled = +b.dataset.railStep < 0 ? rail.scrollLeft < 4 : max < 4 || rail.scrollLeft > max - 4;
      });
    };

    btns.forEach(b => b.addEventListener('click', () => step(+b.dataset.railStep)));
    rail.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (rail.scrollWidth <= rail.clientWidth) return;
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    });
    let raf = 0;
    rail.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    addEventListener('resize', debounce(sync, 150));
    addEventListener('load', sync);
    sync();
  }

  NT.register('rails', () => $$('[data-rail]').forEach(initRail));
})(window.NT);
