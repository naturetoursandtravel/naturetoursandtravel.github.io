/* =============================================================================
   Nature Tours and Travels Paro: details only the owner can give
   Reviews, guides, the founder's story, credentials, policies, reply time,
   office hours and the links to your profiles and services.

   Nothing here is made up: every item starts empty. While `draft` is true the
   site shows a dashed "To add before launch" box wherever an item is still
   empty, so you can see what's missing. Fill in what you have, then set
   `draft: false`: anything still empty is then simply left out of the site.

   Write text the way you'd say it to a guest. Keep the quotes around text.
   ========================================================================== */
window.AC = window.AC || {};

(function (AC) {
  'use strict';

  AC.OWNER = {
    draft: true,

    /* The web address the site will live at, e.g. 'https://www.naturetoursparo.bt'.
       Used for search engines (links in structured data, the sitemap). */
    site: 'https://naturetoursandtravel.github.io',

    /* One line that says what makes you different, shown at the top of the
       About page. Some ideas are in README.md. */
    tagline: '',

    /* The year the company started, e.g. 2011 */
    founded: null,

    /* How quickly you answer, in hours, e.g. 12 shows
       "We reply within 12 hours, Bhutan time." */
    replyHours: null,

    /* When someone is at the desk, in Bhutan time. days: 0 = Sunday ... 6 = Saturday.
       e.g. { days: [1, 2, 3, 4, 5, 6], from: '09:00', to: '18:00' } */
    officeHours: null,

    /* Memberships and licences, as you'd like them shown.
       Your business licence number is in data/site.js. */
    credentials: {
      abto: '',        // e.g. 'Member of the Association of Bhutanese Tour Operators (ABTO), no. 123'
      guides: ''       // e.g. 'Every guide holds a Department of Tourism guide licence, renewed every year'
    },

    /* Your public profiles. Reviews are never written here: they come from these. */
    profiles: {
      google: '',      // your Google Business Profile link (the "Share" link in Google Maps)
      googleReview: '',// the "Ask for reviews" link from your Google Business Profile
      tripadvisor: '', // your TripAdvisor page
      instagram: '',
      facebook: '',
      youtube: ''
    },

    /* Reviews copied word for word from Google or TripAdvisor, with a link to each.
       { name: 'Priya S.', from: 'Mumbai', date: '2026-10', rating: 5,
         text: '...', source: 'google' | 'tripadvisor', url: 'https://...' } */
    reviews: [],

    /* The founder's story, in your own words.
       { name: '', role: 'Founder', photo: 'assets/photos/team/founder.webp',
         story: ['First paragraph', 'Second paragraph'], quote: '' } */
    founder: null,

    /* The guides guests travel with. Photos go in assets/photos/team/.
       { name: '', photo: 'assets/photos/team/name.webp', languages: ['English', 'Hindi'],
         since: 2014, loves: 'Birding in Phobjikha and cooking ema datshi', role: 'Guide' } */
    guides: [],

    /* Short videos of your guides, trips or office, on YouTube.
       { title: 'Meet Karma, our birding guide', youtube: 'VIDEO_ID', length: '1:40', photo: 'archer' } */
    videos: [],

    /* How booking and payment work, in your words (used in "What if…" on the Plan page). */
    policy: {
      deposit: '',     // e.g. 'A 20% deposit confirms the trip.'
      balance: '',     // e.g. 'The rest is due 30 days before you arrive.'
      methods: [],     // e.g. ['Bank transfer (SWIFT)', 'Card, through a secure payment link']
      cancellation: [],// e.g. [['60 days or more before arrival', 'Everything back except bank charges'], ...]
      flight: '',      // e.g. 'If weather cancels your flight, we move your hotel nights and don’t charge for the guide’s lost days.'
      illness: ''      // e.g. 'Our trek crews carry oxygen and a pulse oximeter.'
    },

    /* Indian rupees: true if guests from India can pay in rupees, false if not.
       rupeeNote says how, e.g. 'By bank transfer or UPI to our account in India.' */
    rupees: null,
    rupeeNote: '',

    /* Languages your guides speak, for the regional pages, e.g. ['English', 'Hindi', 'Bengali', 'Nepali'] */
    languages: [],

    /* A link to book a 15-minute call (Calendly, Cal.com, Google Calendar
       appointment page...). Empty: visitors pick a time and send it to you on
       WhatsApp or by email, and you confirm. */
    callLink: '',

    /* The sign-up form address from your email service (Buttondown, Mailchimp,
       Brevo...), for the planning guide and the yearly letter. Empty: the form
       opens an email to you instead. */
    newsletter: { action: '', field: 'email' },

    /* What guests get for sending a friend, e.g. 'A free farmhouse dinner on your next trip, and one for your friend' */
    referral: '',

    /* The hotels you usually use, for the sample quote (sample-quote.html),
       e.g. { Thimphu: 'Hotel Name, Thimphu', Punakha: '...', Paro: '...' } */
    sampleHotels: { Thimphu: '', Punakha: '', Paro: '' }
  };
})(window.AC);
