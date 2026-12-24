/* =============================================================================
   Nature Tours and Travels Paro: a guest's private trip page (trip.html)
   The code after the # picks the trip: trip.html#k7f3-9qpx loads
   assets/trips/k7f3-9qpx.js, which tools/new-trip.mjs writes. The page
   changes with the dates, in Bhutan time:
     before the trip  a countdown, the plan, the guide and a checklist
     during it        today's plan and the guide's number at the top
     after it         the photo album, a review request and the yearly letter
   trip.html#demo, #demo-now and #demo-after show a sample trip.

   A trip file:
     (window.NT_TRIPS = window.NT_TRIPS || {})['k7f3-9qpx'] = {
       guests: 'Anna and Ben', start: '2027-04-12', journey: 'heart',
       days: [['Title', 'What happens', 'Where you sleep'], ...],  // optional, instead of the journey's
       hotels: { Thimphu: 'Hotel name' }, guide: { name, phone, whatsapp, photo, languages },
       driver: { name }, arrive: 'KB 201 from Delhi, 10:40', leave: '...',
       checklist: ['...'], notes: ['...'], album: 'https://...'
     };
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, SITE, $, $$, esc, toast } = NT;
  const DAY = 864e5;
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const CODE = /^[a-z0-9][a-z0-9-]{2,40}$/;
  const SILHOUETTE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8.5" r="4.2"/><path d="M3.8 21c.6-4.4 4-7.2 8.2-7.2s7.6 2.8 8.2 7.2z"/></svg>';

  // dates as days in Bhutan (UTC+6), counted from 1970
  const dayNo = iso => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
  const todayNo = () => Math.floor((Date.now() + 6 * 36e5) / DAY);
  const isoOf = n => new Date(n * DAY).toISOString().slice(0, 10);
  const label = (n, long) => { const d = new Date(n * DAY); return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${long ? MON[d.getUTCMonth()] : MON[d.getUTCMonth()].slice(0, 3)}`; };
  const plural = (n, w) => `${n.toLocaleString('en-US')} ${w}${n === 1 ? '' : 's'}`;

  /* The sample trip, with dates moved so each version makes sense today */
  function demo(code) {
    const shift = code === 'demo-now' ? -2 : code === 'demo-after' ? -12 : 30;
    return {
      demo: true,
      guests: 'Anna and Ben',
      start: isoOf(todayNo() + shift),
      journey: 'heart',
      hotels: {},
      guide: { name: 'Your guide’s name', phone: SITE.phone, whatsapp: SITE.whatsapp, languages: ['English', 'Hindi'] },
      driver: { name: 'Your driver’s name', note: 'The same car and driver from the airport to your last day.' },
      arrive: 'Your flight into Paro, with its time',
      leave: 'Your flight out of Paro, with its time',
      notes: ['In a real trip page, your guide’s name, photo and phone number are here, and every hotel is named.'],
      album: code === 'demo-after' ? '#after' : ''
    };
  }

  function loadTrip(code) {
    if (code.startsWith('demo')) return Promise.resolve(demo(code));
    const have = () => window.NT_TRIPS && window.NT_TRIPS[code];
    if (have()) return Promise.resolve(have());
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `assets/trips/${code}.js`;
      s.onload = () => (have() ? resolve(have()) : reject(new Error('no trip in the file')));
      s.onerror = () => reject(new Error('no such trip'));
      document.head.appendChild(s);
    });
  }

  function initTrip() {
    const hero = $('.trip-hero');
    if (!hero) return;
    const find = $('[data-trip-find]');
    const form = $('[data-trip-form]');

    form.addEventListener('submit', e => {
      e.preventDefault();
      const code = form.code.value.trim().toLowerCase().replace(/^.*#/, '');
      if (!CODE.test(code)) { toast('That doesn’t look like a trip code. It’s the part after the # in your link.'); form.code.focus(); return; }
      location.hash = code;
    });

    function showFind(msg) {
      $$('[data-trip-section], [data-trip-today], [data-trip-before], [data-trip-after], [data-trip-demo]').forEach(el => { el.hidden = true; });
      $('[data-trip-meta]').hidden = true;
      $('[data-trip-count]').hidden = true;
      $('[data-trip-title]').textContent = 'Your trip to Bhutan';
      $('[data-trip-lead]').textContent = 'Open this page from the link in our email to see your plan.';
      if (msg) $('[data-trip-find-text]').textContent = msg;
      find.hidden = false;
    }

    async function show() {
      const code = decodeURIComponent(location.hash.slice(1)).toLowerCase();
      if (!code || ['find', 'after', 'plan', 'guide', 'before', 'today'].includes(code)) {
        if (!code || code === 'find') showFind();
        return; // a link to a section of an open trip
      }
      if (!CODE.test(code)) { showFind('That link doesn’t look right. Check it against the one in our email, or type the code here.'); return; }
      let trip;
      try { trip = await loadTrip(code); } catch (err) {
        showFind('We couldn’t find a trip with that code. Check the link in our email, or write to us and we’ll send it again.');
        return;
      }
      find.hidden = true;
      render(trip, code);
    }

    function render(t, code) {
      const j = (AC.JOURNEYS || []).find(x => x.id === t.journey);
      const days = (t.days && t.days.length ? t.days : j ? j.plan : []).map(([title, text, where], i) => ({ title, text, where, n: dayNo(t.start) + i }));
      if (!days.length) { showFind('This trip has no days in it yet. Please write to us.'); return; }
      const first = days[0].n, last = days[days.length - 1].n, now = todayNo();
      const mode = now < first ? 'before' : now > last ? 'after' : 'during';
      const hotel = where => (t.hotels && t.hotels[where]) || '';
      const places = [...new Set(days.map(d => d.where).filter(Boolean))];

      $('[data-trip-demo]').hidden = !t.demo;
      if (j && AC.PHOTOS && AC.PHOTOS[j.photo]) {
        const img = $('[data-trip-photo]');
        img.src = NT.photoSrc(j.photo, 800);
        img.srcset = `${NT.photoSrc(j.photo, 800)} 800w, ${NT.photoSrc(j.photo, 1600)} 1600w`;
        img.alt = j.alt || '';
      }

      // the top of the page
      const name = t.guests ? `, ${t.guests}` : '';
      $('[data-trip-title]').textContent = mode === 'after' ? `Welcome home${name}.` : `Hello${name}.`;
      $('[data-trip-lead]').textContent = mode === 'after'
        ? `Thank you for travelling with us. Here’s your trip, ${label(first, true)} to ${label(last, true)}.`
        : `Your trip to Bhutan, ${label(first, true)} to ${label(last, true)}.${j ? ` ${j.name}.` : ''}`;
      const meta = $('[data-trip-meta]');
      meta.innerHTML = [`${plural(days.length, 'day')}`, places.join(' · ')].filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('');
      meta.hidden = false;
      const count = $('[data-trip-count]');
      if (mode === 'before') {
        const n = first - now;
        count.innerHTML = `<strong>${n.toLocaleString('en-US')}</strong><span>${n === 1 ? 'day to go' : 'days to go'}<br>You land in Paro on ${esc(label(first, true))}</span>`;
      } else if (mode === 'during') {
        count.innerHTML = `<strong>Day ${now - first + 1}</strong><span>of ${days.length}<br>${esc(days[now - first].title)}</span>`;
      } else {
        count.innerHTML = `<strong>${plural(days.length, 'day')}</strong><span>in Bhutan<br>${esc(places.join(', '))}</span>`;
      }
      count.hidden = false;

      // who's looking after you
      const g = t.guide || {}, d = t.driver || {};
      const tel = p => (p ? `tel:${String(p).replace(/[^\d+]/g, '')}` : '');
      const wa = n => (n ? `https://wa.me/${String(n).replace(/\D/g, '')}` : '');
      const callButtons = (who, p, w) => [
        p ? `<a class="btn btn--primary" href="${esc(tel(p))}">Call ${esc(who)}</a>` : '',
        w ? `<a class="btn btn--glass" href="${esc(wa(w))}" target="_blank" rel="noopener">WhatsApp</a>` : ''
      ].join('');
      const person = (role, p, extra, icon) => `<article class="tperson">
          <div class="tperson__photo${icon ? ' tperson__photo--mark' : ''}">${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy" decoding="async">` : icon || SILHOUETTE}</div>
          <div class="tperson__body">
            <p class="tperson__role">${esc(role)}</p>
            <h3 class="tperson__name">${esc(p.name || 'Named before you fly')}</h3>
            ${p.languages && p.languages.length ? `<p class="tperson__langs">Speaks ${esc(p.languages.join(', '))}</p>` : ''}
            ${p.phone ? `<p class="tperson__phone">${esc(p.phone)}</p>` : ''}
            ${p.note ? `<p class="tperson__langs">${esc(p.note)}</p>` : ''}
            ${extra || ''}
          </div>
        </article>`;
      $('[data-trip-people]').innerHTML =
        person('Your guide', g, `<div class="tperson__btns">${callButtons(g.name && !t.demo ? g.name.split(' ')[0] : 'your guide', g.phone, g.whatsapp)}</div>`) +
        (d.name ? person('Your driver', d) : '') +
        person('Our office in Paro', { name: SITE.name || 'Nature Tours and Travels Paro', phone: SITE.phone }, `<p class="tperson__langs"><a data-site="email" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></p>`,
          // the prayer-flag mark from the header, in place of a face
          ($('.nav .brand__mark') || {}).outerHTML);

      // the plan
      $('[data-trip-days]').innerHTML = days.map((x, i) => {
        const cls = x.n < now ? ' is-past' : x.n === now ? ' is-today' : '';
        const h = hotel(x.where);
        return `<li class="tday${cls}">
          <p class="tday__n"><strong>Day ${i + 1}</strong><span>${esc(label(x.n))}</span>${x.n === now ? '<em>Today</em>' : ''}</p>
          <div>
            <h3 class="tday__title">${esc(x.title)}</h3>
            <p class="tday__text">${esc(x.text)}</p>
            ${x.where ? `<p class="tday__stay"><span>Overnight in ${esc(x.where)}</span>${h ? ` <span>${esc(h)}</span>` : ''}</p>` : ''}
          </div>
        </li>`;
      }).join('');
      const fl = [t.arrive ? ['Arriving', t.arrive] : null, t.leave ? ['Leaving', t.leave] : null].filter(Boolean);
      const notes = (t.notes || []).map(n => `<p class="trip-note">${esc(n)}</p>`).join('');
      $('[data-trip-flights]').innerHTML = (fl.length ? `<dl class="trip-fl">${fl.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '') + notes;

      // today, during the trip
      const today = $('[data-trip-today]');
      today.hidden = mode !== 'during';
      if (mode === 'during') {
        const x = days[now - first];
        $('[data-trip-today-kicker]').textContent = `Today · Day ${now - first + 1} · ${label(now)}`;
        $('[data-trip-today-title]').textContent = x.title;
        $('[data-trip-today-text]').textContent = x.text;
        $('[data-trip-today-stay]').textContent = x.where ? `Tonight: ${x.where}${hotel(x.where) ? `, ${hotel(x.where)}` : ''}` : 'Your last day. Safe travels.';
        $('[data-trip-today-call]').innerHTML = callButtons('your guide', g.phone, g.whatsapp);
      }

      // before: the checklist and the weather
      const before = $('[data-trip-before]');
      before.hidden = mode !== 'before';
      if (mode === 'before') {
        const list = t.checklist || [
          'Your passport, valid for at least six months after you arrive',
          'Your visa approval letter, on your phone and printed',
          'Travel insurance, with the policy number to hand',
          'Your flights to and from Paro, booked',
          'Packed for the season: see the list in the planning guide',
          'A little cash in US dollars or Indian rupees, and a card'
        ];
        const key = `nt-trip-${code}`;
        let ticked = [];
        try { ticked = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { /* private mode */ }
        $('[data-trip-check]').innerHTML = list.map((item, i) => `<li><label><input type="checkbox" data-i="${i}"${ticked.includes(i) ? ' checked' : ''}><span>${esc(item).replace('the planning guide', '<a href="planning-guide.html#pack">the planning guide</a>')}</span></label></li>`).join('');
        $$('[data-trip-check] input').forEach(box => box.addEventListener('change', () => {
          const on = $$('[data-trip-check] input').filter(b => b.checked).map(b => +b.dataset.i);
          try { localStorage.setItem(key, JSON.stringify(on)); } catch (e) { /* private mode */ }
        }));
        const months = [...new Set(days.map(x => new Date(x.n * DAY).getUTCMonth()))];
        const M = AC.MONTHS || [];
        $('[data-trip-weather]').innerHTML = `<h3 class="tweather__h">The weather</h3>` + months.map(m => M[m] ? `<div class="tweather__m">
            <p class="tweather__name">${MON[m]} in Thimphu</p>
            <p class="tweather__temps"><strong>${M[m].hi}°</strong><span>by day</span><strong>${M[m].lo < 0 ? `−${-M[m].lo}` : M[m].lo}°</strong><span>at night</span></p>
            <p class="tweather__note">${esc(M[m].note || '')}</p>
          </div>` : '').join('') + '<p class="tweather__more"><a href="when-to-go.html">Month by month</a></p>';
      }

      // after: the album and the rest
      $('[data-trip-after]').hidden = mode !== 'after';
      const album = $('[data-trip-album]');
      album.hidden = !t.album;
      if (t.album) $('[data-trip-album-link]').href = t.album;

      $$('[data-trip-section]').forEach(el => { el.hidden = false; });
      NT.measureAll && NT.measureAll();
    }

    addEventListener('hashchange', show);
    show();
  }

  NT.register('trip', initTrip);
})(window.NT);
