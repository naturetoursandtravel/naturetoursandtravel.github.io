/* =============================================================================
   Nature Tours and Travels Paro: compare itineraries
   Three columns, each with its own itinerary picker (Trips page).
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, $, fmt, esc, imgHTML, levelHTML, monthsHTML, byId } = NT;

  /* ---------------------------------------------------------------------------
     Compare itineraries
     ------------------------------------------------------------------------ */
  function initCompare() {
    const grid = $('#compare-grid');
    if (!grid || !AC.JOURNEYS) return;
    const col = (id, c) => {
      const j = byId[id];
      return `<label class="sr-only" for="cmp-${c}">Itinerary ${c + 1}</label>
        <select class="cmp__select" id="cmp-${c}">${AC.JOURNEYS.map(x => `<option value="${x.id}"${x.id === id ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
        <div class="cmp__media">
          <div class="cmp__img">${imgHTML(j.photo, { sizes: '(min-width: 1069px) 370px, (min-width: 735px) 30vw, 45vw', alt: j.alt })}</div>
          <h3 class="cmp__name">${esc(j.name)}</h3>
          <p class="cmp__tag">${esc(j.tagline)}</p>
        </div>
        <div class="cmp__row"><p class="cmp__big">${j.days}<small> days</small></p><p class="cmp__label">Duration</p></div>
        <div class="cmp__row"><p class="cmp__big">${fmt(j.maxAlt)}<small> m</small></p><span class="altbar" style="--h:${(j.maxAlt / 5000).toFixed(3)}" aria-hidden="true"><span></span></span><p class="cmp__label">Highest point</p></div>
        <div class="cmp__row"><p class="cmp__val">${levelHTML(j)}</p><p class="cmp__label">Level</p></div>
        <div class="cmp__row">${monthsHTML(j.months, true)}<p class="cmp__label">Best months</p></div>
        <div class="cmp__row"><ul class="cmp__route" role="list">${j.route.map(r => `<li>${esc(r)}</li>`).join('')}</ul><p class="cmp__label">Route</p></div>
        <div class="cmp__row"><ul class="cmp__list" role="list">${j.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul><p class="cmp__label">Highlights</p></div>
        <div class="cmp__row"><p class="cmp__val">${esc(j.idealFor)}</p><p class="cmp__label">Good for</p></div>
        <div class="cmp__row cmp__row--cta"><button type="button" class="btn btn--primary btn--sm" data-plan="${j.id}">Plan this trip</button><button type="button" class="link-chevron" data-open="${j.id}">Day by day</button></div>`;
    };
    const defaults = ['heart', 'traverse', 'drukpath'].filter(id => byId[id]);
    while (defaults.length < 3) defaults.push(AC.JOURNEYS[defaults.length].id);
    grid.innerHTML = defaults.map((id, c) => `<div class="cmp__col" data-col="${c}">${col(id, c)}</div>`).join('');
    grid.addEventListener('change', e => {
      const sel = e.target.closest('.cmp__select');
      if (!sel) return;
      const c = sel.closest('.cmp__col');
      c.innerHTML = col(sel.value, +c.dataset.col);
      c.classList.remove('is-swapped');
      void c.offsetWidth;
      c.classList.add('is-swapped');
      $('.cmp__select', c).focus();
    });
  }

  NT.register('compare', initCompare);
})(window.NT);
