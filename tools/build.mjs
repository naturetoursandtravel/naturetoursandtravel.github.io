#!/usr/bin/env node
/* =============================================================================
   Builds the pages that are made from parts, then copies in the partials.

   1. content/<name>.html becomes <name>.html. A content file starts with its
      settings in a comment, then holds what goes inside <main>:
        <!--page
        { "title": "About us", "description": "...", "css": ["pages/content"] }
        -->
        <section>...</section>
      Settings: title, description, search (the claude:search text), css, js
      (paths under assets/, without the extension), lang, contact (false: no
      "Talk to us" band), modal, nav (the nav link to mark, e.g.
      "festivals.html"), crumbs ([["Festivals", "festivals.html"], ["Paro"]]),
      notes (footnotes), image (a photo key for link previews), alternates
      ({ "hi": "regional-hi.html" }), article ({ "date": "2026-12-14" }),
      noindex, ld (extra structured data).
      In the content, {{temps:winter}} (or spring, summer, autumn) becomes
      that season's day and night temperatures in Thimphu, from data/seasons.js,
      and {{festivals:year}} the year the festival pages cover.
   2. One page per festival and the festival calendar (festivals.html), from
      assets/js/data/festivals.js; a sample quote (sample-quote.html), from
      the first week-long itinerary in assets/js/data/trips.js.
   3. One page per kind of traveller, from content/travellers.mjs, and the
      regional pages in English, Hindi and Bengali, from content/regional.mjs.
   4. Structured data for search engines (JSON-LD) in the <head> of every page,
      between <!-- jsonld --> and <!-- /jsonld -->.
   5. sitemap.xml and robots.txt, once AC.OWNER.site is set in data/owner.js.
   6. The shared blocks from partials/ (tools/sync-partials.mjs).

   Usage (Node 18 or later, nothing to install):
     node tools/build.mjs           build everything
     node tools/build.mjs --check   only report what is out of date
   ========================================================================== */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { stamp } from './stamp.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const read = p => readFileSync(join(root, p), 'utf8');
const exists = p => existsSync(join(root, p));
let stale = 0;
function write(file, text) {
  if (file.endsWith('.html')) text = stamp(text);
  if (exists(file) && read(file) === text) return;
  stale++;
  if (check) console.log(`out of date: ${file}`);
  else { writeFileSync(join(root, file), text); console.log(`built: ${file}`); }
}

/* The site's data files, run as the browser would run them */
const win = { AC: {} };
const ctx = vm.createContext({ window: win });
for (const f of ['site', 'owner', 'photos', 'trips', 'seasons', 'festivals', 'geo']) {
  vm.runInContext(read(`assets/js/data/${f}.js`), ctx, { filename: `${f}.js` });
}
const { SITE, OWNER, PHOTOS, JOURNEYS, STYLES, FESTIVALS, GEO } = win.AC;
const BRAND = SITE.name;
/* Short brand for the end of page titles: Google shows about 60 characters */
const TITLE_BRAND = `${SITE.shortName}, Paro`;
const SITE_URL = (OWNER.site || '').replace(/\/+$/, '');
const abs = path => (SITE_URL ? `${SITE_URL}/${path === 'index.html' ? '' : path}` : path);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s).replace(/[&<>"']/g, c => ESC[c]);
const strip = html => String(html).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* ---------------------------------------------------------------------------
   Small HTML helpers shared by the page templates
   ------------------------------------------------------------------------ */
function img(key, { sizes = '100vw', alt = '', cls = '', eager = false } = {}) {
  if (!PHOTOS[key]) throw new Error(`No such photo: ${key}`);
  const src = w => `assets/photos/${key}-${w}.webp`;
  return `<img${cls ? ` class="${cls}"` : ''} src="${src(800)}" srcset="${src(800)} 800w, ${src(1600)} 1600w" sizes="${sizes}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}
const byJourney = Object.fromEntries(JOURNEYS.map(j => [j.id, j]));
function journeyCards(ids) {
  return `<div class="tcards">${ids.map(id => byJourney[id]).filter(Boolean).map(j => `
      <a class="tcard" href="trips.html#journey-${j.id}">
        ${img(j.photo, { sizes: '(min-width: 1069px) 380px, (min-width: 735px) 46vw, 100vw', alt: j.alt })}
        <span class="tcard__body">
          <span class="tcard__meta">${esc(STYLES[j.style].short)} · ${j.days} days</span>
          <span class="tcard__name">${esc(j.name)}</span>
          <span class="tcard__text">${esc(j.tagline)}</span>
        </span>
      </a>`).join('')}
    </div>`;
}
function dateRange(a, b) {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  if (a === b) return `${da} ${MONTHS[ma - 1]} ${ya}`;
  if (ya === yb && ma === mb) return `${da}–${db} ${MONTHS[ma - 1]} ${ya}`;
  if (ya === yb) return `${da} ${MONTHS[ma - 1]} – ${db} ${MONTHS[mb - 1]} ${ya}`;
  return `${da} ${MONTHS[ma - 1]} ${ya} – ${db} ${MONTHS[mb - 1]} ${yb}`;
}
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5) + 1;
/* The road from Paro to a place, as keys in data/geo.js, for a page's 3D map */
const ROADS = {
  paro: ['paroairport', 'paro'],
  thimphu: ['paro', 'thimphu'],
  dochula: ['paro', 'thimphu', 'dochula'],
  punakha: ['paro', 'thimphu', 'dochula', 'punakha'],
  wangdue: ['paro', 'thimphu', 'dochula', 'punakha', 'wangdue'],
  phobjikha: ['paro', 'thimphu', 'dochula', 'punakha', 'wangdue', 'phobjikha'],
  trongsa: ['paro', 'thimphu', 'dochula', 'punakha', 'wangdue', 'phobjikha', 'trongsa'],
  bumthang: ['paro', 'thimphu', 'dochula', 'punakha', 'wangdue', 'phobjikha', 'trongsa', 'bumthang'],
  ura: ['paro', 'thimphu', 'dochula', 'punakha', 'wangdue', 'phobjikha', 'trongsa', 'bumthang', 'ura']
};
const segKm = (a, b) => GEO.km[`${a}|${b}`] || GEO.km[`${b}|${a}`] || 0;
const roadKm = road => road.slice(1).reduce((sum, k, i) => sum + segKm(road[i], k), 0);
function placeMap(place, label) {
  const road = ROADS[place];
  if (!road || !GEO.places[place]) return '';
  // Paro is where you land: show the valley around it instead of a 4 km road
  const around = place === 'paro' ? ' data-map-frame="paro,taktsang,paroairport,chelela,thimphu"' : '';
  return `<div class="pmap" data-map-route="${road.join(',')}" data-map-focus="${place}"${around}${label ? ` data-map-label="${esc(label)}"` : ''} aria-hidden="true"></div>`;
}

/* Tokens a content page can use, filled in from the data files:
   {{temps:winter}}     Thimphu's typical temperatures in that season (data/seasons.js)
   {{festivals:year}}   the year of the festival calendar (data/festivals.js) */
const MONTH_DATA = win.AC.MONTHS || [];
const deg = n => (n < 0 ? `−${-n}` : `${n}`);
const span = list => { const a = Math.min(...list), b = Math.max(...list); return a === b ? `${deg(a)}°C` : `${deg(a)} to ${deg(b)}°C`; };
function fillTokens(html, where) {
  return html.replace(/\{\{festivals:year\}\}/g, String(FESTIVALS.year)).replace(/\{\{temps:(\w+)\}\}/g, (m, season) => {
    const ms = MONTH_DATA.filter(x => x.season === season);
    if (!ms.length) throw new Error(`${where}: no months for the season "${season}"`);
    return `Days around ${span(ms.map(x => x.hi))}, nights ${span(ms.map(x => x.lo))} in Thimphu`;
  });
}

/* ---------------------------------------------------------------------------
   Pages
   ------------------------------------------------------------------------ */
const pages = []; // { file, opts, main }

// 1. content/*.html
for (const f of (exists('content') ? readdirSync(join(root, 'content')) : []).filter(f => f.endsWith('.html')).sort()) {
  const src = read(join('content', f));
  const m = src.match(/^\s*<!--page\s*([\s\S]*?)-->\s*/);
  if (!m) throw new Error(`content/${f}: no <!--page {...} --> settings at the top`);
  let opts;
  try { opts = JSON.parse(m[1]); } catch (e) { throw new Error(`content/${f}: settings aren’t valid JSON (${e.message})`); }
  pages.push({ file: f, opts, main: fillTokens(src.slice(m[0].length).trim(), `content/${f}`) });
}

// 2. Festivals
const festByPage = FESTIVALS.list.filter(x => x.page);
for (const fest of festByPage) {
  const p = FESTIVALS.pages[fest.id];
  if (!p) throw new Error(`festivals.js: no page text for ${fest.id}`);
  const also = FESTIVALS.list.filter(x => x.see === fest.id);
  const when = dateRange(fest.start, fest.end);
  const n = days(fest.start, fest.end);
  const others = festByPage.filter(x => x.id !== fest.id);
  const placeName = GEO.places[fest.place] ? GEO.places[fest.place][0] : fest.venue;
  pages.push({
    file: `festival-${fest.id}.html`,
    opts: {
      title: `${p.title} ${FESTIVALS.year}: dates and how to see it`,
      description: `${p.title} ${FESTIVALS.year}: ${when} at ${fest.venue}${fest.fixed ? '' : ' (provisional)'}. What happens, what to wear and the itineraries that fit, from a tour company in Paro.`,
      search: `A festival guide page on a Bhutan tour company’s website, for ${p.title}: the ${FESTIVALS.year} dates, what happens, what to wear and itineraries that fit. Light page with a large festival photo, a countdown, highlight tiles and a 3D relief map of the road from Paro.`,
      css: ['pages/content', 'components/map3d'],
      js: ['components/place-map'],
      nav: 'festivals.html',
      crumbs: [['Festivals', 'festivals.html'], [p.title]],
      image: p.photo,
      festival: fest.id,
      source: 'assets/js/data/festivals.js',
      notes: [
        fest.fixed
          ? `${p.title} is held on the same date every year. Check with us before you book flights.`
          : `Festival dates follow the lunar calendar. The ${FESTIVALS.year} dates here come from published calendars that agree with each other, but the Department of Tourism hasn’t confirmed them yet${fest.tentative ? ', and these ones are marked tentative even there' : ''}. We confirm them before you book.`
      ]
    },
    main: `
<!-- ============================== FESTIVAL ============================== -->
<section class="phero phero--photo" aria-labelledby="fest-title">
  <div class="phero__media">${img(p.photo, { alt: p.alt, eager: true, sizes: '100vw' })}</div>
  <div class="phero__inner wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="festivals.html">Festivals ${FESTIVALS.year}</a></nav>
    <h1 class="phero__title" id="fest-title">${esc(p.title)}</h1>
    <p class="phero__meta"><span>${when}</span><span>${esc(fest.venue)}</span>${fest.fixed ? '<span>Same date every year</span>' : `<span class="phero__flag">Provisional dates<sup><a href="#fn-1" aria-label="Footnote 1">1</a></sup></span>`}</p>
    <p class="phero__count" data-countdown="${fest.start}" data-countdown-end="${fest.end}" hidden></p>
  </div>
</section>

<section class="band" aria-labelledby="fest-about">
  <div class="wrap split">
    <div class="prose">
      <p class="prose__lead">${esc(p.lead)}</p>
      <h2 id="fest-about" class="sr-only">About the festival</h2>
      ${p.about.map(t => `<p>${esc(t)}</p>`).join('\n      ')}
    </div>
    <aside class="facts" aria-label="At a glance">
      <dl>
        <div><dt>When</dt><dd>${when}${also.length ? `<br><span class="facts__sub">${also.map(a => `${esc(a.name)}: ${dateRange(a.start, a.end)}`).join('<br>')}</span>` : ''}</dd></div>
        <div><dt>Where</dt><dd>${esc(fest.venue)}</dd></div>
        <div><dt>How long</dt><dd>${n === 1 ? 'One day' : `${n} days`}</dd></div>
        <div><dt>Wear</dt><dd>Long sleeves, long trousers or skirt, no hat in the dzong</dd></div>
      </dl>
      <a class="btn btn--primary facts__btn" href="plan.html#plan">Plan a trip around it</a>
    </aside>
  </div>
</section>

<section class="band" aria-labelledby="fest-hl">
  <div class="wrap">
    <h2 class="band__title" id="fest-hl">What to look out for</h2>
    <div class="tiles tiles--3">
      ${p.highlights.map(([t, d]) => `<article class="tile"><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="band" aria-labelledby="fest-map">
  <div class="wrap split split--map">
    <div>
      <h2 class="band__title" id="fest-map">Getting there</h2>
      <p class="band__text">${fest.place === 'paro' ? 'Paro is where you land: the dzong is ten minutes from the airport.' : `${esc(placeName)} is about ${Math.round(roadKm(ROADS[fest.place]) / 10) * 10} km by road from Paro, where you land. We drive with you the whole way, and break long drives so you see the valleys in between.`}</p>
      <ul class="ticks">
        ${p.tips.map(t => `<li>${esc(t)}</li>`).join('\n        ')}
      </ul>
    </div>
    ${placeMap(fest.place, p.title)}
  </div>
</section>

<section class="band" aria-labelledby="fest-trips">
  <div class="wrap">
    <h2 class="band__title" id="fest-trips">Itineraries that fit</h2>
    <p class="band__text">Each is a starting point. We move the days so you’re there for the festival.</p>
    ${journeyCards(p.journeys)}
    <nav class="morelinks" aria-label="Other festivals">
      <h2 class="morelinks__title">Other festivals in ${FESTIVALS.year}</h2>
      <ul role="list">
        ${others.map(o => `<li><a href="festival-${o.id}.html"><span>${esc(FESTIVALS.pages[o.id].title)}</span><small>${dateRange(o.start, o.end)}</small></a></li>`).join('\n        ')}
      </ul>
    </nav>
  </div>
</section>`
  });
}

// 2b. The festival calendar (festivals.html): the year as a strip of bars,
// the list by month and a 3D map of where each one is (components/festival-calendar.js)
{
  const Y = FESTIVALS.year;
  const list = FESTIVALS.list.slice().sort((a, b) => a.start.localeCompare(b.start));
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const parts = d => d.split('-').map(Number);
  const utc = d => { const [y, m, dd] = parts(d); return Date.UTC(y, m - 1, dd); };
  const wd = d => WD[new Date(utc(d)).getUTCDay()];
  const short = m => MONTHS[m - 1].slice(0, 3);
  const placeName = f => (GEO.places[f.place] ? GEO.places[f.place][0] : f.venue);
  const pageOf = f => (f.page ? `festival-${f.id}.html` : f.see ? `festival-${f.see}.html` : '');

  // The strip runs from 1 January to the end of the month of the last festival
  const lastEnd = list.reduce((a, f) => (f.end > a ? f.end : a), `${Y}-12-31`);
  const months = [];
  for (let y = Y, m = 1; `${y}-${String(m).padStart(2, '0')}` <= lastEnd.slice(0, 7); m === 12 ? (y++, m = 1) : m++) {
    months.push({ key: `${y}-${String(m).padStart(2, '0')}`, y, m, days: new Date(Date.UTC(y, m, 0)).getUTCDate() });
  }
  const t0 = utc(`${Y}-01-01`);
  const span = months.reduce((a, m) => a + m.days, 0);
  const cols = months.map(m => `${m.days}fr`).join(' ');
  const pct = n => `${(Math.round(n / span * 10000) / 100)}%`;
  // bars that would touch go on the next line down
  const laneEnd = [];
  const bars = list.map(f => {
    const a = (utc(f.start) - t0) / 864e5, b = (utc(f.end) - t0) / 864e5 + 1;
    let lane = laneEnd.findIndex(e => e + 5 <= a);
    if (lane < 0) lane = laneEnd.length;
    laneEnd[lane] = b;
    return { f, a, b, lane };
  });
  const byMonth = months.map(m => ({ ...m, list: list.filter(f => f.start.slice(0, 7) === m.key) }));
  const withPages = list.filter(f => f.page);
  const count = n => (n === 1 ? '1 festival' : `${n} festivals`);
  const range = f => {
    const [, ma, da] = parts(f.start), [, mb, db] = parts(f.end);
    if (f.start === f.end) return `${da}`;
    return ma === mb ? `${da}–${db}` : `${da} ${short(ma)} – ${db} ${short(mb)}`;
  };
  const longRange = f => dateRange(f.start, f.end).split(` ${Y}`).join(''); // the year only when it isn't ${Y}

  const row = f => {
    const href = pageOf(f);
    const n = days(f.start, f.end);
    const tag = f.fixed ? '<span class="fcal__tag fcal__tag--fixed">Same date every year</span>' : f.tentative ? '<span class="fcal__tag">Tentative</span>' : '';
    const see = f.see ? ` <span class="fcal__see">On the ${esc(FESTIVALS.pages[f.see].title)} page</span>` : '';
    return `<li class="fcal__item${href ? ' has-link' : ''}" data-place="${f.place}" data-place-name="${esc(placeName(f))}" data-start="${f.start}" data-end="${f.end}" data-name="${esc(f.name)}" data-id="${f.id}">
              <p class="fcal__date"><strong>${range(f)}</strong><span>${f.start === f.end ? wd(f.start) : `${wd(f.start)}–${wd(f.end)}`}</span></p>
              <div class="fcal__body">
                <h4 class="fcal__name">${href ? `<a href="${href}">${esc(f.name)}</a>` : esc(f.name)}</h4>
                <p class="fcal__where">${esc(f.venue)} · ${n === 1 ? 'one day' : `${n} days`}${see}</p>
                ${tag ? `<p class="fcal__tags">${tag}</p>` : ''}
              </div>
            </li>`;
  };

  pages.push({
    file: 'festivals.html',
    opts: {
      title: `Festivals in Bhutan ${Y}: dates and where they are`,
      description: `The ${Y} dates of Bhutan’s festivals: Paro, Thimphu and Jakar tshechus, Punakha Drubchen, the Black-necked Crane Festival and more, on a calendar and a map, from a tour company in Paro.`,
      search: `A festival calendar page on a Bhutan tour company’s website: every big festival of ${Y} on a year strip of bars you can filter by month, a list by month with dates, venues and links to a page for each, and a 3D relief map of Bhutan that shows where each festival is held. Light page with a large photo of a masked dancer, rounded cards and practical tips for going to a festival.`,
      css: ['pages/content', 'components/map3d', 'components/qa', 'pages/festivals'],
      js: ['components/festival-calendar'],
      nav: 'festivals.html',
      crumbs: [['Festivals']],
      image: 'maskDancer',
      source: 'assets/js/data/festivals.js',
      notes: [
        `Most festival dates follow the lunar calendar. The ${Y} dates here come from published calendars that agree with each other (checked ${esc(FESTIVALS.checked)}), but the Department of Tourism hasn’t published its own list for ${Y} yet. The Black-necked Crane Festival and Druk Wangyel Tshechu are on the same date every year. We confirm the dates before you book anything.`
      ]
    },
    main: `
<!-- ============================== FESTIVALS ============================== -->
<section class="phero phero--photo" aria-labelledby="fests-title">
  <div class="phero__media">${img('maskDancer', { alt: 'A masked dancer in silk brocade spinning in front of a crowd at a festival', eager: true })}</div>
  <div class="phero__inner wrap">
    <p class="crumbs">Festivals</p>
    <h1 class="phero__title" id="fests-title">Festivals in ${Y}</h1>
    <p class="phero__lead">Masked dances in dzong courtyards, a thangka the height of a building unrolled before dawn, cranes, yaks and a highland fair. Here’s when and where they are, so you can plan a trip around one.</p>
    <p class="phero__meta"><span>${list.length} festivals</span><span>${withPages.length} with their own page</span><span class="phero__flag">Provisional dates<sup><a href="#fn-1" aria-label="Footnote 1">1</a></sup></span></p>
    <p class="phero__count" data-fnext hidden></p>
  </div>
</section>

<section class="band" id="calendar" aria-labelledby="cal-title" data-fcal>
  <div class="wrap">
    <h2 class="band__title" id="cal-title">The ${Y} calendar</h2>
    <p class="band__text">The festivals people plan a trip around. Smaller village festivals happen in most months, so ask us what’s on when you’re here.</p>

    <div class="fyear">
      <div class="fyear__head">
        <p class="fyear__status" aria-live="polite">All ${list.length} festivals in ${Y}</p>
        <button class="fyear__all" type="button" data-fmonth="all" aria-pressed="true">Whole year</button>
      </div>
      <div class="fyear__scroll">
      <div class="fyear__track">
      <div class="fyear__plot" aria-hidden="true">
        <div class="fyear__cols" style="grid-template-columns: ${cols}">
          ${months.map(m => `<span data-col="${m.key}"></span>`).join('')}
        </div>
        <div class="fyear__bars" style="--lanes: ${laneEnd.length}">
          ${bars.map(({ f, a, b, lane }) => `<span class="fyear__mark${f.page ? ' is-page' : ''}" style="--x: ${pct(a)}; --w: ${pct(b - a)}; --lane: ${lane}" data-id="${f.id}" data-m="${f.start.slice(0, 7)}" data-tip="${esc(f.name)}" data-when="${esc(longRange(f))}"></span>`).join('\n          ')}
        </div>
      </div>
      <div class="fyear__months" role="group" aria-label="Show the festivals of one month" style="grid-template-columns: ${cols}">
        ${byMonth.map(m => m.list.length
          ? `<button type="button" data-fmonth="${m.key}" aria-pressed="false">${short(m.m)}<span class="sr-only"> ${m.y}, ${count(m.list.length)}</span><i class="fyear__n" aria-hidden="true">${m.list.length}</i></button>`
          : `<span class="fyear__none" title="No big festivals on our list in ${MONTHS[m.m - 1]}. Ask us about village festivals.">${short(m.m)}</span>`).join('\n        ')}
      </div>
      <div class="fyear__years" aria-hidden="true" style="grid-template-columns: ${cols}">
        ${[...new Set(months.map(m => m.y))].map(y => { const ms = months.filter(m => m.y === y); return `<span style="grid-column: ${months.indexOf(ms[0]) + 1} / span ${ms.length}">${y}</span>`; }).join('')}
      </div>
      </div>
      </div>
      <p class="fyear__tip" aria-hidden="true"></p>
    </div>

    <div class="fgrid">
      <div class="fgrid__map">
        <div class="fmap" data-fmap aria-hidden="true"></div>
      </div>
      <div class="fgrid__list">
        ${byMonth.filter(m => m.list.length).map(m => `<section class="fcal__month" data-fgroup="${m.key}" aria-labelledby="m-${m.key}">
          <h3 class="fcal__h" id="m-${m.key}">${MONTHS[m.m - 1]} ${m.y} <span>${count(m.list.length)}</span></h3>
          <ol class="fcal" role="list">
            ${m.list.map(row).join('\n            ')}
          </ol>
        </section>`).join('\n        ')}
      </div>
    </div>
  </div>
</section>

<section class="band" aria-labelledby="fpages-title">
  <div class="wrap">
    <h2 class="band__title" id="fpages-title">The big ones, up close</h2>
    <p class="band__text">What happens at each, what to look out for, how to get there and the itineraries that fit.</p>
    <div class="tcards">${withPages.map(f => { const p = FESTIVALS.pages[f.id]; return `
      <a class="tcard" href="festival-${f.id}.html">
        ${img(p.photo, { sizes: '(min-width: 1069px) 380px, (min-width: 735px) 46vw, 100vw', alt: p.alt })}
        <span class="tcard__body">
          <span class="tcard__meta">${longRange(f)} · ${esc(placeName(f))}</span>
          <span class="tcard__name">${esc(p.title)}</span>
          <span class="tcard__text">${esc(f.venue)} · ${days(f.start, f.end) === 1 ? 'one day' : `${days(f.start, f.end)} days`}</span>
        </span>
      </a>`; }).join('')}
    </div>
  </div>
</section>

<section class="band" aria-labelledby="fgo-title">
  <div class="wrap">
    <h2 class="band__title" id="fgo-title">Going to a festival</h2>
    <div class="tiles tiles--3">
      <article class="tile"><h3>Book early for the big ones</h3><p>Hotel rooms in Paro and Thimphu fill months before their tshechus, and so do flights into Paro. If a festival is the reason for your trip, start planning about six months ahead.</p></article>
      <article class="tile"><h3>Dress for the dzong</h3><p>Long sleeves and long trousers or a long skirt, and no hat inside the dzong. Bhutanese come in their best gho and kira, and some visitors buy one in Thimphu or Paro to wear on the day.</p></article>
      <article class="tile"><h3>Photos, politely</h3><p>You can photograph the dances from the crowd. No flash, don’t step onto the dance ground, and ask before taking close-up portraits. Your guide will tell you if a ritual shouldn’t be photographed.</p></article>
      <article class="tile"><h3>Come early, stay all day</h3><p>The dances go on most of the day, and the best places go early. Bring something to sit on, water and sun cream: the sun is strong at this altitude, even when the air is cold.</p></article>
      <article class="tile"><h3>Small can be better</h3><p>Paro and Thimphu draw the biggest crowds. At village festivals like Ura Yakchoe or the Black-necked Crane Festival there are fewer people, and you’re much closer to the dancers.</p></article>
      <article class="tile"><h3>One day of a longer trip</h3><p>A festival takes a day or two. We plan the rest around it: the walk up to Tiger’s Nest, a night in a farmhouse, a drive over the passes. <a href="trips.html">See the itineraries</a>.</p></article>
    </div>
  </div>
</section>

<section class="band" aria-labelledby="fq-title">
  <div class="wrap split">
    <h2 class="band__title" id="fq-title">Questions about festivals</h2>
    <div class="qlist">
      <details class="qa"><summary>Are these dates final?</summary><div class="qa__a"><p>Not yet. Most festivals follow the lunar calendar, and the official list for ${Y} hasn’t come out. These dates come from published calendars that agree with each other. Two festivals never move: the Black-necked Crane Festival on 11 November and Druk Wangyel Tshechu on 13 December. We check the dates again before you book.</p></div></details>
      <details class="qa"><summary>Do we need tickets?</summary><div class="qa__a"><p>No. Festivals are religious events and anyone can come and watch. What runs out is hotel rooms near the big ones, so book those early.</p></div></details>
      <details class="qa"><summary>Which festival should we choose?</summary><div class="qa__a"><p>For the full spectacle, Paro Tshechu in spring or Thimphu Tshechu in autumn; both are big and busy. For something smaller, the Black-necked Crane Festival in Phobjikha, Ura Yakchoe in Bumthang or Jambay Lhakhang Drup with its fire blessing. Tell us when you can travel and we’ll suggest one.</p></div></details>
      <details class="qa"><summary>Can we see a festival on a short trip?</summary><div class="qa__a"><p>Yes, if your dates line up. Paro Tshechu is ten minutes from the airport and Thimphu is about an hour’s drive. Festivals further east need more days, because the roads there are long and slow.</p></div></details>
    </div>
  </div>
</section>`
  });
}

// 2c. A sample quote (sample-quote.html), from the first week-long itinerary in data/trips.js
{
  const j = byJourney.heart;
  const INCLUDED = win.AC.INCLUDED || [];
  const start = '2027-04-12', adults = 2;
  const nights = j.days - 1;
  const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayDate = i => { const d = new Date(Date.parse(`${start}T00:00:00Z`) + i * 864e5); return `${WD[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`; };
  const end = new Date(Date.parse(`${start}T00:00:00Z`) + nights * 864e5).toISOString().slice(0, 10);
  // nights in each place, in order, for the hotel lines
  const stays = [];
  j.plan.forEach(([, , where]) => { if (!where) return; const last = stays[stays.length - 1]; if (last && last.where === where) last.n++; else stays.push({ where, n: 1 }); });
  const hidden = '<span class="q__amt q__amt--hidden"><span aria-hidden="true">US$0,000</span><span class="sr-only">amount hidden in this sample</span></span>';
  const money = n => `US$${n.toLocaleString('en-US')}`;
  pages.push({
    file: 'sample-quote.html',
    opts: {
      title: 'What a quote looks like',
      description: 'A sample quote from a tour company in Paro: a 7-day trip to Paro, Thimphu and Punakha, day by day, with the hotels, what’s included and every fee listed. Our prices are hidden because they depend on your dates.',
      search: 'A sample quote on a Bhutan tour company’s website, shown as a white document on a light page: a 7-day trip for two adults with each day’s plan and overnight hotel, what is and isn’t included, a price table where the government fees are shown and the company’s prices are blurred, and the payment and cancellation terms. Marked SAMPLE.',
      css: ['pages/content', 'components/owner', 'pages/quote'],
      js: ['components/owner-blocks'],
      crumbs: [['Plan a trip', 'plan.html'], ['Sample quote']],
      image: 'punakhaJacaranda',
      source: 'tools/build.mjs (the itinerary is from assets/js/data/trips.js)'
    },
    main: `
<!-- ============================== SAMPLE QUOTE ============================== -->
<section class="phero phero--photo" aria-labelledby="sq-title">
  <div class="phero__media">${img('punakhaJacaranda', { alt: 'Punakha Dzong behind purple jacaranda trees in bloom', eager: true })}</div>
  <div class="phero__inner wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="plan.html">Plan a trip</a></nav>
    <h1 class="phero__title" id="sq-title">What a quote from us looks like</h1>
    <p class="phero__lead">Before you pay anything, you get a written quote like this one: every day planned, every hotel named and every fee listed. Here it is for an example trip, with our prices hidden.</p>
  </div>
</section>

<section class="band" aria-labelledby="sheet-title">
  <div class="wrap">
    <div data-owner="sample-quote" hidden></div>
    <article class="quote" aria-labelledby="sheet-title">
      <p class="quote__stamp" aria-hidden="true">Sample</p>
      <header class="quote__top">
        <div class="quote__from">
          <p class="quote__brand">${esc(BRAND)}</p>
          <p class="quote__small">Paro, Bhutan · Licence no. <span data-site="licence">${esc(SITE.licence || '0000')}</span></p>
        </div>
        <dl class="quote__ref">
          <div><dt>Quote</dt><dd>Sample</dd></div>
          <div><dt>For</dt><dd>${adults} adults</dd></div>
          <div><dt>Dates</dt><dd>${dateRange(start, end)}</dd></div>
        </dl>
      </header>

      <h2 class="quote__title" id="sheet-title">${esc(j.name)}: ${j.days} days, ${nights} nights</h2>
      <p class="quote__intro">${esc(j.tagline)} A private trip with your own guide, driver and car from the moment you land.</p>

      <h3 class="quote__h">Day by day</h3>
      <ol class="qdays" role="list">
        ${j.plan.map(([t, d, where], i) => `<li class="qday">
          <p class="qday__n"><strong>Day ${i + 1}</strong><span>${dayDate(i)}</span></p>
          <div class="qday__body">
            <h4 class="qday__title">${esc(t)}</h4>
            <p class="qday__text">${esc(d)}</p>
            ${where ? `<p class="qday__stay"><span>Overnight in ${esc(where)}</span> <span data-owner="hotel" data-key="${esc(where)}">A 3-star hotel, named in your quote</span></p>` : ''}
          </div>
        </li>`).join('\n        ')}
      </ol>

      <div class="quote__cols">
        <div>
          <h3 class="quote__h">Included</h3>
          <ul class="qlist-inc" role="list">
            ${INCLUDED.map(t => `<li>${esc(t)}</li>`).join('\n            ')}
          </ul>
        </div>
        <div>
          <h3 class="quote__h">Not included</h3>
          <ul class="qlist-exc" role="list">
            <li>Flights to and from Paro</li>
            <li>Travel insurance</li>
            <li>Drinks other than water and tea</li>
            <li>Tips, and personal spending such as souvenirs and laundry</li>
          </ul>
        </div>
      </div>

      <h3 class="quote__h">Price, for ${adults} adults</h3>
      <table class="qprice">
        <thead><tr><th scope="col">Item</th><th scope="col">Detail</th><th scope="col">Amount</th></tr></thead>
        <tbody>
          ${[
            ...stays.map(st => [`Hotel in ${st.where}`, `${st.n} night${st.n > 1 ? 's' : ''}, twin room, all meals`, hidden]),
            ['Guide, driver and car', `${j.days} days, with airport transfers`, hidden],
            ['Entrance fees and permits', 'Every dzong, temple and museum on the plan', hidden],
            ['Sustainable Development Fee', `${adults} adults × ${nights} nights × US$100, paid to the government`, `<span class="q__amt">${money(adults * nights * 100)}</span>`, true],
            ['Visa', `${adults} × US$40, paid to the government`, `<span class="q__amt">${money(adults * 40)}</span>`, true]
          ].map(([t, d, amt, gov]) => `<tr${gov ? ' class="is-gov"' : ''}><th scope="row">${esc(t)}<span class="qprice__d" aria-hidden="true">${esc(d)}</span></th><td>${esc(d)}</td><td>${amt}</td></tr>`).join('\n          ')}
        </tbody>
        <tfoot><tr><th scope="row">Total<span class="qprice__d" aria-hidden="true">For ${adults} adults, all of the above</span></th><td>For ${adults} adults, all of the above</td><td>${hidden}</td></tr></tfoot>
      </table>
      <p class="quote__small quote__pricenote">In a real quote every amount is shown. Ours are hidden here because they depend on your dates, hotels and group size; the two government fees are the same for every international visitor.</p>

      <div class="quote__cols">
        <div>
          <h3 class="quote__h">Paying</h3>
          <div class="quote__terms" data-owner="policy-payment"></div>
        </div>
        <div>
          <h3 class="quote__h">If you cancel</h3>
          <div class="quote__terms" data-owner="policy-cancel"></div>
        </div>
      </div>

      <footer class="quote__foot">
        <p>Questions, or something to change? Reply to this quote, or write to <a data-site="email" href="#contact">${esc(SITE.email)}</a>.</p>
      </footer>
    </article>
  </div>
</section>

<section class="band" aria-labelledby="sq-next">
  <div class="wrap">
    <h2 class="band__title" id="sq-next">After the quote</h2>
    <div class="tiles tiles--3">
      <article class="tile"><h3>Change anything</h3><p>Add a day, swap a hotel, drop a place. We send a new version until it’s right, and it costs nothing to ask.</p></article>
      <article class="tile"><h3>Confirm</h3><p>When you’re happy, you confirm and pay the deposit. Then we book the hotels and apply for your visa.</p></article>
      <article class="tile"><h3>Get ready</h3><p>The visa approval letter comes by email. Before you fly, we send the final plan with your guide’s name and phone number.</p></article>
    </div>
    <div class="phero__actions">
      <a class="btn btn--primary btn--lg" href="plan.html#plan">Ask for your quote</a>
      <a class="btn btn--glass btn--lg" href="plan.html#what-if">What if something goes wrong?</a>
    </div>
  </div>
</section>`
  });
}

// 3. Kinds of traveller
if (exists('content/travellers.mjs')) {
  const { default: kinds } = await import(pathToFileURL(join(root, 'content/travellers.mjs')).href + `?t=${Date.now()}`);
  for (const t of kinds) {
    pages.push({
      file: `${t.id}.html`,
      opts: {
        title: t.title,
        description: t.description,
        search: `A page on a Bhutan tour company’s website about trips for ${t.who}: how the company plans them, itineraries to start from and practical notes. Light page with a large photo, rounded tiles and itinerary cards.`,
        css: ['pages/content', 'components/qa'],
        crumbs: [['Trips', 'trips.html'], [t.short]],
        image: t.photo,
        notes: t.notes,
        source: 'content/travellers.mjs'
      },
      main: `
<!-- ============================== ${t.short.toUpperCase()} ============================== -->
<section class="phero phero--photo" aria-labelledby="tr-title">
  <div class="phero__media">${img(t.photo, { alt: t.alt, eager: true })}</div>
  <div class="phero__inner wrap">
    <p class="crumbs">${esc(t.kicker)}</p>
    <h1 class="phero__title" id="tr-title">${esc(t.h1)}</h1>
    <p class="phero__lead">${esc(t.lead)}</p>
  </div>
</section>

<section class="band" aria-labelledby="tr-how">
  <div class="wrap">
    <h2 class="band__title" id="tr-how">${esc(t.howTitle || 'How we plan it')}</h2>
    <div class="tiles tiles--${t.how.length % 3 === 0 ? 3 : 2}">
      ${t.how.map(([h, d]) => `<article class="tile"><h3>${esc(h)}</h3><p>${d}</p></article>`).join('\n      ')}
    </div>
  </div>
</section>
${t.extra ? `
<section class="band" aria-labelledby="tr-extra">
  <div class="wrap split">
    <div>
      <h2 class="band__title" id="tr-extra">${esc(t.extra.title)}</h2>
      ${t.extra.text ? `<p class="band__text">${t.extra.text}</p>` : ''}
    </div>
    <ul class="ticks ticks--big">
      ${t.extra.items.map(([h, d]) => `<li><strong>${esc(h)}</strong> ${d}</li>`).join('\n      ')}
    </ul>
  </div>
</section>` : ''}
<section class="band" aria-labelledby="tr-trips">
  <div class="wrap">
    <h2 class="band__title" id="tr-trips">Itineraries to start from</h2>
    <p class="band__text">${esc(t.tripsText || 'Every trip is private, so we change any of these to suit you.')}</p>
    ${journeyCards(t.journeys)}
  </div>
</section>

<section class="band" aria-labelledby="tr-know">
  <div class="wrap split">
    <h2 class="band__title" id="tr-know">Good to know</h2>
    <div class="qlist">
      ${t.know.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><div class="qa__a"><p>${a}</p></div></details>`).join('\n      ')}
    </div>
  </div>
</section>`
    });
  }
}

// 3b. The regional pages, one per language, from content/regional.mjs
if (exists('content/regional.mjs')) {
  const { default: langs } = await import(pathToFileURL(join(root, 'content/regional.mjs')).href + `?t=${Date.now()}`);
  const alternates = Object.fromEntries(langs.map(l => [l.lang, l.file]));
  alternates['x-default'] = langs[0].file;
  const LANG_NAME = { en: 'English', hi: 'हिन्दी', bn: 'বাংলা' };
  for (const t of langs) {
    const first = t.order[0];
    const names = JSON.stringify(t.mapNames);
    pages.push({
      file: t.file,
      opts: {
        title: t.title,
        description: t.description,
        search: t.search,
        lang: t.lang,
        css: ['pages/content', 'components/map3d', 'components/qa', 'components/owner', 'pages/regional'],
        js: ['components/owner-blocks', 'components/regional-map'],
        alternates,
        contact: false,
        image: t.photo,
        crumbs: [[t.title]],
        notes: t.notes,
        source: 'content/regional.mjs'
      },
      main: `
<!-- ============================== REGIONAL (${t.lang}) ============================== -->
<section class="phero phero--photo" aria-labelledby="rg-title">
  <div class="phero__media">${img(t.photo, { alt: t.alt[t.lang], eager: true })}</div>
  <div class="phero__inner wrap">
    <nav class="langs" aria-label="Language">${langs.map(l => `<a href="${l.file}" hreflang="${l.lang}" lang="${l.lang}"${l.lang === t.lang ? ' aria-current="page"' : ''}>${LANG_NAME[l.lang]}</a>`).join('')}</nav>
    <p class="crumbs">${esc(t.kicker)}</p>
    <h1 class="phero__title" id="rg-title">${esc(t.h1)}</h1>
    <p class="phero__lead">${esc(t.lead)}</p>
    <div class="phero__actions"><a class="btn btn--primary btn--lg" href="plan.html#regional-${first}">${esc(t.ctaPlan)}</a><a class="btn btn--glass btn--lg" data-site="whatsapp" data-keep-text href="#contact">${esc(t.ctaWa)}</a></div>
  </div>
</section>

<section class="band" id="need" aria-labelledby="rg-need">
  <div class="wrap">
    <h2 class="band__title" id="rg-need">${esc(t.factsTitle)}</h2>
    <p class="band__text">${esc(t.factsText)}</p>
    <div class="natgrid">
      ${t.order.map(k => { const n = t.nat[k]; return `<article class="nat" id="from-${k}">
        <h3 class="nat__name">${esc(n.name)}</h3>
        <dl class="nat__rows">
          ${n.rows.map(([a, b, c]) => `<div><dt>${esc(a)}</dt><dd class="nat__big">${esc(b)}</dd><dd class="nat__text">${esc(c)}</dd></div>`).join('\n          ')}
        </dl>
        <a class="btn btn--light btn--sm nat__cta" href="${n.cta[1]}">${esc(n.cta[0])}</a>
      </article>`; }).join('\n      ')}
    </div>
  </div>
</section>

<section class="band rroutes" id="by-road" aria-labelledby="rg-road">
  <div class="wrap">
    <h2 class="band__title" id="rg-road">${esc(t.roadTitle)}</h2>
    <p class="band__text">${esc(t.roadText)}</p>
    <div class="rgrid">
      <div class="rgrid__map">
        <div class="rmap" data-rmap data-names="${esc(names)}" aria-hidden="true"></div>
        <div class="rtabs" role="group" aria-label="${esc(t.roadTitle)}"><button type="button" data-rmode="road" aria-pressed="true">${esc(t.tabRoad)}</button><button type="button" data-rmode="air" aria-pressed="false">${esc(t.tabAir)}</button></div>
      </div>
      <div class="rgrid__list">
        <h3 class="rlist__h">${esc(t.tabRoad)}</h3>
        <ol class="rlist" role="list">
          ${t.routes.map(r => `<li data-rfocus="${r.focus}"${r.d ? ` data-rd="${r.d}"` : ''}><p class="rlist__name">${esc(r.name)}</p><p class="rlist__time">${esc(r.time)}</p><p class="rlist__text">${esc(r.text)}</p></li>`).join('\n          ')}
        </ol>
        <p class="rlist__note">${esc(t.otherCrossings)}</p>
        <h3 class="rlist__h" id="by-air">${esc(t.tabAir)}</h3>
        <ol class="rlist" role="list">
          ${t.air.map(r => `<li data-rfocus="${r.focus}" data-rmode-for="air" data-rd="${r.focus === 'paro' ? 90 : 150}"><p class="rlist__name">${esc(r.name)}</p><p class="rlist__text">${esc(r.text)}</p></li>`).join('\n          ')}
        </ol>
        <p class="rlist__note">${esc(t.airNote)}</p>
      </div>
    </div>
  </div>
</section>

<section class="band" id="permit" aria-labelledby="rg-permit">
  <div class="wrap split">
    <div class="split__side">
      <h2 class="band__title" id="rg-permit">${esc(t.permitTitle)}</h2>
      <p class="band__text">${esc(t.permitText)}</p>
    </div>
    <ol class="psteps" role="list">
      ${t.permitSteps.map(([a, b]) => `<li><h3>${esc(a)}</h3><p>${esc(b)}</p></li>`).join('\n      ')}
    </ol>
  </div>
</section>

<section class="band" id="trips" aria-labelledby="rg-trips">
  <div class="wrap">
    <h2 class="band__title" id="rg-trips">${esc(t.typesTitle)}</h2>
    <div class="tiles tiles--3">
      ${t.types.map(([a, b, href]) => `<article class="tile"><h3>${esc(a)}</h3><p>${esc(b)}</p>${href ? `<a class="tile__link link-chevron" href="${href}" lang="en">${esc(t.more)}</a>` : ''}</article>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="band" id="money" aria-labelledby="rg-money">
  <div class="wrap split">
    <h2 class="band__title" id="rg-money">${esc(t.moneyTitle)}</h2>
    <ul class="ticks ticks--big">
      ${t.money.map(m => `<li>${esc(m)}</li>`).join('\n      ')}
      <li><span data-owner="rupees" data-yes="${esc(t.rupeesYes)}" data-no="${esc(t.rupeesNo)}"></span></li>
      <li>${esc(t.langsLabel)} <span data-owner="languages"></span></li>
    </ul>
  </div>
</section>

<section class="band" id="questions" aria-labelledby="rg-faq">
  <div class="wrap split">
    <h2 class="band__title" id="rg-faq">${esc(t.faqTitle)}</h2>
    <div class="qlist">
      ${t.faq.map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><div class="qa__a"><p>${esc(a)}</p></div></details>`).join('\n      ')}
    </div>
  </div>
</section>

<section class="cta dark" id="contact" aria-labelledby="cta-title">
  <div class="cta__bg">
    <picture><source media="(max-aspect-ratio: 3/4)" srcset="assets/photos/hazySunrise-p600.webp 600w, assets/photos/hazySunrise-p1200.webp 1200w" sizes="100vw"><img src="assets/photos/hazySunrise-1600.webp" srcset="assets/photos/hazySunrise-800.webp 800w, assets/photos/hazySunrise-1600.webp 1600w, assets/photos/hazySunrise-2400.webp 2400w" sizes="100vw" alt="" loading="lazy" decoding="async"></picture>
  </div>
  <div class="cta__inner">
    <h2 class="cta__title" id="cta-title">${esc(t.ctaTitle)}</h2>
    <p class="cta__text">${esc(t.ctaText)}</p>
    <div class="cta__actions">
      <a class="btn btn--primary btn--lg" href="plan.html#regional-${first}">${esc(t.ctaPlan)}</a>
      <a class="btn btn--glass btn--lg" data-site="whatsapp" data-keep-text href="#contact">${esc(t.ctaWa)}</a>
    </div>
    <p class="cta__contact"><a data-site="email" href="#contact">${esc(SITE.email)}</a> · <a data-site="phone" href="#contact">${esc(SITE.phone)}</a></p>
  </div>
</section>`
    });
  }
}

/* ---------------------------------------------------------------------------
   The page skeleton (the same as the hand-written pages)
   ------------------------------------------------------------------------ */
function render({ file, opts, main }) {
  const title = opts.fullTitle || `${opts.title} · ${TITLE_BRAND}`;
  const search = opts.search || `A page on a Bhutan tour company’s website: ${opts.description} Light, warm pages on a rice-paper background, with serif headlines, large photos and rounded white cards.`;
  const css = (opts.css || []).map(c => `  <link rel="stylesheet" href="assets/css/${c}.css">`).join('\n');
  const js = (opts.js || []).map(s => `<script src="assets/js/${s}.js" defer></script>`).join('\n');
  const image = opts.image && PHOTOS[opts.image] ? `assets/photos/${opts.image}-1600.webp` : 'assets/photos/og.jpg';
  const alt = [];
  if (SITE_URL) {
    alt.push(`  <meta property="og:url" content="${abs(file)}">`);
    if (!opts.noindex) alt.push(`  <link rel="canonical" href="${abs(file)}">`); // noindex pages get no canonical
    for (const [lang, href] of Object.entries(opts.alternates || {})) alt.push(`  <link rel="alternate" hreflang="${lang}" href="${abs(href)}">`);
  }
  const notes = opts.notes && opts.notes.length ? `
<aside class="notes" aria-label="Notes">
  <div class="wrap">
    <ol class="footnotes">
      ${opts.notes.map((n, i) => `<li id="fn-${i + 1}"><sup>${i + 1}</sup> ${n}</li>`).join('\n      ')}
    </ol>
  </div>
</aside>
` : '';
  return `<!DOCTYPE html>
<!-- Built by tools/build.mjs from ${opts.source || (exists(join('content', file)) ? `content/${file}` : 'data')}. Edit that, then run: node tools/build.mjs -->
<html lang="${opts.lang || 'en'}" class="no-js">
<head>
<!-- partial:head -->
<!-- /partial:head -->
  <title>${esc(title)}</title>
  <meta name="claude:search" content="${esc(search)}">
  <meta name="description" content="${esc(opts.description)}">${opts.noindex ? '\n  <meta name="robots" content="noindex">' : ''}
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(opts.description)}">
  <meta property="og:image" content="${abs(image)}">
${alt.length ? alt.join('\n') + '\n' : ''}${css}
<!-- jsonld -->
<!-- /jsonld -->
</head>
<body class="${opts.bodyClass || 'top-dark'}" data-page="${file.replace(/\.html$/, '')}"${opts.nav ? ` data-nav="${opts.nav}"` : ''}${opts.festival ? ` data-festival="${opts.festival}"` : ''}>
<!-- partial:header -->
<!-- /partial:header -->

<main id="main">
${main}
${opts.contact === false ? '' : `
<!-- partial:${opts.contactPartial || 'contact'} -->
<!-- /partial:${opts.contactPartial || 'contact'} -->
`}
</main>
${notes}
<!-- partial:footer -->
<!-- /partial:footer -->
${opts.modal ? `<!-- partial:modal -->
<!-- /partial:modal -->
` : ''}
<!-- partial:scripts -->
<!-- /partial:scripts -->
${js}
</body>
</html>
`;
}

/* Keep the partials already filled in, so a rebuild leaves pages unchanged
   until sync-partials has something new to copy in. */
function keepPartials(fresh, file) {
  if (!exists(file)) return fresh;
  const old = read(file);
  const filled = {};
  old.replace(/<!-- partial:([\w-]+) -->([\s\S]*?)<!-- \/partial:\1 -->/g, (m, name, body) => { filled[name] = body; return m; });
  old.replace(/<!-- jsonld -->([\s\S]*?)<!-- \/jsonld -->/, (m, body) => { filled['#jsonld'] = body; return m; });
  return fresh
    .replace(/<!-- partial:([\w-]+) -->\n<!-- \/partial:\1 -->/g, (m, name) => (name in filled ? `<!-- partial:${name} -->${filled[name]}<!-- /partial:${name} -->` : m))
    .replace(/<!-- jsonld -->\n<!-- \/jsonld -->/, m => ('#jsonld' in filled ? `<!-- jsonld -->${filled['#jsonld']}<!-- /jsonld -->` : m));
}

const built = new Map(); // file -> opts
for (const p of pages) {
  let html = keepPartials(render(p), p.file);
  // GitHub Pages serves 404.html at any depth (/a/b/missing), so its links and assets resolve from the root
  if (p.file === '404.html') html = html.replace('<head>\n', '<head>\n  <base href="/">\n');
  write(p.file, html);
  built.set(p.file, p.opts);
}

/* ---------------------------------------------------------------------------
   Structured data (schema.org JSON-LD), for every page in the folder
   ------------------------------------------------------------------------ */
const ORG_ID = `${SITE_URL}/#organization`;
const sameAs = Object.entries(OWNER.profiles || {}).filter(([k, v]) => v && k !== 'googleReview').map(([, v]) => v);
const ORG = {
  '@type': 'TravelAgency',
  '@id': ORG_ID,
  name: BRAND,
  ...(SITE.legalName ? { legalName: SITE.legalName } : {}),
  description: 'Private tours, treks and festival trips in Bhutan, planned and guided from Paro.',
  email: SITE.email,
  telephone: SITE.phone,
  address: { '@type': 'PostalAddress', addressLocality: 'Paro', addressRegion: 'Paro', addressCountry: 'BT' },
  ...(GEO.places.paro ? { geo: { '@type': 'GeoCoordinates', latitude: GEO.places.paro[1], longitude: GEO.places.paro[2] } } : {}),
  ...(SITE.licence && !/^0+$/.test(SITE.licence) ? { identifier: { '@type': 'PropertyValue', name: 'Business licence (Department of Industry, Bhutan)', value: SITE.licence } } : {}),
  areaServed: { '@type': 'Country', name: 'Bhutan' },
  priceRange: 'Price on request'
};
if (SITE_URL) { ORG.url = `${SITE_URL}/`; ORG.logo = `${SITE_URL}/assets/img/logo-512.png`; ORG.image = `${SITE_URL}/assets/photos/og.jpg`; }
if (sameAs.length) ORG.sameAs = sameAs;
if (OWNER.languages && OWNER.languages.length) ORG.knowsLanguage = OWNER.languages;
if (OWNER.founded) ORG.foundingDate = String(OWNER.founded);
if (OWNER.founder && OWNER.founder.name) ORG.founder = { '@type': 'Person', name: OWNER.founder.name };
if (OWNER.officeHours && OWNER.officeHours.days) {
  const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  ORG.openingHoursSpecification = { '@type': 'OpeningHoursSpecification', dayOfWeek: OWNER.officeHours.days.map(d => D[d]), opens: OWNER.officeHours.from, closes: OWNER.officeHours.to };
}
const orgRef = { '@id': ORG_ID };
const place = key => {
  const g = GEO.places[key];
  return g ? { '@type': 'Place', name: g[0], geo: { '@type': 'GeoCoordinates', latitude: g[1], longitude: g[2] }, address: { '@type': 'PostalAddress', addressRegion: g[0], addressCountry: 'BT' } } : undefined;
};
function event(f) {
  const p = FESTIVALS.pages[f.id];
  const e = {
    '@type': 'Event',
    name: `${f.name} ${f.start.slice(0, 4)}`,
    startDate: f.start,
    endDate: f.end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: Object.assign(place(f.place) || {}, { '@type': 'Place', name: f.venue }),
    description: p ? p.lead : `${f.name} at ${f.venue}.`,
    isAccessibleForFree: true
  };
  if (p) { e.image = abs(`assets/photos/${p.photo}-1600.webp`); e.url = abs(`festival-${f.id}.html`); }
  return e;
}
function faqFrom(html) {
  const qs = [];
  html.replace(/<details class="qa"><summary>([\s\S]*?)<\/summary>\s*<div class="qa__a">([\s\S]*?)<\/div><\/details>/g, (m, q, a) => {
    qs.push({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a.replace(/<a class="link-chevron"[^>]*>[\s\S]*?<\/a>/g, '')) } });
    return m;
  });
  return qs;
}
function crumbs(file, opts, html) {
  if (file === 'index.html') return null;
  const list = (opts && opts.crumbs) || [[strip((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '').split(' · ')[0]]];
  const items = [['Home', 'index.html'], ...list];
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, href], i) => Object.assign({ '@type': 'ListItem', position: i + 1, name }, href || i === items.length - 1 ? { item: abs(href || file) } : {}))
  };
}
function trip(j) {
  const t = { '@type': 'TouristTrip', name: j.name, description: j.tagline, touristType: j.idealFor, provider: orgRef, itinerary: { '@type': 'ItemList', numberOfItems: j.plan.length, itemListElement: j.plan.map(([title, text], i) => ({ '@type': 'ListItem', position: i + 1, name: `Day ${i + 1}: ${title}`, description: text })) } };
  t.url = abs(`trips.html#journey-${j.id}`);
  t.offers = { '@type': 'Offer', availability: 'https://schema.org/InStock', description: 'Price on request: a written quote for your dates', offeredBy: orgRef };
  return t;
}

function jsonld(file, html) {
  const opts = built.get(file) || {};
  const graph = [];
  const page = file.replace(/\.html$/, '');
  if (page === 'index') graph.push(ORG, { '@type': 'WebSite', name: BRAND, inLanguage: 'en', publisher: orgRef, ...(SITE_URL ? { url: `${SITE_URL}/` } : {}) });
  else graph.push(ORG);
  if (page === 'about') graph.push({ '@type': 'AboutPage', name: `About ${BRAND}`, mainEntity: orgRef });
  if (page === 'trips') graph.push({ '@type': 'ItemList', name: 'Sample itineraries', itemListElement: JOURNEYS.map((j, i) => ({ '@type': 'ListItem', position: i + 1, item: trip(j) })) });
  if (page === 'faq' || /class="qa"/.test(html)) {
    const qs = faqFrom(html);
    if (qs.length) graph.push({ '@type': 'FAQPage', mainEntity: qs });
  }
  if (page === 'festivals') graph.push({ '@type': 'ItemList', name: `Festivals in Bhutan, ${FESTIVALS.year}`, itemListElement: FESTIVALS.list.map((f, i) => ({ '@type': 'ListItem', position: i + 1, item: event(f) })) });
  if (opts.festival) graph.push(event(FESTIVALS.list.find(f => f.id === opts.festival)));
  if (opts.article) {
    graph.push({
      '@type': 'Article',
      headline: opts.title,
      description: opts.description,
      datePublished: opts.article.date,
      dateModified: opts.article.modified || opts.article.date,
      inLanguage: opts.lang || 'en',
      author: orgRef,
      publisher: orgRef,
      ...(opts.image ? { image: abs(`assets/photos/${opts.image}-1600.webp`) } : {}),
      ...(SITE_URL ? { mainEntityOfPage: abs(file) } : {})
    });
  }
  const bc = crumbs(file, opts, html);
  if (bc) graph.push(bc);
  if (opts.ld) graph.push(...[].concat(opts.ld));
  // A single block; "</" is escaped so the data can't close the script early.
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 1).replace(/<\//g, '<\\/');
  return `<!-- jsonld -->\n<script type="application/ld+json">\n${json}\n</script>\n<!-- /jsonld -->`;
}

/* Link-preview and canonical tags for the hand-written pages too (the built
   ones get them from render): a full address for the preview photo, the
   page's own address, and the canonical link unless the page is noindex. */
function headTags(file, html) {
  if (!SITE_URL) return html;
  const ogImage = /\n[ \t]*<meta property="og:image"[^>]*>/;
  // relative og:image becomes absolute; an old site address (e.g. github.io) is moved to SITE_URL
  let h = html.replace(/(<meta property="og:image" content=")(?:https?:\/\/[^/"]+\/)?([^"]+)"/, (m, a, p) => `${a}${abs(p)}"`);
  h = h.replace(/(<link rel="canonical" href=")[^"]*"/, `$1${abs(file)}"`).replace(/(<meta property="og:url" content=")[^"]*"/, `$1${abs(file)}"`);
  if (!/rel="canonical"/.test(h) && !/name="robots" content="noindex"/.test(h)) h = h.replace(ogImage, m => `${m}\n  <link rel="canonical" href="${abs(file)}">`);
  if (!/property="og:url"/.test(h)) h = h.replace(ogImage, m => `${m}\n  <meta property="og:url" content="${abs(file)}">`);
  return h;
}

const allPages = readdirSync(root).filter(f => f.endsWith('.html')).sort();
for (const file of allPages) {
  const html = read(file);
  let out = stamp(headTags(file, html));
  if (!/<!-- jsonld -->/.test(out)) out = out.replace('</head>', '<!-- jsonld -->\n<!-- /jsonld -->\n</head>');
  out = out.replace(/<!-- jsonld -->[\s\S]*?<!-- \/jsonld -->/, () => jsonld(file, html));
  if (out !== html || check) write(file, out);
}

/* ---------------------------------------------------------------------------
   sitemap.xml and robots.txt, once the site's address is known
   ------------------------------------------------------------------------ */
if (SITE_URL) {
  const listed = allPages.filter(f => !/name="robots" content="noindex"/.test(read(f)));
  // lastmod: the day the page last changed in git, or today while it has uncommitted changes
  const today = new Date().toISOString().slice(0, 10);
  const lastmod = f => {
    try {
      if (execFileSync('git', ['status', '--porcelain', '--', f], { cwd: root, encoding: 'utf8' }).trim()) return today;
      return execFileSync('git', ['log', '-1', '--format=%cs', '--', f], { cwd: root, encoding: 'utf8' }).trim() || today;
    } catch { return today; }
  };
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map(f => `  <url><loc>${abs(f)}</loc><lastmod>${lastmod(f)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  // guests' trip files stay out of search engines (trip.html itself is noindex)
  write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /assets/trips/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
}

/* ---------------------------------------------------------------------------
   Finally the partials
   ------------------------------------------------------------------------ */
console.log(stale ? `${stale} file(s) ${check ? 'out of date' : 'built'}.` : 'Built pages are up to date.');
try {
  execFileSync(process.execPath, [join(root, 'tools/sync-partials.mjs'), ...(check ? ['--check'] : [])], { stdio: 'inherit' });
} catch (e) { process.exitCode = 1; }
if (check && stale) process.exitCode = 1;
