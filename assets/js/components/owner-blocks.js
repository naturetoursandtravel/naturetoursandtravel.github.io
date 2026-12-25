/* =============================================================================
   Nature Tours and Travels Paro: blocks only the owner can fill
   Any element with data-owner="founder|guides|credentials|reviews|reply|
   videos|languages|rupees|referral|tagline|policy-payment|policy-cancel|
   policy-flight|policy-illness" is filled in from AC.OWNER (data/owner.js).

   Nothing is invented. While AC.OWNER.draft is true, a missing item shows a
   dashed "To add before launch" box saying what to add and where. Once draft
   is false, missing items are left out, and a section marked
   data-owner-section disappears if everything in it is missing, and so does
   a list item whose data-owner parts are all missing.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, SITE, $$, esc } = NT;
  const O = AC.OWNER || {};
  const DRAFT = O.draft !== false;
  const FILE = 'assets/js/data/owner.js';

  /* A dashed placeholder, only in draft mode */
  function todo(label, hint, cls = '') {
    if (!DRAFT) return '';
    return `<div class="todo ${cls}"><p class="todo__tag">To add before launch</p><p class="todo__label">${label}</p>${hint ? `<p class="todo__hint">${hint}</p>` : ''}</div>`;
  }
  const at = key => `<code>${key}</code> in <code>${FILE}</code>`;
  // an owner photo: a key from data/photos.js, or a path to their own file
  const photoSrc = p => (!p ? '' : AC.PHOTOS && AC.PHOTOS[p] ? NT.photoSrc(p, 800) : p);
  const SILHOUETTE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8.5" r="4.2"/><path d="M3.8 21c.6-4.4 4-7.2 8.2-7.2s7.6 2.8 8.2 7.2z"/></svg>';
  const ICONS = {
    licence: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/></svg>',
    abto: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><circle cx="16.5" cy="9.5" r="2.6"/><path d="M3 19c.5-3.4 3-5.6 6-5.6s5.5 2.2 6 5.6M14.6 14.2c2.9-.4 5.6 1.4 6.4 4.8"/></svg>',
    guides: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="3"/><circle cx="12" cy="10" r="2.8"/><path d="M8 17c.6-1.9 2.1-3 4-3s3.4 1.1 4 3"/></svg>'
  };

  /* ---------------------------------------------------------------------------
     The blocks
     ------------------------------------------------------------------------ */
  const blocks = {
    founder() {
      const f = O.founder;
      if (!f || !f.name) return todo('The founder’s story', `In your own words: how the company started, why Paro, and what you want guests to take home. Add it as <code>founder</code> in <code>${FILE}</code>, with a photo of you.`);
      const story = (f.story || []).map(p => `<p>${esc(p)}</p>`).join('');
      return `<div class="founder">
        ${f.photo ? `<img class="founder__photo" src="${esc(photoSrc(f.photo))}" alt="${esc(f.name)}" loading="lazy" decoding="async">` : ''}
        <div class="prose">${f.quote ? `<p class="founder__quote">“${esc(f.quote)}”</p>` : ''}${story}<p class="founder__name"><strong>${esc(f.name)}</strong>${f.role ? `, ${esc(f.role)}` : ''}</p></div>
      </div>`;
    },

    guides() {
      const list = O.guides || [];
      if (!list.length) {
        if (!DRAFT) return '';
        const card = n => `<article class="person todo"><div class="person__photo person__photo--empty">${SILHOUETTE}</div><div class="person__body"><p class="todo__tag">To add before launch</p><p class="todo__label">Guide ${n}: photo and name</p><p class="todo__hint">Languages (Hindi and Bengali matter to many guests), the year they were licensed, and what they love doing. Add each to ${at('guides')}.</p></div></article>`;
        return `<div class="people">${card(1)}${card(2)}${card(3)}</div>`;
      }
      const year = new Date().getFullYear();
      return `<div class="people">${list.map(g => `<article class="person">
          ${g.photo ? `<img class="person__photo" src="${esc(photoSrc(g.photo))}" alt="${esc(g.name)}" loading="lazy" decoding="async">` : `<div class="person__photo person__photo--empty">${SILHOUETTE}</div>`}
          <div class="person__body">
            <h3 class="person__name">${esc(g.name)}</h3>
            <p class="person__role">${esc(g.role || 'Guide')}${g.since ? ` · licensed since ${esc(g.since)} (${year - g.since} years)` : ''}</p>
            ${g.languages && g.languages.length ? `<ul class="person__langs" role="list" aria-label="Languages">${g.languages.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
            ${g.loves ? `<p class="person__loves"><strong>Loves:</strong> ${esc(g.loves)}</p>` : ''}
          </div>
        </article>`).join('')}</div>`;
    },

    credentials() {
      const c = O.credentials || {};
      const licence = SITE.licence && !/^0+$/.test(SITE.licence) ? SITE.licence : '';
      const items = [
        licence
          ? `<div class="cred"><span class="cred__icon">${ICONS.licence}</span><h3>Licensed tour operator</h3><p>Licence no. ${esc(licence)} for tour operator activities, issued by the Department of Industry, Ministry of Industry, Commerce and Employment, Royal Government of Bhutan.</p></div>`
          : todo('Business licence number', 'The site shows 0000. Put the real number in <code>licence</code> in <code>assets/js/data/site.js</code>.'),
        c.abto
          ? `<div class="cred"><span class="cred__icon">${ICONS.abto}</span><h3>ABTO member</h3><p>${esc(c.abto)}</p></div>`
          : todo('Membership of the Association of Bhutanese Tour Operators', `If you’re a member, say so (and your number) in ${at('credentials.abto')}.`),
        c.guides
          ? `<div class="cred"><span class="cred__icon">${ICONS.guides}</span><h3>Licensed guides</h3><p>${esc(c.guides)}</p></div>`
          : todo('Guide licences', `How your guides are certified, e.g. “Every guide holds a Department of Tourism guide licence”. Add it to ${at('credentials.guides')}.`)
      ].filter(Boolean);
      return items.length ? `<div class="creds">${items.join('')}</div>` : '';
    },

    reviews() {
      const p = O.profiles || {};
      const list = O.reviews || [];
      const SRC = { google: 'Google', tripadvisor: 'Tripadvisor' };
      const cards = list.map(r => `<figure class="review">
          ${r.rating ? `<p class="review__stars" role="img" aria-label="${r.rating} out of 5 stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</p>` : ''}
          <blockquote class="review__text">${esc(r.text)}</blockquote>
          <figcaption class="review__by">${esc(r.name)}${r.from ? `, ${esc(r.from)}` : ''}${r.date ? ` · ${esc(r.date)}` : ''}<br>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">On ${SRC[r.source] || esc(r.source || 'the web')}</a>` : ''}</figcaption>
        </figure>`).join('');
      const links = [
        p.google ? `<a class="btn btn--light" href="${esc(p.google)}" target="_blank" rel="noopener">Our reviews on Google</a>` : '',
        p.tripadvisor ? `<a class="btn btn--ghost" href="${esc(p.tripadvisor)}" target="_blank" rel="noopener">Our reviews on Tripadvisor</a>` : ''
      ].join('');
      let out = '';
      out += cards ? `<div class="reviews">${cards}</div>` : todo('Reviews from Google and Tripadvisor', `Copy reviews word for word from your Google Business Profile or Tripadvisor page, with the link to each, into ${at('reviews')}. Reviews are never written for you.`);
      out += links ? `<div class="review-links">${links}</div>` : (DRAFT ? `<div class="review-links">${todo('Links to your review pages', `Your Google Business Profile and Tripadvisor links, in ${at('profiles')}.`, 'todo--inline')}</div>` : '');
      return out;
    },

    reply() {
      const h = O.replyHours;
      if (!h && !O.officeHours && !DRAFT) return '';
      const big = h
        ? `<p class="promise__big">We reply within <em>${esc(h)} hours</em>, Bhutan time.</p>`
        : todo('How quickly you reply', `e.g. 12 shows “We reply within 12 hours, Bhutan time.” Set <code>replyHours</code> in <code>${FILE}</code>.`);
      return `<div class="promise">
        <div>${big}<p class="promise__sub">Bhutan is on UTC+6 all year. Messages that arrive overnight are answered in the morning.</p></div>
        <div class="hours" data-hours>${hoursHTML()}</div>
      </div>`;
    },

    videos() {
      const list = O.videos || [];
      if (!list.length) return todo('Short videos', `A minute or two each: your guides, a trip, the office in Paro. Put them on YouTube and add them to ${at('videos')}.`);
      return `<div class="videos">${list.map(v => `<a class="video" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.youtube)}" target="_blank" rel="noopener">
          ${v.photo && AC.PHOTOS[v.photo] ? NT.imgHTML(v.photo, { sizes: '(min-width: 735px) 50vw, 100vw', alt: '' }) : ''}
          <span class="video__play">${esc(v.title)}${v.length ? ` · ${esc(v.length)}` : ''}</span>
        </a>`).join('')}</div>`;
    },

    languages(el) {
      const list = O.languages || [];
      if (!list.length) return todo('Languages your guides speak', `e.g. English, Hindi, Bengali, Nepali. Add them to ${at('languages')}.`, 'todo--inline');
      return esc(list.join(el.dataset.join || ', '));
    },

    rupees(el) {
      if (O.rupees === true) return esc(el.dataset.yes || 'You can pay in Indian rupees.') + (O.rupeeNote ? ` ${esc(O.rupeeNote)}` : '');
      if (O.rupees === false) return esc(el.dataset.no || 'We take payment in US dollars.');
      return todo('Can guests from India pay in rupees?', `Set <code>rupees</code> to true or false in <code>${FILE}</code>, and say how in <code>rupeeNote</code>.`, 'todo--inline');
    },

    // asking a guest for a review, after the trip (trip.html)
    'review-ask'() {
      const p = O.profiles || {};
      const links = [
        p.googleReview || p.google ? `<a class="btn btn--primary" href="${esc(p.googleReview || p.google)}" target="_blank" rel="noopener">Review us on Google</a>` : '',
        p.tripadvisor ? `<a class="btn btn--glass" href="${esc(p.tripadvisor)}" target="_blank" rel="noopener">Review us on Tripadvisor</a>` : ''
      ].join('');
      return links ? `<div class="review-links">${links}</div>` : todo('Where guests can review you', `Your Google review link (from your Business Profile, “Ask for reviews”) and your Tripadvisor page, in ${at('profiles.googleReview')} and <code>profiles.tripadvisor</code>.`, 'todo--inline');
    },

    referral() {
      return O.referral ? esc(O.referral) : todo('A thank-you for recommending you', `What a guest gets for sending a friend. Add it to ${at('referral')}.`, 'todo--inline');
    },

    tagline() {
      return O.tagline ? esc(O.tagline) : '';
    },

    photos() {
      return todo('Your own photos', 'The photos on this site are from Unsplash. Guests trust photos of your own trips, guides and cars more: replace the files in <code>assets/photos</code> with yours (same names), and the names in <code>assets/js/data/photos.js</code>.');
    },

    // a hotel on the sample quote: <span data-owner="hotel" data-key="Paro">
    hotel(el) {
      const name = (O.sampleHotels || {})[el.dataset.key];
      return name ? `${esc(name)}, or similar` : esc(el.textContent.trim() || 'A hotel named in your quote');
    },

    newsletter() {
      if (O.newsletter && O.newsletter.action) return '';
      return todo('Connect a mailing list, and make the PDF', `Until ${at('newsletter.action')} is set, this form asks visitors to email you, and you send the PDF yourself. To make the PDF, open this page in Chrome, choose Print, then Save as PDF: the page prints as a clean document.`);
    },

    'sample-quote'() {
      return todo('Make the sample quote yours', `Name the hotels you usually use in ${at('sampleHotels')}, and check that the inclusions and the day plan match how you really quote. Better still, swap in a real quote you’ve sent, with the guests’ names taken out.`);
    },

    'policy-payment'() {
      const p = O.policy || {};
      const lines = [p.deposit, p.balance].filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');
      const methods = (p.methods || []).length ? `<ul class="ticks">${p.methods.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : '';
      if (!lines && !methods) return todo('Your deposit, when the balance is due, and how guests pay', `Fill in <code>policy.deposit</code>, <code>policy.balance</code> and <code>policy.methods</code> in <code>${FILE}</code>.`);
      return lines + methods;
    },

    'policy-cancel'() {
      const rows = (O.policy && O.policy.cancellation) || [];
      if (!rows.length) return todo('Your cancellation and refund policy', `When guests get what back, e.g. “60 days or more before arrival: everything back except bank charges”. Add it to ${at('policy.cancellation')}.`);
      return `<dl class="refunds">${rows.map(([when, what]) => `<div><dt>${esc(when)}</dt><dd>${esc(what)}</dd></div>`).join('')}</dl>`;
    },

    'policy-flight'() {
      const t = O.policy && O.policy.flight;
      return t ? `<p>${esc(t)}</p>` : todo('What a weather delay costs the guest', `e.g. whether hotel nights are moved and whether the guide’s lost days are charged. Add it to ${at('policy.flight')}.`);
    },

    'policy-illness'() {
      const t = O.policy && O.policy.illness;
      return t ? `<p>${esc(t)}</p>` : todo('What your guides carry', `e.g. first aid, oxygen or a pulse oximeter on treks. Add it to ${at('policy.illness')}.`);
    }
  };

  /* ---------------------------------------------------------------------------
     Office hours, in Bhutan time and the visitor's own time (Bhutan is UTC+6,
     with no daylight saving)
     ------------------------------------------------------------------------ */
  const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const BT = 6 * 60; // minutes ahead of UTC
  const mins = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  function bhutanNow() {
    const d = new Date(Date.now() + BT * 60000);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function isOpen() {
    const oh = O.officeHours;
    if (!oh || !oh.days) return null;
    const n = bhutanNow();
    return oh.days.includes(n.day) && n.min >= mins(oh.from) && n.min < mins(oh.to);
  }
  function localTime(bhutanMinutes) {
    const now = new Date();
    const utc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, bhutanMinutes - BT);
    try { return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(utc)); }
    catch (e) { return ''; }
  }
  function dayRange(days) {
    const sorted = days.slice().sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); // Monday first
    const runs = [];
    sorted.forEach(d => {
      const last = runs[runs.length - 1];
      if (last && (last[1] + 1) % 7 === d) last[1] = d; else runs.push([d, d]);
    });
    return runs.map(([a, b]) => (a === b ? DAY[a] : `${DAY[a]} to ${DAY[b]}`)).join(', ');
  }
  function hoursHTML() {
    const oh = O.officeHours;
    if (!oh || !oh.days) return todo('Office hours', `When someone is at the desk, in Bhutan time, e.g. <code>{ days: [1, 2, 3, 4, 5, 6], from: '09:00', to: '18:00' }</code> in ${at('officeHours')}.`) || '<p class="hours__row"><span>Write any time</span><strong>We answer as soon as we can</strong></p>';
    const open = isOpen();
    const local = `${localTime(mins(oh.from))} to ${localTime(mins(oh.to))}`;
    return `<p class="hours__now${open ? ' is-open' : ''}">${open ? 'Open now' : 'Closed now'}</p>
      <p class="hours__row"><span>${esc(dayRange(oh.days))}</span><strong>${esc(oh.from)}–${esc(oh.to)} Bhutan time</strong></p>
      <p class="hours__row"><span>That’s</span><strong>${esc(local)} your time</strong></p>`;
  }

  /* ---------------------------------------------------------------------------
     Fill them in
     ------------------------------------------------------------------------ */
  function initOwner() {
    $$('[data-owner]').forEach(el => {
      const fn = blocks[el.dataset.owner];
      if (!fn) return;
      const html = fn(el);
      el.innerHTML = html;
      el.hidden = !html;
    });
    $$('[data-owner-section]').forEach(sec => {
      const parts = $$('[data-owner]', sec);
      if (parts.length && parts.every(p => p.hidden)) sec.hidden = true;
    });
    // a list item goes too when what it was there to show is missing (e.g. "Our guides speak:" with no languages)
    new Set($$('li [data-owner]').map(el => el.closest('li'))).forEach(li => {
      if ($$('[data-owner]', li).every(p => p.hidden)) li.hidden = true;
    });
    NT.measureAll();
  }

  NT.todo = todo;
  NT.owner = { isOpen, hoursHTML, DRAFT };
  NT.register('owner', initOwner);
})(window.NT);
