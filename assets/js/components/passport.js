/* =============================================================================
   Nature Tours and Travels Paro: "Where's your passport from?" (home page)
   Tabs for India, Bangladesh, the Maldives and everywhere else, each showing
   the visa, the daily fee and what we do. It opens on the tab that matches
   the visitor's time zone (Kolkata, Dhaka or Malé), otherwise on "Anywhere
   else". The time zone never leaves the browser. Without scripts every panel
   shows, one under the other.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { REDUCE, $, $$ } = NT;

  function guess() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'india';
      if (tz === 'Asia/Dhaka') return 'bangladesh';
      if (tz === 'Indian/Maldives') return 'maldives';
    } catch (e) { /* no Intl time zones: use the default */ }
    return 'other';
  }

  function initPassport() {
    const sec = $('#passport');
    if (!sec) return;
    const list = $('[role="tablist"]', sec);
    const tabs = $$('[role="tab"]', sec);
    const panels = $$('[role="tabpanel"]', sec);
    if (!list || !tabs.length) return;
    sec.classList.add('is-tabs');

    function select(tab, focus, animate) {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach(p => {
        const on = p.id === tab.getAttribute('aria-controls');
        p.hidden = !on;
        if (on && animate && !REDUCE) { p.classList.remove('is-swapped'); void p.offsetWidth; p.classList.add('is-swapped'); }
      });
      if (focus) tab.focus();
    }

    tabs.forEach(t => t.addEventListener('click', () => { if (t.getAttribute('aria-selected') !== 'true') select(t, false, true); }));
    // arrow keys move between tabs, as in any tab list
    list.addEventListener('keydown', e => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault();
      select(tabs[n], true, true);
    });

    select($(`#pt-${guess()}`, sec) || tabs[tabs.length - 1], false, false);
  }

  NT.register('passport', initPassport);
})(window.NT);
