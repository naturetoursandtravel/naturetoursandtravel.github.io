#!/usr/bin/env node
/* =============================================================================
   Makes a private trip page for a guest: writes assets/trips/<code>.js and
   prints the link to send them (trip.html#<code>).

   Usage (Node 18 or later, nothing to install):
     node tools/new-trip.mjs --guests "Anna and Ben" --start 2027-04-12 --journey heart

   --journey is an itinerary id from assets/js/data/trips.js (its day plan is
   copied in, ready to edit). Then open the new file, fill in the hotels, the
   guide and the flights, and upload it with the rest of the site.

   The code is random and hard to guess, but anyone with the link can open the
   page: don't put passport numbers or payment details in a trip file.
   ========================================================================== */
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((out, a, i, all) => (a.startsWith('--') ? [...out, [a.slice(2), all[i + 1] && !all[i + 1].startsWith('--') ? all[i + 1] : true]] : out), []));
if (args.help || !args.start) {
  console.log('Usage: node tools/new-trip.mjs --guests "Anna and Ben" --start 2027-04-12 [--journey heart]');
  process.exit(args.help ? 0 : 1);
}
if (!/^\d{4}-\d{2}-\d{2}$/.test(args.start) || isNaN(Date.parse(args.start))) { console.error('--start must be a date like 2027-04-12'); process.exit(1); }

// the itinerary, if one was named
const win = { AC: {} };
vm.runInContext(readFileSync(join(root, 'assets/js/data/trips.js'), 'utf8'), vm.createContext({ window: win }));
const j = args.journey ? (win.AC.JOURNEYS || []).find(x => x.id === args.journey) : null;
if (args.journey && !j) { console.error(`No itinerary "${args.journey}" in assets/js/data/trips.js. Ids: ${(win.AC.JOURNEYS || []).map(x => x.id).join(', ')}`); process.exit(1); }

// a code like k7f3-9qpx: no 0/o or 1/l, so it reads clearly over the phone
const ALPHA = 'abcdefghijkmnpqrstuvwxyz23456789';
let code;
do {
  const b = randomBytes(8);
  const s = [...b].map(x => ALPHA[x % ALPHA.length]).join('');
  code = `${s.slice(0, 4)}-${s.slice(4)}`;
} while (existsSync(join(root, 'assets/trips', `${code}.js`)));

const q = s => JSON.stringify(s);
const places = j ? [...new Set(j.plan.map(d => d[2]).filter(Boolean))] : [];
const file = `/* Trip page for ${String(args.guests || 'a guest').replace(/\*\//g, '')}: trip.html#${code}
   Made by tools/new-trip.mjs. Anyone with the link can open the page, so
   no passport numbers or payment details here. */
(window.NT_TRIPS = window.NT_TRIPS || {})[${q(code)}] = {
  guests: ${q(args.guests || '')},
  start: ${q(args.start)},          // the first day, in Bhutan
  journey: ${q(j ? j.id : '')},
  // The days: [title, what happens, where you sleep (empty on the last day)]
  days: [
${(j ? j.plan : [['Arrive in Paro', '', 'Paro']]).map(d => `    [${q(d[0])}, ${q(d[1])}, ${q(d[2] || '')}]`).join(',\n')}
  ],
  hotels: { ${places.map(p => `${q(p)}: ''`).join(', ')} },
  guide: { name: '', phone: '', whatsapp: '', photo: '', languages: ['English'] },  // whatsapp: digits only, with 975
  driver: { name: '', phone: '', photo: '', note: '' },  // note: e.g. the car, so they can spot it at the airport
  arrive: '',        // e.g. 'Drukair KB 201 from Delhi, landing 10:40'
  leave: '',
  notes: [],         // anything else, e.g. 'Your visa approval letter is attached to our last email.'
  album: ''          // after the trip: a link to the shared photo album
};
`;
mkdirSync(join(root, 'assets/trips'), { recursive: true });
writeFileSync(join(root, 'assets/trips', `${code}.js`), file);
console.log(`Made assets/trips/${code}.js\nFill it in, upload it, then send the guest: trip.html#${code}`);
