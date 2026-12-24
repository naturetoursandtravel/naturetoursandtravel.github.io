/* =============================================================================
   Nature Tours and Travels Paro: photo grid and viewer
   The photo grid on the home page and the full-screen viewer.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, doc, $, esc, photoSrc, imgHTML, setInert } = NT;

  /* ---------------------------------------------------------------------------
     Photos grid + lightbox
     ------------------------------------------------------------------------ */
  const gallery = [];
  function initGallery() {
    const grid = $('#gallery-grid');
    if (!grid || !AC.GALLERY) return;
    // a fixed pattern of larger tiles; the grid packs the rest around them
    const SPAN = { 0: 'g-big', 3: 'g-tall', 5: 'g-wide', 8: 'g-big' };
    grid.innerHTML = AC.GALLERY.filter(([key]) => AC.PHOTOS[key]).map(([key, cap], i) => {
      gallery.push({ key, cap });
      const big = SPAN[i] === 'g-big' || SPAN[i] === 'g-wide';
      return `<button type="button" class="gitem ${SPAN[i] || ''}" data-lb-index="${i}" aria-label="Open photo: ${esc(cap)}">${imgHTML(key, { sizes: big ? '(min-width: 901px) 600px, 100vw' : '(min-width: 901px) 300px, 50vw', alt: '' })}<span aria-hidden="true">${esc(cap)}</span></button>`;
    }).join('');
  }

  let lbIndex = 0, lbLast = null;
  function lbShow(i) {
    lbIndex = (i + gallery.length) % gallery.length;
    const it = gallery[lbIndex];
    const lb = $('#lightbox');
    const img = $('.lightbox__img', lb);
    img.style.animation = 'none';
    void img.offsetWidth;
    img.style.animation = '';
    img.src = photoSrc(it.key, 1600);
    img.alt = it.cap;
    $('.lightbox__cap', lb).innerHTML = `${esc(it.cap)}<small>Photo: ${esc(AC.PHOTOS[it.key][1])} on Unsplash · ${lbIndex + 1} of ${gallery.length}</small>`;
    [1, -1].forEach(d => { const n = gallery[(lbIndex + d + gallery.length) % gallery.length]; new Image().src = photoSrc(n.key, 1600); });
  }
  function openLightbox(i) {
    const lb = $('#lightbox');
    lbLast = doc.activeElement;
    lbShow(i);
    lb.hidden = false;
    setInert(true);
    doc.body.classList.add('no-scroll');
    $('.lightbox__close', lb).focus({ preventScroll: true });
  }
  function closeLightbox() {
    const lb = $('#lightbox');
    if (lb.hidden) return;
    lb.hidden = true;
    setInert(false);
    doc.body.classList.remove('no-scroll');
    if (lbLast && lbLast.isConnected) lbLast.focus({ preventScroll: true });
  }
  function initLightbox() {
    const lb = $('#lightbox');
    if (!lb) return;
    lb.addEventListener('click', e => {
      const b = e.target.closest('[data-lb]');
      if (b) { const v = b.dataset.lb; if (v === 'close') closeLightbox(); else lbShow(lbIndex + +v); return; }
      if (e.target === lb || e.target.classList.contains('lightbox__fig')) closeLightbox();
    });
    let sx = null;
    lb.addEventListener('pointerdown', e => { sx = e.clientX; });
    lb.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 50 && e.pointerType !== 'mouse') lbShow(lbIndex + (dx < 0 ? 1 : -1));
    });

    // a photo in the grid opens the viewer; Escape and the arrow keys work while it's open
    doc.addEventListener('click', e => {
      const b = e.target instanceof Element && e.target.closest('[data-lb-index]');
      if (b) openLightbox(+b.dataset.lbIndex);
    });
    doc.addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
      else if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    });
  }

  NT.register('gallery', initGallery);
  NT.register('lightbox', initLightbox);
})(window.NT);
