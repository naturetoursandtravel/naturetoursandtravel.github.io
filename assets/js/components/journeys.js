/* =============================================================================
   Nature Tours and Travels Paro: itineraries
   Cards (all, or one of each kind on the home page), the filter, the sideways
   scroller, the day-by-day pop-up, and "Plan this trip".
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, doc, REDUCE, $, $$, fmt, esc, plural, debounce, waLink, scrollToEl, imgHTML, levelHTML, monthsHTML, byId, toast } = NT;

  /* ---------------------------------------------------------------------------
     Journeys: cards, filter (with FLIP), modal
     ------------------------------------------------------------------------ */
  function renderJourneys() {
    const grid = $('#journey-grid');
    if (!grid || !AC.JOURNEYS) return;
    let list = AC.JOURNEYS;
    // the home page shows the first itinerary of each kind
    if (grid.hasAttribute('data-featured')) list = ['culture', 'festival', 'trek', 'slow'].map(s => list.find(j => j.style === s)).filter(Boolean);
    const h = grid.dataset.heading === '2' ? 'h2' : 'h3';
    grid.innerHTML = list.map(j => {
      const st = AC.STYLES[j.style];
      return `<article class="jcard" data-style="${j.style}">
        <button type="button" class="jcard__media" data-open="${j.id}" aria-label="${esc(j.name)}: see it day by day">
          ${imgHTML(j.photo, { sizes: '(min-width: 1069px) 290px, 320px', alt: '' })}
          <span class="jcard__days"><b>${j.days}</b> days</span>
        </button>
        <div class="jcard__body">
          <p class="jcard__style">${esc(st.short)}</p>
          <${h} class="jcard__name">${esc(j.name)}</${h}>
          <p class="jcard__tag">${esc(j.tagline)}</p>
          <dl class="jcard__specs">
            <div><dt>Highest point</dt><dd>${fmt(j.maxAlt)} m</dd></div>
            <div><dt>Level</dt><dd>${levelHTML(j)}</dd></div>
          </dl>
          <div class="jcard__actions">
            <button type="button" class="btn btn--primary btn--sm" data-plan="${j.id}">Plan this trip</button>
            <button type="button" class="link-chevron" data-open="${j.id}">Day by day</button>
          </div>
        </div>
      </article>`;
    }).join('');
  }

  function initJourneyFilter() {
    const seg = $('#journey-filter');
    const grid = $('#journey-grid');
    const status = $('#journey-status');
    if (!seg || !grid) return;
    const pill = $('.seg__pill', seg);
    const btns = $$('button', seg);
    const movePill = (b, instant) => {
      if (instant) pill.style.transition = 'none';
      pill.style.width = `${b.offsetWidth}px`;
      pill.style.transform = `translateX(${b.offsetLeft}px)`;
      if (instant) { void pill.offsetWidth; pill.style.transition = ''; }
    };
    const current = () => btns.find(b => b.getAttribute('aria-pressed') === 'true') || btns[0];

    btns.forEach(b => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      movePill(b);
      filter(b.dataset.filter, b.textContent.trim());
    }));

    function filter(f, label) {
      const cards = $$('.jcard', grid);
      const first = new Map(cards.map(c => [c, c.hidden ? null : c.getBoundingClientRect()]));
      cards.forEach(c => { c.hidden = !(f === 'all' || c.dataset.style === f); });
      if (grid.scrollWidth > grid.clientWidth) grid.scrollTo({ left: 0, behavior: 'auto' });
      const shown = cards.filter(c => !c.hidden);
      if (status) status.textContent = `Showing ${plural(shown.length, 'itinerary', 'itineraries')}${f === 'all' ? '' : `: ${label}`}.`;
      syncJNav();
      if (REDUCE) return;
      shown.forEach((c, i) => {
        const a = first.get(c);
        const b = c.getBoundingClientRect();
        if (a) {
          const dx = a.left - b.left, dy = a.top - b.top;
          if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)' });
        } else {
          c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: i * 40, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
        }
      });
    }

    requestAnimationFrame(() => movePill(current(), true));
    const re = () => movePill(current(), true);
    addEventListener('resize', debounce(re, 120));
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(re);
  }

  /* Below 1069px the cards are a sideways scroller: previous/next buttons
     and the arrow keys move it one card at a time. */
  let syncJNav = () => {};
  function initJourneyNav() {
    const grid = $('#journey-grid');
    const btns = $$('[data-jnav]');
    if (!grid || btns.length !== 2) return;
    const step = dir => {
      const card = $('.jcard:not([hidden])', grid);
      grid.scrollBy({ left: dir * ((card ? card.offsetWidth : 300) + 16), behavior: REDUCE ? 'auto' : 'smooth' });
    };
    syncJNav = () => {
      const max = grid.scrollWidth - grid.clientWidth;
      btns[0].disabled = grid.scrollLeft < 4;
      btns[1].disabled = max < 4 || grid.scrollLeft > max - 4;
    };
    btns.forEach(b => b.addEventListener('click', () => step(+b.dataset.jnav)));
    grid.addEventListener('keydown', e => {
      if ((e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') || grid.scrollWidth <= grid.clientWidth) return;
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    });
    let raf = 0;
    grid.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(syncJNav); }, { passive: true });
    addEventListener('resize', debounce(syncJNav, 150));
    syncJNav();
  }

  function openJourney(id) {
    const j = byId[id];
    if (!j) return;
    const st = AC.STYLES[j.style];
    const inc = (AC.INCLUDED || []).concat(j.style === 'trek' && j.camp !== false && AC.TREK_EXTRA ? [AC.TREK_EXTRA] : []);
    const moon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
    // no pop-up on this page: show it on the Trips page instead
    if (!NT.modal || !$('#modal')) { location.href = `trips.html#journey-${j.id}`; return; }
    NT.modal.open(`<article class="mj">
      <div class="mj__hero">${imgHTML(j.photo, { sizes: '(min-width: 940px) 900px, 100vw', alt: j.alt, eager: true })}</div>
      <div class="mj__body">
        <p class="eyebrow">${esc(st.label)} · ${j.days} days</p>
        <h2 class="mj__title" id="modal-title">${esc(j.name)}</h2>
        <p class="mj__tag">${esc(j.tagline)}</p>
        <dl class="mj__facts">
          <div><dt>Length</dt><dd>${j.days} days, ${j.days - 1} nights</dd></div>
          <div><dt>Highest point</dt><dd>${fmt(j.maxAlt)} m</dd></div>
          <div><dt>Level</dt><dd>${levelHTML(j)}</dd></div>
          <div><dt>Good for</dt><dd>${esc(j.idealFor)}</dd></div>
        </dl>
        <div class="mj__route" aria-label="Route">${j.route.map(r => `<span>${esc(r)}</span>`).join('<i aria-hidden="true">→</i>')}</div>
        <h3 class="mj__h">Highlights</h3>
        <ul class="ticks" role="list">${j.highlights.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
        <h3 class="mj__h">Best months</h3>
        ${monthsHTML(j.months)}
        <h3 class="mj__h">Day by day</h3>
        <ol class="mj__plan" role="list">${j.plan.map((d, i) => `<li><span class="mj__day">Day ${i + 1}</span><div><h4>${esc(d[0])}</h4><p>${esc(d[1])}</p>${d[2] ? `<p class="mj__night">${moon}Night in ${esc(d[2])}</p>` : ''}</div></li>`).join('')}</ol>
        ${j.note ? `<p class="mj__note">${esc(j.note)}</p>` : ''}
        <h3 class="mj__h">Included in the price</h3>
        <ul class="ticks ticks--soft" role="list">${inc.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <div class="mj__cta">
          <button type="button" class="btn btn--primary btn--lg" data-plan="${j.id}">Use this itinerary</button>
          <a class="btn btn--ghost btn--lg" href="${esc(waLink(`Kuzuzangpo la. I’m interested in ${j.name} (${j.days} days).`))}" target="_blank" rel="noopener">Ask about it on WhatsApp</a>
        </div>
      </div>
    </article>`, 'journey');
    history.replaceState(null, '', `#journey-${j.id}`);
  }

  /* "Plan this trip": on the Plan page it fills in the planner; anywhere else
     it opens the Plan page with #trip-<id>, which the planner reads. */
  function planTrip(id) {
    const j = byId[id];
    if (!j) return;
    if (!NT.planner) { location.href = `plan.html#trip-${j.id}`; return; }
    if (NT.modal) NT.modal.close(true);
    NT.planner.useJourney(j);
    scrollToEl('#plan');
    toast(`Planner set to ${j.name}`);
  }

  // trips.html#journey-<id> opens that itinerary (the footer links use it)
  function openFromHash() {
    const m = /^#journey-([\w-]+)$/.exec(location.hash);
    if (m && byId[m[1]]) openJourney(m[1]);
  }

  NT.register('journeys', () => {
    renderJourneys();
    initJourneyFilter();
    initJourneyNav();
    doc.addEventListener('click', e => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const open = t.closest('[data-open]');
      if (open) { e.preventDefault(); openJourney(open.dataset.open); return; }
      const plan = t.closest('[data-plan]');
      if (plan) { e.preventDefault(); planTrip(plan.dataset.plan); }
    });
    openFromHash();
    addEventListener('hashchange', openFromHash);
  });
})(window.NT);
