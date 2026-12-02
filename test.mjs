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
  assert.equal(json.modes.agency['color.accent'], '#1E4FC2');
  assert.equal(json.modes.venue['color.accent'], '#8E1F4A');
  assert.equal(json.modes.venue['color.avatar.1'], '#8E1F4A');
  assert.equal(json.modes.venue['color.ink'], '#1C1917');
  assert.match(css, /--color-avatar-1: var\(--color-accent\);/);
  assert.match(css, /\[data-workspace="venue"\] \{\n  --color-accent: #8E1F4A;/);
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
  assert.equal(json.modes.venue['color.site.grad.start'], '#4A0E26');
  assert.equal(json.modes.venue['color.site.accent.soft'], '#FAEEF3');
  assert.match(css, /--radius-site-plan: 30px;/);
  assert.match(css, /--shadow-site-card: 0px 30px 70px 0px #0E1E3C14;/);
  assert.match(css, /--font-family-body: 'Inter'/);
});

test('composed and landing scale tokens', () => {
  assert.match(css, /--radius-site-hero: clamp\(var\(--radius-site-hero-min\), 4vw, var\(--radius-site-hero-max\)\);/);
  assert.match(css, /--size-site-fluid-4: clamp\(var\(--size-site-fluid-4-min\), 70vh, var\(--size-site-fluid-4-max\)\);/);
  assert.match(css, /--motion-easing-site-1: cubic-bezier\(0\.2, 0\.7, 0\.2, 1\);/);
  assert.match(css, /--shadow-site-11: inset 0px 1px 0px 0px var\(--color-site-white-95\), inset 0px -1px 0px 0px var\(--color-site-white-30\), 0px 18px 50px 0px var\(--color-site-ink-14\);/);
  assert.match(css, /--shadow-site-text: 0px 2px 30px var\(--color-site-black-25\);/);
  assert.match(css, /--size-site-62: 1240px;/);
  assert.doesNotMatch(css, /-vw:|-x1:/);
  assert.equal(json.modes.venue['color.site.accent.20'], '#8E1F4A33');
});
