/* =============================================================================
   Nature Tours and Travels Paro: things to do
   Tiles that open details, and "Add to the planner" (Places and home pages).
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, doc, $, $$, esc, imgHTML, toast } = NT;

  /* ---------------------------------------------------------------------------
     Experiences: "+" tiles open a modal; "Add to the planner" saves the
     choice in the trip plan (NT.trip), which the Plan page reads.
     ------------------------------------------------------------------------ */
  function openExperience(key) {
    const x = AC.EXPERIENCES[key];
    if (!x) return;
    const added = NT.trip.hasMust(key);
    NT.modal.open(`<article class="mx">
      <div class="mx__media">${imgHTML(x.photo, { sizes: '(min-width: 940px) 900px, 100vw', alt: x.alt, eager: true })}</div>
      <div class="mx__body">
        <p class="eyebrow">${esc(x.kicker)}</p>
        <h2 class="mx__title" id="modal-title">${esc(x.title)}</h2>
        ${x.text.map(p => `<p>${esc(p)}</p>`).join('')}
        <dl class="mx__facts"><div><dt>Where</dt><dd>${esc(x.where)}</dd></div><div><dt>When</dt><dd>${esc(x.when)}</dd></div></dl>
        <div class="mx__cta">
          <button type="button" class="btn btn--primary btn--lg mx__add" data-must="${key}" aria-pressed="${added}">${added ? '✓ In the planner' : 'Add to the planner'}</button>
          <button type="button" class="btn btn--ghost btn--lg" data-close>Close</button>
        </div>
      </div>
    </article>`, 'experience');
  }

  // a tile is any element with data-exp="<key in AC.EXPERIENCES>"
  function syncExperienceTiles() {
    $$('[data-exp]').forEach(t => t.classList.toggle('is-added', NT.trip.hasMust(t.dataset.exp)));
  }

  function initExperiences() {
    $$('[data-exp]').forEach(t => {
      t.addEventListener('click', e => { if (!e.target.closest('.plus')) openExperience(t.dataset.exp); });
      const plus = $('.plus', t);
      if (plus) plus.addEventListener('click', () => openExperience(t.dataset.exp));
    });
    syncExperienceTiles();

    doc.addEventListener('click', e => {
      const b = e.target instanceof Element && e.target.closest('.mx__add[data-must]');
      if (!b) return;
      const k = b.dataset.must;
      const on = NT.trip.toggleMust(k);
      syncExperienceTiles();
      b.setAttribute('aria-pressed', String(on));
      b.textContent = on ? '✓ In the planner' : 'Add to the planner';
      const label = (AC.EXPERIENCES[k] && AC.EXPERIENCES[k].short) || 'That';
      toast(`${label} ${on ? 'added to' : 'removed from'} the planner`);
    });
  }

  NT.register('experiences', () => { if ($('[data-exp]') && AC.EXPERIENCES) initExperiences(); });
})(window.NT);
