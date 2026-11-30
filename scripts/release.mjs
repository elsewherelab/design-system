// Decides the next version from what changed in dist/tokens.css since the last release tag, and writes it to package.json.
//   node scripts/release.mjs <previous tokens.css>   → prints the new version, or nothing when no token changed
// Removed token → major (apps using it would break), added token → minor, changed values only → patch.
import { readFileSync, writeFileSync } from 'node:fs';

// Keyed by selector and name: a token can be set in the base block and again in the venue block.
const vars = css => new Map([...css.matchAll(/^([^{}\n]+)\{([^}]*)\}/gm)].flatMap(([, sel, body]) =>
  [...body.matchAll(/^\s*(--[\w-]+):\s*(.+);$/gm)].map(m => [`${sel.trim()} ${m[1]}`, m[2]])));
const prevFile = process.argv[2];
const prev = vars(prevFile ? readFileSync(prevFile, 'utf8') : '');
const next = vars(readFileSync(new URL('../dist/tokens.css', import.meta.url), 'utf8'));

const removed = [...prev.keys()].filter(k => !next.has(k));
const added = [...next.keys()].filter(k => !prev.has(k));
const changed = [...next.keys()].filter(k => prev.has(k) && prev.get(k) !== next.get(k));
if (!removed.length && !added.length && !changed.length) process.exit(0);

const pkgUrl = new URL('../package.json', import.meta.url);
const pkg = JSON.parse(readFileSync(pkgUrl, 'utf8'));
const [maj, min, pat] = pkg.version.split('.').map(Number);
pkg.version = removed.length ? `${maj + 1}.0.0` : added.length ? `${maj}.${min + 1}.0` : `${maj}.${min}.${pat + 1}`;
writeFileSync(pkgUrl, JSON.stringify(pkg, null, 2) + '\n');

const list = (label, a) => (a.length ? `${label} (${a.length}): ${a.slice(0, 30).join(' ')}${a.length > 30 ? ' …' : ''}\n` : '');
writeFileSync(new URL('../.release-notes.txt', import.meta.url), list('Removed', removed) + list('Added', added) + list('Changed', changed));
console.log(pkg.version);
