/* =============================================================================
   Nature Tours and Travels Paro: trip planner
   The form on the Plan page, its summary, and the email and WhatsApp messages.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, SITE, doc, REDUCE, $, $$, clamp, esc, plural, debounce, waLink, scrollToEl, photoURL, byId, toast } = NT;

  /* ---------------------------------------------------------------------------
     Trip builder. The plan is saved through NT.trip (core/trip-store.js), so
     choices made on other pages ("Add to the planner") show up here.
     ------------------------------------------------------------------------ */
  // keys kept from the first version so saved plans still load
  const STAYS = { comfort: '3-star', boutique: '4-star', luxury: '5-star' };
  const NOUN = { culture: 'sightseeing trip', festival: 'festival trip', trek: 'trekking trip', slow: 'easy-paced trip', mixed: 'trip' };
  const PLANNER_STYLES = Object.keys(NOUN);
  const LIMITS = { adults: [1, 12], kids: [0, 10], infants: [0, 6] };
  const MUSTS = Object.assign(
    { taktsang: (AC.MUST_EXTRA || {}).taktsang || 'Tiger’s Nest hike' },
    Object.fromEntries(Object.entries(AC.EXPERIENCES || {}).map(([k, x]) => [k, x.short || x.title])),
    (AC.MUST_EXTRA || {}).cranes ? { cranes: AC.MUST_EXTRA.cranes } : {}
  );
  // Regional visitors (India, Bangladesh, the Maldives) have their own entry rules and fees
  const PASS = { intl: 'International', regional: 'Regional' };
  const REGIONS = { india: 'India', bangladesh: 'Bangladesh', maldives: 'Maldives' };
  const REGION_NOTES = {
    india: 'No visa needed. We arrange your entry permit; bring a passport or a voter ID card. The daily fee is Nu 1,200 a night.',
    bangladesh: 'You can get your visa on arrival; we prepare the papers. The first 15,000 Bangladeshi visitors each year pay a daily fee of US$15.',
    maldives: 'You can get your visa on arrival; we prepare the papers and confirm the daily fee in your quote.'
  };
  // How they reach Bhutan: most fly into Paro; many from India come by road through Phuentsholing
  const ARRIVE = { fly: 'Flying into Paro', road: 'By road from India', unsure: 'Not sure yet' };
  const ARRIVE_NOTES = {
    fly: 'Drukair and Bhutan Airlines fly to Paro, from Delhi, Kolkata and other cities in the region. We can help book the flights.',
    road: 'Most people cross at Phuentsholing, coming from Bagdogra airport or New Jalpaiguri station. <a href="bhutan-by-road-from-india.html">How the road trip works</a>',
    unsure: 'That’s fine. We’ll suggest the easiest way in from where you live.'
  };
  const state = { style: 'culture', nights: 7, month: -1, date: '', arrive: '', flights: false, adults: 2, kids: 0, infants: 0, pass: '', region: '', stay: 'boutique', musts: [], journey: null };
  let form, els = {};

  // Dates are calendar days in the visitor's own time zone (yyyy-mm-dd from <input type="date">)
  function parseDate(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fmtDate = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  function leaving() {
    const d = parseDate(state.date);
    if (!d) return null;
    d.setDate(d.getDate() + state.nights);
    return d;
  }
  function whenText() {
    const d = parseDate(state.date);
    if (d) return `${fmtDate(d)} to ${fmtDate(leaving())}`;
    return state.month < 0 ? 'Flexible' : AC.MONTHS[state.month].name;
  }
  function arriveText() {
    if (!state.arrive) return '';
    return ARRIVE[state.arrive] + (state.arrive === 'fly' && state.flights ? ', help with flights' : '');
  }

  // Saved plans are checked field by field, so an old or edited one can't break the form
  function load() {
    const s = NT.trip.read();
    if (PLANNER_STYLES.includes(s.style)) state.style = s.style;
    if (Number.isInteger(s.nights)) state.nights = clamp(s.nights, 3, 16);
    if (Number.isInteger(s.month)) state.month = clamp(s.month, -1, 11);
    if (typeof s.date === 'string' && parseDate(s.date) && parseDate(s.date) >= today()) state.date = s.date;
    if (ARRIVE[s.arrive]) state.arrive = s.arrive;
    state.flights = s.flights === true;
    Object.keys(LIMITS).forEach(k => { if (Number.isInteger(s[k])) state[k] = clamp(s[k], LIMITS[k][0], LIMITS[k][1]); });
    if (PASS[s.pass]) state.pass = s.pass;
    if (REGIONS[s.region]) state.region = s.region;
    if (STAYS[s.stay]) state.stay = s.stay;
    if (Array.isArray(s.musts)) state.musts = s.musts.filter(k => MUSTS[k]);
    if (s.journey && byId[s.journey]) state.journey = s.journey;
  }
  function save() {
    NT.trip.write(state);
  }

  function setJourney(j) {
    state.journey = j.id;
    // special-interest trips have no button of their own in the planner
    state.style = PLANNER_STYLES.includes(j.style) ? j.style : 'mixed';
    state.nights = clamp(j.days - 1, 3, 16);
  }
  function toggleMust(k) {
    if (!MUSTS[k]) return false;
    const on = !state.musts.includes(k);
    state.musts = on ? state.musts.concat(k) : state.musts.filter(x => x !== k);
    return on;
  }

  /* Other pages link here with a plain #name that says what to set:
     #trip-<itinerary id>, #month-<month name>, #regional, or
     #regional-india / #regional-bangladesh / #regional-maldives. */
  function applyHash() {
    const h = location.hash.slice(1).toLowerCase();
    let msg = '', target = '#plan', m;
    if ((m = /^trip-([\w-]+)$/.exec(h)) && byId[m[1]]) {
      setJourney(byId[m[1]]);
      msg = `Planner set to ${byId[m[1]].name}`;
    } else if ((m = /^month-([a-z]+)$/.exec(h))) {
      const i = AC.MONTHS.findIndex(x => x.name.toLowerCase() === m[1]);
      if (i < 0) return;
      state.month = i;
      msg = `Planner set to ${AC.MONTHS[i].name}`;
    } else if ((m = /^regional(?:-(india|bangladesh|maldives))?$/.exec(h))) {
      state.pass = 'regional';
      if (m[1]) state.region = m[1];
      msg = m[1] ? `Planner set to Regional (${REGIONS[m[1]]})` : 'Planner set to Regional. Pick your country.';
      target = '#step-pass';
    } else return;
    // drop the #name, so reloading the page doesn't undo changes made since
    history.replaceState(null, '', location.pathname + location.search);
    update();
    requestAnimationFrame(() => { scrollToEl(target, true); toast(msg); });
  }

  const days = () => state.nights + 1;
  function title() {
    const j = state.journey && byId[state.journey];
    return j ? j.name : `${days()}-day ${NOUN[state.style]}`;
  }
  function route() {
    const j = state.journey && byId[state.journey];
    if (j) return j.route;
    const n = state.nights;
    if (state.style === 'trek') {
      if (n >= 11) return ['Paro', 'Jomolhari trek', 'Thimphu', 'Punakha'];
      if (n >= 7) return ['Paro', 'Druk Path trek', 'Thimphu'].concat(n >= 9 ? ['Punakha'] : []);
      return ['Paro', 'Haa', 'Thimphu'];
    }
    if (n <= 4) return state.style === 'slow' ? ['Paro', 'Haa'] : ['Paro', 'Thimphu'];
    if (n <= 6) return ['Paro', 'Thimphu', 'Punakha'];
    if (n <= 9) return ['Paro', 'Thimphu', 'Punakha', 'Phobjikha'];
    if (n <= 13) return ['Paro', 'Thimphu', 'Punakha', 'Phobjikha', 'Trongsa', 'Bumthang'];
    return ['Paro', 'Haa', 'Thimphu', 'Punakha', 'Phobjikha', 'Trongsa', 'Bumthang'];
  }
  function passText() {
    if (state.pass === 'regional') return state.region ? `Regional (${REGIONS[state.region]})` : 'Regional';
    return PASS[state.pass] || '';
  }
  function who() {
    const p = [plural(state.adults, 'adult')];
    if (state.kids) p.push(plural(state.kids, 'child', 'children'));
    if (state.infants) p.push(plural(state.infants, 'little one'));
    return p.join(', ');
  }
  const mustNames = () => state.musts.map(k => MUSTS[k]);
  function bestMatch() {
    const pool = AC.JOURNEYS.filter(j => state.style === 'mixed' || j.style === state.style);
    return (pool.length ? pool : AC.JOURNEYS).reduce((b, j) => (Math.abs(j.days - days()) < Math.abs(b.days - days()) ? j : b));
  }

  function syncControls() {
    form.elements.style.value = state.style;
    form.elements.stay.value = state.stay;
    form.elements.pass.value = state.pass;
    els.region.hidden = state.pass !== 'regional';
    $$('[data-region]', els.region).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.region === state.region)));
    els.regionNote.textContent = REGION_NOTES[state.region] || '';
    els.nights.value = state.nights;
    els.nights.style.setProperty('--p', `${((state.nights - 3) / 13) * 100}%`);
    els.nightsOut.textContent = days();
    els.nightsN.textContent = state.nights;
    els.journeySel.value = state.journey || '';
    const hasDate = !!state.date || els.hasDate.checked;
    els.hasDate.checked = hasDate;
    els.dateField.hidden = !hasDate;
    if (els.dateIn.value !== state.date) els.dateIn.value = state.date;
    els.dateNote.textContent = state.date ? `You’d leave on ${fmtDate(leaving())}, after ${plural(state.nights, 'night')}.` : '';
    $$('[data-arrive]', form).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.arrive === state.arrive)));
    els.arriveNote.innerHTML = ARRIVE_NOTES[state.arrive] || '';
    els.flightHelp.hidden = state.arrive !== 'fly';
    els.flights.checked = state.flights;
    $$('.quick .pill', form).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.nights === state.nights)));
    $$('#month-chips .chip', form).forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.month === state.month)));
    $$('#must-chips .chip', form).forEach(b => b.setAttribute('aria-pressed', String(state.musts.includes(b.dataset.must))));
    $$('.stepper', form).forEach(st => {
      const f = st.dataset.field;
      $('output', st).textContent = state[f];
      $('[data-delta="-1"]', st).disabled = state[f] <= LIMITS[f][0];
      $('[data-delta="1"]', st).disabled = state[f] >= LIMITS[f][1];
    });
  }

  function render() {
    const st = AC.STYLES[state.style];
    const j = state.journey && byId[state.journey];
    const imgKey = j ? j.photo : st.photo;
    const src = photoURL(imgKey, 800);
    if (els.img.getAttribute('src') !== src) {
      els.img.classList.add('is-loading');
      els.img.onload = () => els.img.classList.remove('is-loading');
      els.img.src = src;
    }
    els.label.textContent = j ? `Your trip · ${days()} days` : 'Your trip';
    els.title.textContent = title();
    els.route.innerHTML = route().map((r, i) => `<span style="animation-delay:${i * 40}ms">${esc(r)}</span>`).join('<i aria-hidden="true">→</i>');
    els.when.textContent = whenText();
    els.arrive.textContent = arriveText() || 'Not chosen yet';
    els.arrive.classList.toggle('is-empty', !state.arrive);
    els.who.textContent = who();
    els.pass.textContent = passText() || 'Not chosen yet';
    els.pass.classList.toggle('is-empty', !state.pass);
    els.stay.textContent = STAYS[state.stay];
    els.must.textContent = state.musts.length ? mustNames().join(', ') : 'None';

    let hint = '', warn = false;
    if (state.month >= 0) {
      const m = AC.MONTHS[state.month];
      if (state.style === 'trek' && m.trek === 1) { hint = `${m.name} isn’t a good month for high treks. March to May or October to November is better, or we can plan lower walks.`; warn = true; }
      else if (m.fests.length) hint = `${m.name}: ${m.fests.slice(0, 2).join('; ')}`;
    }
    if (state.style === 'trek' && state.nights < 7) { hint = 'A camping trek needs at least 7 nights. With fewer, we’ll plan day walks instead.'; warn = true; }
    if (state.musts.includes('cranes') && state.month >= 2 && state.month <= 8) { hint = 'The cranes are in Phobjikha from late October to February.'; warn = true; }
    els.fest.hidden = !hint;
    els.fest.textContent = hint;
    els.fest.classList.toggle('is-warn', warn);

    if (j) els.match.innerHTML = `Based on <button type="button" class="link-chevron" data-open="${j.id}">${esc(j.name)}</button>`;
    else {
      const m = bestMatch();
      els.match.innerHTML = `Closest sample itinerary: <button type="button" class="link-chevron" data-open="${m.id}">${esc(m.name)}, ${m.days} days</button>`;
    }
    els.barTitle.textContent = `${days()} days · ${st.short}`;
    els.barSub.textContent = plural(state.adults + state.kids + state.infants, 'traveller');
    setLinks();
    save();
  }

  /* The send buttons are plain links, so they work wherever mailto: and
     wa.me links do. Their addresses are rebuilt whenever the plan changes. */
  const mailto = () => `mailto:${SITE.email}?subject=${encodeURIComponent(`Price request: ${title()}`)}&body=${encodeURIComponent(message())}`;
  function setLinks() {
    els.sendEmail.href = mailto();
    els.sendWa.href = waLink(message());
  }

  function update() { syncControls(); render(); }

  function message() {
    const v = n => (form.elements[n].value || '').trim();
    const lines = [
      'Kuzuzangpo la. Please send me an itinerary and a price for this trip.',
      '',
      `Trip: ${title()} (${plural(state.nights, 'night')})`,
      `Type of trip: ${AC.STYLES[state.style].label}`,
      `Route: ${route().join(' → ')}`,
      `When: ${whenText()}`,
      ...(state.arrive ? [`Getting there: ${arriveText()}`] : []),
      `Travellers: ${who()}`,
      ...(state.pass ? [`Passports: ${passText()}`] : []),
      `Hotels: ${STAYS[state.stay]}`,
      `Must-sees: ${state.musts.length ? mustNames().join(', ') : 'None'}`,
      '',
      `Name: ${v('name')}`
    ];
    [['country', 'Country'], ['email', 'Email'], ['phone', 'WhatsApp'], ['budget', 'Budget'], ['notes', 'Notes']].forEach(([k, label]) => {
      if (v(k)) lines.push(`${label}: ${v(k)}`);
    });
    return lines.join('\n');
  }

  function setError(name, msg) {
    const input = form.elements[name];
    const field = input.closest('.pfield');
    field.classList.toggle('has-error', !!msg);
    input.setAttribute('aria-invalid', String(!!msg));
    const err = $(`#err-${name}`);
    if (err) err.textContent = msg || '';
    if (msg) input.setAttribute('aria-describedby', `err-${name}`); else input.removeAttribute('aria-describedby');
  }
  function validate() {
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    let first = null;
    if (!name) { setError('name', 'Please add your name.'); first = 'name'; } else setError('name', '');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('email', 'That email address doesn’t look right.'); first = first || 'email'; }
    else setError('email', '');
    if (first) { form.elements[first].focus(); return false; }
    return true;
  }

  /* The page can't tell whether a message was actually sent, so the box
     below only explains the last step and shows the text to copy. */
  function showSent(via) {
    const sent = $('#sent');
    const wa = `${SITE.phone} on WhatsApp`;
    $('#sent-title').textContent = via ? 'Last step: press send' : 'Copy the message';
    $('#sent-text').textContent = via === 'email'
      ? `Your email app should open with the message filled in; press send there. If nothing opens, copy the message below and email it to ${SITE.email}.`
      : via === 'whatsapp'
        ? `WhatsApp should open with the message filled in; press send there. If it doesn’t, copy the message below and send it to ${wa}.`
        : `Select the message below and copy it, then send it to ${SITE.email} or ${wa}.`;
    $('#sent-msg').textContent = message();
    const box = $('.sent__msg', sent);
    box.open = !via;
    sent.hidden = false;
    requestAnimationFrame(() => sent.scrollIntoView({ behavior: REDUCE ? 'auto' : 'smooth', block: 'nearest' }));
    if (!via) {
      const r = doc.createRange();
      r.selectNodeContents($('#sent-msg'));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
  }
  function onSend(e) {
    const a = e.currentTarget;
    if (!validate()) { e.preventDefault(); toast('Add your name first'); return; }
    a.href = a.dataset.send === 'email' ? mailto() : waLink(message());
    showSent(a.dataset.send);
  }
  function copyTrip() {
    if (!validate()) { toast('Add your name first'); return; }
    const fail = () => showSent(null);
    try {
      navigator.clipboard.writeText(message()).then(() => toast('Copied. Paste it into an email or WhatsApp message to us.'), fail);
    } catch (err) { fail(); }
  }

  function init() {
    form = $('#planner');
    if (!form) return;
    els = {
      nights: $('#nights'), nightsOut: $('#nights-out span'), img: $('#sum-img'), label: $('.summary__head p'),
      title: $('#sum-title'), route: $('#sum-route'), when: $('#sum-when'), who: $('#sum-who'), pass: $('#sum-pass'),
      stay: $('#sum-stay'), must: $('#sum-must'), fest: $('#sum-fest'), match: $('#sum-match'),
      region: $('#region'), regionNote: $('#region-note'), nightsN: $('#nights-n'), journeySel: $('#f-journey'),
      hasDate: $('#f-hasdate'), dateField: $('#date-field'), dateIn: $('#f-date'), dateNote: $('#date-note'),
      arrive: $('#sum-arrive'), arriveNote: $('#arrive-note'), flightHelp: $('#flight-help'), flights: $('#f-flights'), lenHint: $('#len-hint'),
      barTitle: $('#bar-title'), barSub: $('#bar-sub'), sendEmail: $('#send-email'), sendWa: $('#send-wa')
    };
    load();

    $('#month-chips').innerHTML = '<button type="button" class="chip" data-month="-1">Flexible</button>' +
      AC.MONTHS.map((m, i) => `<button type="button" class="chip chip--m" data-month="${i}" style="--c:${AC.SEASONS[m.season].color}" aria-label="${m.name}">${m.name.slice(0, 3)}</button>`).join('');
    els.journeySel.insertAdjacentHTML('beforeend', AC.JOURNEYS.map(j => `<option value="${j.id}">${esc(j.name)}, ${j.days} days</option>`).join(''));
    const lens = AC.JOURNEYS.map(j => j.days);
    els.lenHint.textContent = `Our sample itineraries run from ${Math.min(...lens)} to ${Math.max(...lens)} days. Day one is the day you land.`;
    els.dateIn.min = iso(today());
    $('#must-chips').innerHTML = Object.entries(MUSTS).map(([k, label]) => `<button type="button" class="chip chip--must" data-must="${k}">${esc(label)}</button>`).join('');

    form.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'style') { state.style = t.value; state.journey = null; update(); }
      if (t.name === 'stay') { state.stay = t.value; update(); }
      if (t.name === 'pass') { state.pass = t.value; update(); }
    });
    els.region.addEventListener('click', e => {
      const b = e.target.closest('[data-region]');
      if (!b) return;
      state.region = b.dataset.region;
      update();
    });
    els.journeySel.addEventListener('change', () => {
      const j = byId[els.journeySel.value];
      if (j) setJourney(j); else state.journey = null;
      update();
    });
    els.hasDate.addEventListener('change', () => {
      if (!els.hasDate.checked) state.date = '';
      update();
      if (els.hasDate.checked) els.dateIn.focus();
    });
    els.dateIn.addEventListener('change', () => {
      const d = parseDate(els.dateIn.value);
      state.date = d && d >= today() ? els.dateIn.value : '';
      if (state.date) state.month = d.getMonth();
      update();
    });
    $$('[data-arrive]', form).forEach(b => b.addEventListener('click', () => {
      state.arrive = state.arrive === b.dataset.arrive ? '' : b.dataset.arrive;
      if (state.arrive !== 'fly') state.flights = false;
      update();
    }));
    els.flights.addEventListener('change', () => { state.flights = els.flights.checked; update(); });
    els.nights.addEventListener('input', () => { state.nights = +els.nights.value; state.journey = null; update(); });
    $$('.quick .pill', form).forEach(b => b.addEventListener('click', () => { state.nights = +b.dataset.nights; state.journey = null; update(); }));
    $('#month-chips').addEventListener('click', e => {
      const b = e.target.closest('[data-month]');
      if (!b) return;
      state.month = +b.dataset.month;
      state.date = '';
      els.hasDate.checked = false;
      update();
    });
    $('#must-chips').addEventListener('click', e => {
      const b = e.target.closest('[data-must]');
      if (!b) return;
      toggleMust(b.dataset.must);
      update();
    });
    $$('.stepper', form).forEach(st => st.addEventListener('click', e => {
      const b = e.target.closest('[data-delta]');
      if (!b) return;
      const f = st.dataset.field;
      const v = clamp(state[f] + +b.dataset.delta, LIMITS[f][0], LIMITS[f][1]);
      if (v === state[f]) return;
      state[f] = v;
      const out = $('output', st);
      out.classList.remove('bump');
      void out.offsetWidth;
      out.classList.add('bump');
      update();
    }));
    ['name', 'email'].forEach(n => form.elements[n].addEventListener('input', () => {
      if (form.elements[n].closest('.pfield').classList.contains('has-error')) setError(n, '');
    }));
    // keep the send links' text in step with what's typed
    ['name', 'email', 'country', 'phone', 'budget', 'notes'].forEach(n => form.elements[n].addEventListener('input', debounce(setLinks, 250)));
    [els.sendEmail, els.sendWa].forEach(a => a.addEventListener('click', onSend));
    $('#copy-trip').addEventListener('click', copyTrip);
    form.addEventListener('submit', e => { e.preventDefault(); els.sendEmail.click(); });

    // Floating summary bar (small screens): shown while the form steps fill
    // the screen, hidden again once the real summary comes into view.
    const bar = $('#plan-bar');
    let inSteps = false, sumSeen = false;
    const syncBar = () => {
      const show = inSteps && !sumSeen && innerWidth < 1069;
      bar.classList.toggle('is-shown', show);
      doc.body.classList.toggle('has-bar', show);
    };
    const last = entries => entries[entries.length - 1];
    new IntersectionObserver(entries => { inSteps = last(entries).isIntersecting; syncBar(); },
      { rootMargin: '0px 0px -40% 0px' }).observe($('.planner__steps'));
    new IntersectionObserver(entries => { sumSeen = last(entries).intersectionRatio > .12; syncBar(); },
      { threshold: [0, .12, .3] }).observe($('#summary'));
    addEventListener('resize', debounce(syncBar, 150));

    update();
    applyHash();
    addEventListener('hashchange', applyHash);

    // Used by "Use this itinerary" in the pop-up on this page (components/journeys.js)
    NT.planner = { useJourney(j) { setJourney(j); update(); } };
  }

  NT.register('planner', init);
})(window.NT);
