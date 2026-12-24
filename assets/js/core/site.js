/* =============================================================================
   Nature Tours and Travels Paro: parts of every page
   Company details, footer, nav and the Paro clock.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, SITE, doc, $, $$, esc, debounce, waLink, scenes, always } = NT;

  /* ---------------------------------------------------------------------------
     Company details (single source: AC.SITE in data/site.js). Any element with
     data-site="email|phone|whatsapp|licence|location" is filled in from it.
     ------------------------------------------------------------------------ */
  function bindSite() {
    $$('[data-site]').forEach(el => {
      const k = el.dataset.site;
      const keep = el.hasAttribute('data-keep-text');
      const v = SITE[k];
      if (!v) return;
      if (k === 'email') el.href = `mailto:${v}`;
      if (k === 'phone') el.href = `tel:${String(v).replace(/[^\d+]/g, '')}`;
      if (k === 'whatsapp') { el.href = waLink('Kuzuzangpo la. I’d like to plan a trip to Bhutan.'); el.target = '_blank'; el.rel = 'noopener'; }
      if (!keep && k !== 'whatsapp') el.textContent = v;
    });
  }

  function initFooter() {
    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
    const credits = $('#credits-list');
    if (credits && AC.PHOTOS) {
      const names = [...new Set(Object.values(AC.PHOTOS).map(p => p[1]))].sort((a, b) => a.localeCompare(b));
      credits.textContent = names.join(', ');
    }
    const list = $('#footer-journeys');
    // each opens that itinerary's details on the Trips page
    if (list) list.innerHTML = (AC.JOURNEYS || []).map(j => `<li><a href="trips.html#journey-${j.id}">${esc(j.name)}</a></li>`).join('');
  }

  /* ---------------------------------------------------------------------------
     Nav: dark over dark sections, see-through at the top of pages that open on
     a dark section (body.top-dark), burger menu. The current page's link is
     marked with aria-current="page" by tools/sync-partials.mjs.
     ------------------------------------------------------------------------ */
  let menuOpen = false;
  function setMenu(open) {
    const nav = $('#nav');
    const burger = $('.nav__burger');
    const menu = $('#mobile-menu');
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
    nav.classList.toggle('menu-open', open);
    doc.body.classList.toggle('no-scroll', open);
  }

  function initNav() {
    const nav = $('#nav');
    if (!nav) return;
    const darkEls = $$('main > .dark');
    let ranges = [], navMid = 26, lastDark = null, lastTop = null;
    scenes.push({ measure() {
      navMid = nav.offsetHeight / 2;
      ranges = darkEls.map(s => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY]; });
    } });
    scenes[scenes.length - 1].measure();
    always.push(y => {
      const top = y < 40 && !menuOpen;
      const p = y + navMid;
      const dark = ranges.some(([a, b]) => p >= a && p < b);
      if (top !== lastTop) { nav.classList.toggle('is-top', top); lastTop = top; }
      if (dark !== lastDark) { nav.classList.toggle('on-dark', dark); lastDark = dark; }
    });

    $('.nav__burger').addEventListener('click', () => setMenu(!menuOpen));
    $('#mobile-menu').addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('resize', debounce(() => { if (menuOpen && innerWidth > 900) setMenu(false); }, 150));
    doc.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menuOpen) { setMenu(false); $('.nav__burger').focus(); }
    });
  }

  /* Local time in Paro, in the nav and in the contact section. Scripts that
     add a [data-paro-time] element later call NT.tickClock() to fill it in. */
  function initClock() {
    const h = AC.OWNER && AC.OWNER.replyHours;
    const reply = h ? ` We reply within ${h} hours, Bhutan time.` : '';
    let f;
    try { f = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Thimphu' }); }
    catch (e) { return; }
    const run = () => {
      const t = f.format(new Date());
      $$('[data-paro-time]').forEach(el => { el.textContent = t; });
      $$('[data-paro-time-sentence]').forEach(el => { el.textContent = `It’s ${t} in Paro right now.${reply}`; el.hidden = false; });
    };
    run();
    setInterval(run, 20000);
    NT.tickClock = run;
  }

  /* Prayer flags along the top of the footer: three.js loads when the footer
     comes near, on browsers that can draw it; the others keep the CSS flags. */
  function initFlags() {
    const host = $('.footer__flags');
    if (!host || NT.REDUCE || !NT.can3D()) return;
    NT.whenNear(host, () => {
      NT.load3D('flags').then(() => NT.Flags.create(host)).catch(err => console.warn('[Nature Tours] flags:', err.message));
    }, '300px');
  }

  /* "Starts in 94 days" under a festival's dates: data-countdown="2027-03-18"
     (and data-countdown-end), counted in Bhutan time */
  function initCountdowns() {
    $$('[data-countdown]').forEach(el => {
      const start = Date.parse(`${el.dataset.countdown}T00:00:00+06:00`);
      const end = Date.parse(`${el.dataset.countdownEnd || el.dataset.countdown}T23:59:59+06:00`);
      const now = Date.now();
      if (isNaN(start) || now > end) return;
      const n = Math.ceil((start - now) / 864e5);
      el.innerHTML = now >= start ? '<strong>On now</strong> in Bhutan' : `Starts in <strong>${n === 1 ? '1 day' : `${n.toLocaleString('en-US')} days`}</strong>`;
      el.hidden = false;
    });
  }

  NT.register('site', bindSite);
  NT.register('countdowns', initCountdowns);
  NT.register('footer', initFooter);
  NT.register('nav', initNav);
  NT.register('clock', initClock);
  NT.register('flags', initFlags);
})(window.NT);
