# Nature Tours and Travels Paro: website

A static website of 34 pages, with their CSS, JavaScript and photos. Nothing to install. To view it, open `index.html` in a browser; it works straight from disk. To publish it, upload the folder to any web host.

Seven pages are written by hand. The rest are built from the files in `content/` and the data in `assets/js/data/` by one script (Node 18 or later):

```sh
node tools/build.mjs           # build every page and copy in the shared blocks
node tools/build.mjs --check   # only report what is out of date
```

## Before launch

The site never makes anything up. Whatever only you can give starts empty, and while `draft: true` is set in `assets/js/data/owner.js` the site shows a dashed **To add before launch** box in its place. Work through these, then set `draft: false`; anything still empty is then left out.

1. **Contact details** in `assets/js/data/site.js`: email, phone, WhatsApp and licence number are filled in. The licence (no. 50000188, Department of Industry) is valid until 28 February 2027.
2. **`assets/js/data/owner.js`**, item by item (each has a note above it):
   - `site`: the web address. The build only writes `sitemap.xml` and `robots.txt` once it is set.
   - `tagline`, `founded` and `founder`: the founder's story, in your own words.
   - `guides`: name, languages, years guiding, a line about them and **your own photo** of each.
   - `reviews`: real reviews only, copied from Google or Tripadvisor with a link to each. `profiles`: the links to those pages, and the Google "Ask for reviews" link.
   - `credentials`: your ABTO membership, how your guides are certified.
   - `policy`: payment, cancellation and refunds. The sample quote and the What-if block on the Plan page show them.
   - `replyHours`, `officeHours`, `languages`, `callLink` (a booking link for the 15-minute call, e.g. Calendly).
   - `rupees`: do you take payment in Indian rupees? `true` or `false`, with `rupeeNote` for how.
   - `newsletter.action`: your mailing service's form address, for the yearly letter and the planning guide. Until it's set, sign-ups write an email to you instead.
   - `referral`, `videos`, `sampleHotels` (the hotels the sample quote names).
3. **Photos.** The stock photos are fine to launch with, but your own (guides, guests with their permission, the office, your cars) tell people more. See *Photos* below.
4. **Check before publishing:**
   - The Hindi and Bengali pages (`content/regional.mjs`) were written without a native speaker. Have one read them.
   - The 2027 festival dates (`assets/js/data/festivals.js`) are provisional, worked out from the lunar calendar. Confirm them when the official calendar comes out.
   - The fees and visa rules (`visas-and-fees.html`, the passport panels on the home page, the planner's notes) change from time to time. Check them before each season.
   - The facts in the three Journal articles.

**Tagline ideas.** "Bhutan, from the valley where you land." · "Private trips in Bhutan, planned in Paro." · "Your guide, your driver, your pace." · "We live where you land." Pick one that sounds like you, or write your own.

**Domain.** Something short that matches the name, such as `naturetoursparo.com` or `naturetoursparo.bt`. Check what's free; for a `.bt` address, ask a web host in Bhutan.

## Pages

| Page | What's on it |
|---|---|
| `index.html` | Home: hero photo with drifting mist, sample itineraries, the road east as a 3D map you can turn (an altitude profile where 3D isn't possible), things to do, this month in Paro, photos, visa rules by passport |
| `trips.html` | Every sample itinerary, with a filter and a side-by-side comparison |
| `places.html` | The road from Paro to Bumthang, and things to add to a trip |
| `when-to-go.html` | The year month by month as a scroll story, then the best months for each thing |
| `visas-and-fees.html` | Visas, permits and fees, including the rules for India, Bangladesh and the Maldives |
| `plan.html` | The trip planner (writes a price request to send by email or WhatsApp), how booking works, what if something goes wrong, the 15-minute call |
| `faq.html` | Practical questions |
| `about.html` | The company, the founder, the guides, licences, reviews, reply time, office hours in the visitor's own time |
| `festivals.html` | The 2027 festival calendar: the year as a strip of bars, a month filter, and a 3D map of where each festival is |
| `festival-*.html` | One page per big festival (8), each with a 3D map of the place |
| `sample-quote.html` | What a written quote looks like, every fee listed |
| `planning-guide.html` | What to pack by season, dress, manners, altitude, money, phones, health; sign up to get it as a PDF |
| `regional.html`, `regional-hi.html`, `regional-bn.html` | For visitors from India, Bangladesh and the Maldives, in English, Hindi and Bengali: permits, the overland routes on a 3D map, flights, trip ideas |
| `honeymoon.html`, `families.html`, `solo-women.html`, `slow-travel.html`, `pilgrimage.html`, `luxury.html` | One page per kind of traveller |
| `journal.html` and three articles | `tigers-nest-hike.html`, `is-bhutan-worth-it.html`, `bhutan-by-road-from-india.html` |
| `partners.html` | For travel agents abroad, with a form that writes them an enquiry |
| `trip.html` | A guest's own trip page, opened from a private link (see *Guest trip pages*). Not listed by search engines |

## Folders

```
index.html … faq.html        the seven hand-written pages
*.html (the rest)            built by tools/build.mjs: don't edit them, edit their source
content/
  <name>.html                the source of about, journal, the articles, partners,
                             planning-guide and trip
  travellers.mjs             the six traveller pages
  regional.mjs               the regional pages, in three languages
partials/                    blocks shared by every page (head, header, footer, …)
tools/
  build.mjs                  builds the pages, then runs sync-partials.mjs
  sync-partials.mjs          copies the partials into every page
  new-trip.mjs               makes a guest's trip file
  map-data/                  regenerates the data behind the 3D maps
  three/                     rebuilds assets/js/vendor/three.min.js
assets/
  css/
    base.css, layout.css     every page
    components/              parts used on more than one page (map3d, owner, qa, …)
    pages/                   one file per page or kind of page
  js/
    data/                    the content: site, owner, trips, places, seasons,
                             festivals, experiences, photos, and the maps' dem and geo
    core/                    helpers and start-up, the saved trip plan, nav and footer
    components/              one file per interactive part
    three/                   the 3D parts: terrain (maps), mist (hero)
    vendor/three.min.js      three.js r187, only the parts the site uses
  trips/                     guests' trip files (see Guest trip pages)
  photos/                    the photos, in WebP
```

## How the pages are made

**Hand-written pages** are edited directly. Each loads `base.css`, `layout.css` and the shared scripts (`data/site.js`, `data/owner.js`, `data/photos.js`, `data/trips.js`, `core/utils.js`, `core/trip-store.js`, `core/site.js`), plus its own, listed at the bottom of the page.

**Built pages.** A file in `content/` starts with its settings in a comment, then holds what goes inside `<main>`:

```html
<!--page
{ "title": "About us", "description": "…", "css": ["pages/content"], "js": ["components/call"] }
-->
<section>…</section>
```

The settings are listed at the top of `tools/build.mjs`: title, description, the CSS and JS files to load, language, breadcrumbs, footnotes, the photo for link previews, `noindex`, and so on. Two shortcuts work inside content: `{{temps:winter}}` (or spring, summer, autumn) becomes that season's day and night temperatures in Thimphu, from `data/seasons.js`; `{{festivals:year}}` becomes the festival year.

The festival pages and `festivals.html` are built from `assets/js/data/festivals.js`, the sample quote from the first week-long itinerary in `data/trips.js`, and the traveller and regional pages from the two `.mjs` files.

The build also writes the structured data search engines read (JSON-LD, between `<!-- jsonld -->` markers in each page's head: the business, breadcrumbs, the itineraries, articles, events for the festivals, and the questions on any page with `<details class="qa">`).

**Shared blocks.** The head tags, header, contact band, footer, details pop-up and script list are the same on every page. Each page holds a copy between `<!-- partial:name -->` and `<!-- /partial:name -->`. Edit the file in `partials/`, then run the build (or `node tools/sync-partials.mjs`). The sync also marks the current page's link in the header, and works out which Dzongkha letters the site uses so the Jomolhari font loads only those.

**Scripts.** Plain `<script defer>` files, not ES modules, so the site works from disk. They share one global object, `window.NT`. Each component registers itself with `NT.register(name, init)`, and `core/utils.js` runs them once the page is ready, separately, so if one fails the others still run. The content lives in `window.AC`, filled in by the files in `data/`.

## The 3D maps

The pages are complete in plain HTML: every fact is in the text. three.js adds a layer on top where the browser can draw it: Bhutan in relief, with the roads drawing themselves, labels you can point at, and a map you can drag to turn. It is used for the road east on the home page, the overland routes on the regional pages, the festival calendar, each festival page and two of the articles. The mist over the home page photo uses it too.

- Nothing 3D loads until it's about to scroll into view (`NT.whenNear`, then `NT.load3D('terrain')`, which loads `vendor/three.min.js`, `data/dem.js`, `data/geo.js` and `three/terrain.js`).
- `NT.can3D()` decides: it needs WebGL 2, and visitors who ask to save data get the flat version. With reduced motion, maps appear without flying or drawing.
- A small map on any page: `<div class="pmap" data-map-route="paro,thimphu" data-map-focus="thimphu" data-map-frame="paro,thimphu,dochula" data-map-pad="1.4">` (see `components/place-map.js`). The place keys are in `data/geo.js`.
- **Elevation and roads** (`data/dem.js`, `data/geo.js`) are made by the scripts in `tools/map-data/` from SRTM elevation (NASA, via the AWS Terrain Tiles) and OpenStreetMap roads (© OpenStreetMap contributors). To add a place or a road, add it in `route-osm.py`, then (Python 3 with numpy and Pillow):

  ```sh
  sh tools/map-data/fetch.sh map-work
  python3 tools/map-data/make-dem.py map-work/tiles assets/js/data/dem.js map-work/dem-preview.png 512 317 4
  python3 tools/map-data/route-osm.py map-work/osm map-work/routes.json
  python3 tools/map-data/make-geo.py map-work/routes.json map-work/dem.npy assets/js/data/geo.js
  ```

  Keep `map-work` outside the site folder, or delete it after.
- **three.js itself.** `tools/three/entry.js` lists the parts the site uses. To update or add one: `cd tools/three && npm install && npm run build`, then copy `three.min.js` over `assets/js/vendor/three.min.js`, keeping the licence comment at its top.

## Guest trip pages

Each guest can have their own page with their plan, their guide's number, a countdown, a checklist, the weather, and after the trip the photo album and a review link.

```sh
node tools/new-trip.mjs --guests "Anna and Ben" --start 2027-04-12 --journey heart
```

This writes `assets/trips/<code>.js` with the days of that itinerary and a random code. Fill in the guide, driver, hotels, flights and notes, upload the file, and send the guest the link `trip.html#<code>`. Add the album link after the trip. `trip.html#demo` shows a sample (also `#demo-now` and `#demo-after`).

Anyone with the link can open the page, so **never put passport numbers or payment details in a trip file**. The page is marked `noindex`, `robots.txt` keeps search engines out of `assets/trips/`, and the codes can't be guessed. Delete a guest's file a few months after their trip.

## Forms

The site sends nothing itself. The planner, the agents' enquiry form and the sign-ups write a message and open the visitor's email app or WhatsApp, and the visitor presses send. The one exception: once `newsletter.action` is set in `owner.js`, sign-ups go to your mailing service.

**The planning guide PDF.** Open `planning-guide.html` in Chrome and choose Print, then Save as PDF: the page has print styles that lay it out as a document. Put the PDF in your mailing service's welcome email.

## Common changes

**Itineraries.** `assets/js/data/trips.js`. The cards, the comparison, the day-by-day pop-ups, the footer list, the planner, the sample quote and the guest trip pages are built from it. Run the build after changing it.

**Months.** `assets/js/data/seasons.js`: the When to go page, the "Right now in Paro" card, the planner's months, the weather on guest trip pages and the temperatures in the planning guide. Run the build after changing it.

**Festivals.** `assets/js/data/festivals.js`: dates, places and which have their own page. The calendar, the festival pages and their structured data are built from it. Run the build after changing it.

**Things to do.** The text is in `assets/js/data/experiences.js`; the tiles in `places.html` and the home page's Things to do row match it by `data-exp`.

**The road east.** Each stop's text and photo are in `places.html`, with a shorter copy in the home page's stop cards. Distances and altitudes are in `assets/js/data/places.js`.

**Notes.** Each page's numbered notes are at the bottom of `<main>` (or in `notes` in a content file's settings). The note on festival dates is pointed to by number from the scripts: `data-fest-note="2"` on `#now` (home) and `data-fest-note="3"` on `#story` (When to go).

**Colours and type.** The palette comes from the logo, read top to bottom: a white page, like the logo's ground (`--bg`), navy ink from the mountains (`--navy`, `--fg`), the marigold sun for primary buttons and small marks (`--sun`, `--accent`, with navy text on it; `--accent-ink` when marigold has to be text), and the green hills for the footer (`--forest`), with deep teal from the far hill for links (`--link`). Charts and map routes use burnt marigold (`--data`). Every page ends with the logo's scene: navy peaks with snow caps and the sun rising behind the highest one, standing on the green footer (`.ridge` in partials/footer.html). Type is Outfit from Google Fonts, a geometric sans like the logo's lettering: 600 for headlines, 400 for text. Photo heroes keep white text over a dark shade, and the 3D maps are a light relief map (`assets/js/three/terrain.js`). The tokens are at the top of `assets/css/base.css`.

**Photos.** Each photo has a key, such as `paroAerial`, and two files in `assets/photos/`: `paroAerial-800.webp` and `paroAerial-1600.webp`. To replace one, overwrite both files and update its line in `assets/js/data/photos.js`; the photographer's name there goes into the footer credits. `og.jpg` is the picture shown when a page is shared.

## Links between pages

A plain `#name` on a link can set things up:

| Link | What it does |
|---|---|
| `plan.html#trip-heart` | the planner with itinerary `heart` (ids in `data/trips.js`) |
| `plan.html#month-october` | the planner with the month set |
| `plan.html#regional` | the planner set for a regional visitor (also `#regional-india`, `-bangladesh`, `-maldives`) |
| `plan.html#what-if`, `about.html#call` | the What-if block, the 15-minute call |
| `trips.html#journey-heart` | opens that itinerary's day-by-day pop-up |
| `when-to-go.html#april` | scrolls to that month |
| `places.html#stop-punakha` | goes to that stop on the road |
| `festivals.html#calendar` | the festival calendar |
| `trip.html#<code>` | a guest's trip page |

The visitor's planner choices are saved in their own browser (`localStorage`, key `nature-tours-trip-v1`), so a must-see added on the Places page is already ticked on the Plan page.

## Adding a page

Make `content/<name>.html` with its settings comment (copy `content/partners.html`), run the build, and add a link in `partials/header.html` or `partials/footer.html`, then build again.

## Publishing

Run `node tools/build.mjs --check`; it should report nothing out of date. Then upload the folder. The pages don't use `content/`, `partials/`, `tools/` or this README, so those can be left out; do upload `assets/trips/`. The site sets no cookies and has no analytics.
