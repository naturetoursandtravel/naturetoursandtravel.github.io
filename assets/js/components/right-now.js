/* =============================================================================
   Nature Tours and Travels Paro: right now in Paro (home page)
   This month in Bhutan, from AC.MONTHS and AC.SEASONS (data/seasons.js): the
   weather, the festivals and a button that opens the planner set to this
   month. The row of months under it links to each month on the When to go
   page. Without scripts the section keeps its general text.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, $, $$, esc, photoSrc, paroMonth } = NT;
  const WORDS = { rain: ['Mostly dry', 'Some showers', 'Monsoon'], trek: ['Limited', 'Good', 'Excellent'], crowd: ['Quiet', 'Moderate', 'Busy'] };
  const temp = v => `${v < 0 ? '−' : ''}${Math.abs(v)}°`;

  function initNow() {
    const sec = $('#now');
    if (!sec || !AC.MONTHS || !AC.SEASONS) return;
    const i = paroMonth();
    const m = AC.MONTHS[i];
    const s = AC.SEASONS[m.season];
    const line = (m.note.match(/^[^.]*\./) || [m.note])[0];
    const slug = m.name.toLowerCase();
    const note = /^\d+$/.test(sec.dataset.festNote || '') ? sec.dataset.festNote : ''; // the page's footnote on festival dates
    sec.style.setProperty('--season', s.color);

    // the month's photo (the season's if it has none); it hasn't loaded yet
    // (lazy), so only this one is fetched
    const img = $('.nowcard__img', sec);
    const ph = m.photo && AC.PHOTOS && AC.PHOTOS[m.photo] ? { photo: m.photo, alt: m.alt } : s;
    if (img && AC.PHOTOS && AC.PHOTOS[ph.photo]) {
      img.srcset = `${photoSrc(ph.photo, 800)} 800w, ${photoSrc(ph.photo, 1600)} 1600w`;
      img.src = photoSrc(ph.photo, 800);
      img.alt = ph.alt;
    }
    const chip = $('.nowcard__chip', sec);
    if (chip) chip.textContent = s.name;

    $('.nowcard__body', sec).innerHTML = `
      <p class="nowcard__eyebrow"><span class="nowcard__live" aria-hidden="true"></span>Right now in Paro<time data-paro-time></time></p>
      <h2 class="nowcard__title" id="now-title">${esc(m.name)}<span>${esc(line)}</span></h2>
      <dl class="nowcard__facts">
        <div><dt>In Thimphu</dt><dd>${temp(m.hi)} / ${temp(m.lo)}</dd></div>
        <div><dt>Rain</dt><dd>${WORDS.rain[m.rain - 1]}</dd></div>
        <div><dt>Trekking</dt><dd>${WORDS.trek[m.trek - 1]}</dd></div>
        <div><dt>Crowds</dt><dd>${WORDS.crowd[m.crowd - 1]}</dd></div>
      </dl>
      ${m.fests.length ? `<div class="nowcard__fests"><p>Festivals and events${note ? `<sup><a href="#fn-${note}" aria-label="Footnote ${note}">${note}</a></sup>` : ''}</p><ul role="list">${m.fests.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      <div class="nowcard__ctas">
        <a class="btn btn--primary" href="plan.html#month-${slug}">Plan a trip in ${esc(m.name)}</a>
        <a class="link-chevron" href="when-to-go.html#${slug}">${esc(m.name)} on the When to go page</a>
      </div>`;
    if (NT.tickClock) NT.tickClock(); // the time in the eyebrow, without waiting for the next tick

    $$('.year-strip a', sec).forEach((a, k) => {
      if (k !== i) return;
      a.classList.add('is-now');
      a.setAttribute('aria-current', 'date');
    });
  }

  NT.register('right-now', initNow);
})(window.NT);
