import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const css = readFileSync(new URL('dist/tokens.css', import.meta.url), 'utf8');
const json = JSON.parse(readFileSync(new URL('dist/tokens.json', import.meta.url), 'utf8'));

test('dist matches the Brilliant mirror', () => {
  execFileSync(process.execPath, ['build.mjs', '--check'], { cwd: new URL('.', import.meta.url) });
});

test('workspace modes resolve, aliases follow the accent', () => {
  assert.equal(json.modes.agency['color.accent'], '#0064E0');
  assert.equal(json.modes.venue['color.accent'], '#DC2626');
  assert.equal(json.modes.venue['color.avatar.1'], '#DC2626');
  assert.equal(json.modes.venue['color.ink'], '#0E1116');
  assert.match(css, /--color-avatar-1: var\(--color-accent\);/);
  assert.match(css, /\[data-workspace="venue"\] \{\n  --color-accent: #DC2626;/);
});

test('units and composites', () => {
  assert.match(css, /--spacing-lg: 8px;/);
  assert.match(css, /--font-letter-spacing-eyebrow: 0\.08em;/);
  assert.match(css, /--motion-duration-fast: 200ms;/);
  assert.match(css, /--typography-body: 400 14px\/1\.45 var\(--font-family\);/);
  assert.match(css, /--shadow-primary: 0px 6px 16px 0px var\(--color-ring-strong\);/);
  assert.doesNotMatch(css, /undefined|NaN/);
});

test('landing site group', () => {
  assert.equal(json.modes.venue['color.site.grad.start'], '#9F1239');
  assert.equal(json.modes.venue['color.site.accent.soft'], '#FEF0F0');
  assert.match(css, /--radius-site-plan: 30px;/);
  assert.match(css, /--shadow-site-card: 0px 30px 70px 0px #0E1E3C14;/);
  assert.match(css, /--font-family-body: 'Inter'/);
});
