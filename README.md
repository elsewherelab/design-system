# Elsewhere Lab design system

**The design lives in Brilliant**: project `happy-bagel/untitled` (https://brilliant.design/happy-bagel/untitled).
Foundations, components, every screen and state, motion and guidelines are there. This repo only turns its
design tokens into files code can use. No project defines its own colours, sizes, fonts, radii, shadows or durations.

| File | What it is |
|---|---|
| `dist/tokens.css` | Every token as a CSS custom property. Import it once per app. |
| `dist/tokens.json` | The same values fully resolved per workspace, for JS (canvas, WebGL, charts, emails). |
| `brilliant/resolved.json` | Mirror of Brilliant's resolved tokens (its stock template palettes left out). |
| `brilliant/default.ds` | Mirror of the Brilliant statements the resolved list cannot carry: workspace modes, aliases, typography and shadow styles. |
| `build.mjs` | Builds `dist/` from `brilliant/`. `npm run check` fails when `dist/` is stale. |

## Use it in a project
```sh
npm install github:elsewherelab/design-system#v1.2.0
```
```css
@import "@elsewherelab/design-system/tokens.css";
.card { background: var(--color-white); border: var(--stroke-width-subtle) solid var(--color-line); border-radius: var(--radius-card); }
.card h2 { font: var(--typography-card-title); color: var(--color-ink); }
.toast { box-shadow: var(--shadow-toast); transition: opacity var(--motion-duration-fast); }
```
```js
import tokens from '@elsewherelab/design-system/tokens.json' with { type: 'json' };
const accent = tokens.modes[workspace]['color.accent']; // workspace: 'agency' | 'venue'
```
- Names: the Brilliant token with dots as dashes. `color.accent.soft` → `--color-accent-soft`, `font.lineHeight.snug` → `--font-line-height-snug`.
- Units are included: px for spacing, size, radius, blur, font size and stroke width; em for letter spacing; ms for motion.
- Composed tokens: Brilliant holds the parts, the build writes the CSS value.
  - `X.min` + `X.max` + `X.vw` (or `X.vh`) → `--x: clamp(min, vw, max)` (fluid sizes, e.g. `--font-size-site-fluid-10`).
  - `X.x1` `X.y1` `X.x2` `X.y2` → `--x: cubic-bezier(…)` (easings, e.g. `--motion-easing-site-1`).
  - `shadow.*` with `inset(…)` entries → `inset` box-shadows; `shadow.*.text` → a `text-shadow` value (no spread).
- `--typography-*` are `font` shorthands (weight, size/line-height, family). Add `letter-spacing: var(--font-letter-spacing-eyebrow)` and `text-transform: uppercase` for the eyebrow style.
- Workspaces: agency (blue) is the default. `data-workspace="venue"` on `<html>` or any container switches to crimson, aliases and accent shadows included.
- Fonts: load Funnel Display (500, 600) and Funnel Sans (400 to 700), e.g. from Google Fonts. The tokens only name them.
- The landing site has its own group (`site`): colours (`--color-site-*`, alpha tints like `--color-site-white-88`), ordinal scales smallest-first (`--font-size-site-1…`, `--spacing-site-1…`, `--size-site-1…`, `--font-line-height-site-*`, `--font-letter-spacing-site-*`, `--motion-duration-site-*`, `--blur-site-*`), fluid sizes, shadows and radii. Its accents follow the workspace (agency = Real Estate, venue = Events).
- Never write a hex value, px size, duration or easing in app code. If a value is missing, add a token in Brilliant first.
  What may stay in code: layout geometry that is not a design value (percent positions, grid fractions, aspect ratios, keyframe offsets, z-index), media-query breakpoints (CSS variables cannot be used there), SVG path and SMIL animation attributes, and the 0/1/100% / `auto` / keyword values.

## Change a token
1. Change it in Brilliant (`Styles/default.ds`). Screens and components there update.
2. Sync the mirror. Ask Claude to "sync design tokens from Brilliant": it saves Brilliant's resolved tokens
   (`convert_html` with `tokens: true`) and runs `node scripts/import-resolved.mjs <file>`, then copies any changed
   mode branch, alias, typography or shadow statement into `brilliant/default.ds`.
3. `npm run build && npm test`, bump the version, commit, tag (`git tag v1.1.0`), push.
4. Projects pick it up by moving their dependency to the new tag.

Animations are documented in Brilliant (Motion section, start and end frames); their durations are the
`--motion-duration-*` tokens.
