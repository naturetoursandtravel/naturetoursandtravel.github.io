#!/usr/bin/env node
/* =============================================================================
   Copies the shared blocks in partials/ into every page.

   In a page, a shared block sits between two comments:
     <!-- partial:header -->  ...  <!-- /partial:header -->
   This script replaces what is between them with partials/header.html.
   It also marks the page's own links in the header with aria-current="page",
   fills in the Dzongkha letters the font has to include, and stamps the
   CSS and JS links with a hash of each file (tools/stamp.mjs).

   Usage (from the project folder, Node 18 or later, nothing to install):
     node tools/sync-partials.mjs           update the pages
     node tools/sync-partials.mjs --check   only report pages that are out of date
   ========================================================================== */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stamp } from './stamp.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const read = p => readFileSync(join(root, p), 'utf8');
const list = (dir, ext) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter(f => f.endsWith(ext)).map(f => join(dir, f)) : []);

const pages = list('.', '.html');
const cache = new Map();
function partial(name) {
  if (!cache.has(name)) {
    const file = join('partials', `${name}.html`);
    if (!existsSync(join(root, file))) throw new Error(`No such partial: ${file}`);
    cache.set(name, read(file).replace(/\s+$/, ''));
  }
  return cache.get(name);
}

// The Dzongkha font is loaded with only the letters the site uses (U+0F00 to U+0FFF).
const sources = [...pages, ...list('partials', '.html'), ...list('assets/js/data', '.js')];
const letters = [...new Set(sources.map(read).join('').match(/[ༀ-࿿]/g) || [])].sort().join('');
const glyphs = encodeURIComponent(letters);

// Links to the page itself get aria-current="page" (the nav shows it in bold).
// A page can name its section with <body data-nav="festivals.html">: links to
// that page get aria-current="true".
function markCurrent(html, file, section) {
  return html.replace(/<a ([^>]*?)href="([^"#]+)"/g, (m, attrs, href) => {
    if (attrs.includes('aria-current')) return m;
    if (href === file) return `<a ${attrs}href="${href}" aria-current="page"`;
    if (section && href === section) return `<a ${attrs}href="${href}" aria-current="true"`;
    return m;
  });
}

let changed = 0;
for (const file of pages) {
  const src = read(file);
  const section = (src.match(/<body[^>]*\sdata-nav="([^"]+)"/) || [])[1];
  const out = stamp(src.replace(/<!-- partial:([\w-]+) -->[\s\S]*?<!-- \/partial:\1 -->/g, (m, name) => {
    let html = partial(name).replaceAll('{{dz-glyphs}}', glyphs);
    if (name === 'header') html = markCurrent(html, file.replace(/^\.\//, ''), section);
    return `<!-- partial:${name} -->\n${html}\n<!-- /partial:${name} -->`;
  }));
  if (out === src) continue;
  changed++;
  if (check) console.log(`out of date: ${file}`);
  else { writeFileSync(join(root, file), out); console.log(`updated: ${file}`); }
}
console.log(changed ? `${changed} page(s) ${check ? 'need updating' : 'updated'}.` : 'All pages are up to date.');
if (check && changed) process.exitCode = 1;
