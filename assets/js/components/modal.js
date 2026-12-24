/* =============================================================================
   Nature Tours and Travels Paro: details pop-up
   Shared by itineraries and things to do. NT.modal.open(html, kind) / NT.modal.close().
   ========================================================================== */
(function (NT) {
  'use strict';

  const { doc, REDUCE, $, setInert } = NT;

  let lastFocus = null;
  let modalKind = '';
  let closeTimer = 0;
  function openModal(html, kind) {
    const modal = $('#modal');
    clearTimeout(closeTimer);
    const wasOpen = !modal.hidden && !modal.classList.contains('is-closing');
    if (modal.hidden) lastFocus = doc.activeElement;
    modal.classList.remove('is-closing');
    modalKind = kind;
    $('#modal-content').innerHTML = html;
    modal.hidden = false;
    $('.modal__sheet', modal).scrollTop = 0;
    if (wasOpen) return;
    setInert(true);
    doc.body.classList.add('no-scroll');
    requestAnimationFrame(() => $('.modal__close', modal).focus({ preventScroll: true }));
  }
  function closeModal(skipFocus) {
    const modal = $('#modal');
    if (modal.hidden || modal.classList.contains('is-closing')) return;
    setInert(false);
    doc.body.classList.remove('no-scroll');
    if (modalKind === 'journey' && /^#journey-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    modalKind = '';
    const done = () => { modal.hidden = true; modal.classList.remove('is-closing'); $('#modal-content').innerHTML = ''; };
    if (REDUCE) done();
    else { modal.classList.add('is-closing'); closeTimer = setTimeout(done, 280); }
    if (!skipFocus && lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
  }

  NT.modal = { open: openModal, close: closeModal };

  NT.register('modal', () => {
    const modal = $('#modal');
    if (!modal) return;
    doc.addEventListener('click', e => {
      if (e.target instanceof Element && e.target.closest('#modal [data-close]')) closeModal();
    });
    doc.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  });
})(window.NT);
