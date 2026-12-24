/* =============================================================================
   Nature Tours and Travels Paro: book a 15-minute call
   In any element with data-call. If AC.OWNER.callLink is set (Calendly,
   Cal.com...), a button opens it. Otherwise the visitor picks a day and a time,
   shown in their own time and in Bhutan time, and sends the request on
   WhatsApp or by email; we confirm by reply. Nothing is booked automatically,
   and the page never says it is.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, SITE, $, $$, esc, waLink } = NT;
  const O = AC.OWNER || {};
  const BT = 360; // Bhutan is UTC+6, all year
  const STEP = 30;
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const mins = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  let fmtLocal, fmtBhutan, zone = '';
  try {
    fmtLocal = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
    fmtBhutan = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Thimphu' });
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch (e) { /* very old browser: times in Bhutan only */ }
  const sameAsBhutan = -new Date().getTimezoneOffset() === BT;

  /* The next 14 days in Bhutan (from tomorrow), skipping days the office is closed */
  function nextDays() {
    const oh = O.officeHours;
    const out = [];
    const now = new Date(Date.now() + BT * 60000);
    for (let i = 1; out.length < 14 && i < 30; i++) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + i));
      if (oh && oh.days && !oh.days.includes(d.getUTCDay())) continue;
      out.push({ y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), dow: d.getUTCDay() });
    }
    return out;
  }
  /* Times on that day, in Bhutan minutes after midnight: within office hours if
     we have them, otherwise Bhutan daytime, and we confirm. */
  function times() {
    const oh = O.officeHours;
    const from = oh && oh.from ? mins(oh.from) : 8 * 60;
    const to = oh && oh.to ? mins(oh.to) : 20 * 60;
    const out = [];
    for (let m = from; m + 15 <= to; m += STEP) out.push(m);
    return out;
  }
  const instant = (day, m) => new Date(Date.UTC(day.y, day.m, day.d, 0, m - BT));
  const local = (day, m) => (fmtLocal ? fmtLocal.format(instant(day, m)) : hhmm(m));
  const bhutan = (day, m) => (fmtBhutan ? fmtBhutan.format(instant(day, m)) : hhmm(m));
  // the visitor's own date, which can differ from Bhutan's for people far west
  function localDay(day, m) {
    try { return new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' }).format(instant(day, m)); }
    catch (e) { return `${DOW[day.dow]} ${day.d} ${MON[day.m]}`; }
  }

  function render(host) {
    if (O.callLink) {
      host.innerHTML = `<div class="call">
        <div><h2 class="call__title">Book a 15-minute call</h2><p class="call__text">Pick a time that suits you and talk to us before you decide anything. We’ll answer your questions and tell you honestly what will and won’t work.</p></div>
        <div class="call__form"><p><a class="btn btn--primary btn--lg" href="${esc(O.callLink)}" target="_blank" rel="noopener">Choose a time</a></p><p class="call__note">Opens our booking page in a new tab.</p></div>
      </div>`;
      return;
    }

    const days = nextDays();
    const slots = times();
    const state = { day: 0, time: null, how: 'WhatsApp call' };
    const id = `call-${Math.random().toString(36).slice(2, 7)}`;
    host.innerHTML = `<div class="call">
      <div>
        <h2 class="call__title">Book a 15-minute call</h2>
        <p class="call__text">Talk to us before you decide anything. Pick a day and a time in your own time zone, send it to us, and we’ll confirm it or suggest another.</p>
        ${O.officeHours ? '' : (NT.todo ? NT.todo('A booking link or office hours', 'Add <code>callLink</code> (Calendly, Cal.com, a Google appointment page) or <code>officeHours</code> in <code>assets/js/data/owner.js</code>. Until then, the times here are Bhutan daytime and you confirm each request.') : '')}
      </div>
      <form class="call__form" novalidate>
        <div><span class="call__label" id="${id}-d">Day (Bhutan date)</span><div class="call__days" role="group" aria-labelledby="${id}-d">${days.map((d, i) => `<button type="button" class="call__day" data-i="${i}" aria-pressed="${i === 0}"><span>${DOW[d.dow]}</span><strong>${d.d}</strong><span>${MON[d.m]}</span></button>`).join('')}</div></div>
        <div><span class="call__label" id="${id}-t">Time, ${sameAsBhutan ? 'the same in Paro' : `your time${zone ? ` (${esc(zone.replace(/_/g, ' '))})` : ''}`}</span><div class="call__times" role="group" aria-labelledby="${id}-t"></div></div>
        <div class="call__row">
          <label><span class="call__label">Your name</span><input class="field" name="name" autocomplete="name" placeholder="Name"></label>
          <label><span class="call__label">How should we call?</span><select class="field" name="how"><option>WhatsApp call</option><option>Phone call</option><option>Google Meet</option><option>Zoom</option></select></label>
        </div>
        <label><span class="call__label">What would you like to talk about? (optional)</span><input class="field" name="about" placeholder="e.g. a family trip in October"></label>
        <p class="call__summary" aria-live="polite"></p>
        <div class="call__actions">
          <a class="btn btn--primary" data-send="wa" href="#" target="_blank" rel="noopener">Send on WhatsApp</a>
          <a class="btn btn--ghost" data-send="mail" href="#">Send by email</a>
        </div>
        <p class="call__note">The request goes to ${esc(SITE.email)} or ${esc(SITE.phone)}. The call is booked once we reply.</p>
      </form>
    </div>`;

    const form = $('form', host);
    const timesEl = $('.call__times', host);
    const summary = $('.call__summary', host);
    const wa = $('[data-send="wa"]', host);
    const mail = $('[data-send="mail"]', host);

    function drawTimes() {
      const day = days[state.day];
      timesEl.innerHTML = slots.map(m => {
        const lbl = local(day, m);
        const bt = bhutan(day, m);
        return `<button type="button" class="chip" data-m="${m}" aria-pressed="${state.time === m}" title="${esc(bt)} in Paro">${esc(lbl)}</button>`;
      }).join('');
    }
    function message() {
      const day = days[state.day];
      const m = state.time;
      const name = form.elements.name.value.trim();
      const about = form.elements.about.value.trim();
      const when = `${DOW[day.dow]} ${day.d} ${MON[day.m]} ${day.y}, ${bhutan(day, m)} Bhutan time${sameAsBhutan ? '' : ` (${localDay(day, m)}, ${local(day, m)} my time${zone ? `, ${zone}` : ''})`}`;
      return [
        'Kuzuzangpo la. I’d like a 15-minute call about a trip to Bhutan.',
        `Time: ${when}`,
        `By: ${form.elements.how.value}`,
        name ? `Name: ${name}` : '',
        about ? `About: ${about}` : ''
      ].filter(Boolean).join('\n');
    }
    function update() {
      const day = days[state.day];
      const ready = state.time !== null;
      if (!ready) {
        summary.innerHTML = 'Pick a time above.';
      } else {
        const m = state.time;
        summary.innerHTML = sameAsBhutan
          ? `<strong>${esc(localDay(day, m))}, ${esc(local(day, m))}</strong>, the same time in Paro.`
          : `<strong>${esc(localDay(day, m))}, ${esc(local(day, m))}</strong> your time is <strong>${esc(bhutan(day, m))}</strong> in Paro.`;
      }
      [wa, mail].forEach(a => { a.setAttribute('aria-disabled', String(!ready)); a.classList.toggle('is-disabled', !ready); });
      if (ready) {
        const text = message();
        wa.href = waLink(text);
        mail.href = `mailto:${SITE.email}?subject=${encodeURIComponent('A 15-minute call')}&body=${encodeURIComponent(text)}`;
      } else { wa.href = '#'; mail.href = '#'; }
    }

    $('.call__days', host).addEventListener('click', e => {
      const b = e.target.closest('.call__day');
      if (!b) return;
      state.day = +b.dataset.i;
      $$('.call__day', host).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      drawTimes();
      update();
    });
    timesEl.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      state.time = +b.dataset.m;
      $$('.chip', timesEl).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      update();
    });
    form.addEventListener('input', update);
    form.addEventListener('submit', e => e.preventDefault());
    [wa, mail].forEach(a => a.addEventListener('click', e => {
      if (state.time === null) { e.preventDefault(); NT.toast('Pick a time first'); return; }
      if (a === mail) NT.toast(`If no email opens, write to ${SITE.email}`);
    }));
    drawTimes();
    update();
  }

  function initCall() { $$('[data-call]').forEach(render); }
  NT.register('call', initCall);
})(window.NT);
