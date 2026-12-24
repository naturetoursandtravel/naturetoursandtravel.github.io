/* =============================================================================
   Nature Tours and Travels Paro: email sign-up forms
   <form data-signup data-subject="The planning guide, please"> with an email
   field and, optionally, a "letter" checkbox (the yearly letter from Paro).

   With a mailing list set up (AC.OWNER.newsletter.action in data/owner.js),
   the form is sent to it. Without one, nothing is sent behind the visitor's
   back: the form checks the address, then offers a ready-written email (or
   WhatsApp message) to us that they send themselves.

   <form data-signup data-enquiry>: an enquiry instead of a sign-up. Every
   named field goes into the message, under its name; it is never sent to a
   mailing list.
   ========================================================================== */
(function (NT) {
  'use strict';

  const { AC, SITE, $$, esc, waLink, toast } = NT;
  const NL = (AC.OWNER && AC.OWNER.newsletter) || {};
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function initSignup() {
    $$('form[data-signup]').forEach(form => {
      const input = form.querySelector('input[type="email"]');
      const letter = form.querySelector('input[name="letter"]');
      const done = form.querySelector('.signup__done');
      if (!input) return;
      input.addEventListener('input', () => input.removeAttribute('aria-invalid'));

      const enquiry = form.hasAttribute('data-enquiry');
      form.addEventListener('input', e => { if (e.target.removeAttribute) e.target.removeAttribute('aria-invalid'); });

      form.addEventListener('submit', e => {
        e.preventDefault();
        const email = input.value.trim();
        const missing = [...form.querySelectorAll('[required]')].filter(f => f !== input && !f.value.trim());
        if (missing.length) {
          missing.forEach(f => f.setAttribute('aria-invalid', 'true'));
          missing[0].focus();
          toast('Please fill in the marked fields.');
          return;
        }
        if (!EMAIL.test(email)) {
          input.setAttribute('aria-invalid', 'true');
          input.focus();
          toast('Please check your email address.');
          return;
        }
        const subject = form.dataset.subject || 'Please add me to your list';
        const wantsLetter = !!(letter && letter.checked);

        // a mailing list: send the form to it, as the list's own sign-up form would
        if (NL.action && !enquiry) {
          const out = document.createElement('form');
          out.method = 'post';
          out.action = NL.action;
          out.hidden = true;
          const add = (name, value) => { const i = document.createElement('input'); i.type = 'hidden'; i.name = name; i.value = value; out.appendChild(i); };
          add(NL.field || 'email', email);
          if (wantsLetter) add('tag', 'yearly-letter');
          document.body.appendChild(out);
          out.submit();
          return;
        }

        // no list yet: a message to us, which the visitor sends
        const fields = enquiry
          ? [...form.elements].filter(f => f.name && f.type !== 'checkbox' && f.value.trim()).map(f => `${f.name === 'email' ? 'Email' : f.name}: ${f.value.trim()}`).join('\n')
          : `My email: ${email}`;
        const text = `${subject}\n\n${fields}${wantsLetter ? '\nI’d also like the yearly letter from Paro.' : ''}`;
        const mail = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
        if (done) {
          done.innerHTML = `<strong>Nearly there</strong>Send us this request and we’ll reply to ${esc(email)}. The button opens your email app with the message written.
            <br><a class="btn btn--primary" href="${esc(mail)}">Send by email</a><a class="btn btn--glass" href="${esc(waLink(text))}" rel="noopener" target="_blank">Or on WhatsApp</a>`;
          done.hidden = false;
          done.setAttribute('tabindex', '-1');
          done.focus({ preventScroll: true });
        }
      });
    });
  }

  NT.register('signup', initSignup);
})(window.NT);
