/* =============================================================================
   Version stamps for stylesheets and scripts.

   Every page links its CSS and JS as e.g. assets/css/base.css?v=1a2b3c4d, where
   the stamp is a hash of the file. When a file changes, its address changes,
   so a browser that cached the old file fetches the new one, and a page never
   runs with yesterday's stylesheet. Used by build.mjs and sync-partials.mjs.
   ========================================================================== */
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hashes = new Map();
function hash(path) {
  if (!hashes.has(path)) {
    const file = join(root, path);
    hashes.set(path, existsSync(file) ? createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8) : null);
  }
  return hashes.get(path);
}

export function stamp(html) {
  return html.replace(/((?:href|src)=")((?:\.\/)?assets\/[^"?#]+\.(?:css|js))(?:\?v=[0-9a-f]+)?"/g, (m, attr, path) => {
    const h = hash(path.replace(/^\.\//, ''));
    return h ? `${attr}${path}?v=${h}"` : `${attr}${path}"`;
  });
}
