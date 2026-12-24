/* =============================================================================
   Nature Tours and Travels Paro: the planning guide (planning-guide.html)
   - The packing list opens on the season it is now in Bhutan; the tabs
     switch season (arrow keys move between them).
   - The section menu under the title marks the section you're reading.
   - The heights chart draws its bars the first time it's seen.
   Without the script, all four seasons show one after another.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, $, $$, whenVisible } = NT;

  function initPacking() {
    const box = $('[data-pack]');
    if (!box) return;
    const tabs = $$('[role="tab"]', box);
    const panels = tabs.map(t => document.getElementById(t.getAttribute('aria-controls')));
    function show(i, focus) {
      tabs.forEach((t, k) => {
        const on = k === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
        panels[k].classList.toggle('is-in', on);
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (k) { e.preventDefault(); show((i + k + tabs.length) % tabs.length, true); }
        else if (e.key === 'Home') { e.preventDefault(); show(0, true); }
        else if (e.key === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
      });
    });
    // the season it is in Bhutan now (UTC+6)
    const month = new Date(Date.now() + 6 * 36e5).getUTCMonth();
    const season = (AC.MONTHS && AC.MONTHS[month] && AC.MONTHS[month].season) || ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][month];
    show(Math.max(0, tabs.findIndex(t => t.dataset.season === season)));
  }

  function initToc() {
    const toc = $('[data-toc]');
    if (!toc || !('IntersectionObserver' in window)) return;
    const links = $$('a[href^="#"]', toc);
    const secs = links.map(a => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const seen = new Map();
    const mark = () => {
      // the last section whose top has passed the middle of the screen
      let cur = null;
      secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .45) cur = s; });
      links.forEach(a => {
        const on = !!cur && a.getAttribute('href') === `#${cur.id}`;
        a.classList.toggle('is-on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        if (on && seen.get('last') !== a) {
          seen.set('last', a);
          const w = toc.querySelector('.wrap');
          w.scrollTo({ left: a.offsetLeft - 22, behavior: NT.REDUCE ? 'auto' : 'smooth' });
        }
      });
    };
    let raf = 0;
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; mark(); }); }, { passive: true });
    mark();
  }

  function initHeights() {
    const chart = $('.heights');
    if (chart) whenVisible(chart, () => chart.classList.add('is-drawn'), .35);
  }

  NT.register('guide', () => { initPacking(); initToc(); initHeights(); });
})(window.NT);
