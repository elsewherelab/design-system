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
| `dist/icons.js` | `ICONS` (74 stroke icons, 24 viewBox) and `LOGO`, built from the two mirrors below. |
| `brilliant/icons.json` | Mirror of Components › Icon and Components · Viewer & flows › Icon · viewer & flow: each variant's path from Brilliant's SVG export, in its 18px frame. |
| `brilliant/logo.json` | Mirror of Foundations › Logo mark (SVG export; the gradient comes from `--color-logo-start/end`). |
| `brilliant/assets/` → `dist/assets/` | Images the design places, exported from Brilliant (`sign-in-hero.jpg` = Screens › Sign-in › "hero · photo"). |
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

## Change a token (the pipeline)
```
Brilliant ──(1 sync)──► brilliant/ on main ──(2 Release workflow)──► vX.Y.Z tag ──(3 app workflow)──► app deploy branch ──► Render
```
1. **Brilliant → this repo (one message).** Change the token in Brilliant (`Styles/default.ds`), then ask Claude to
   "sync design tokens from Brilliant". Brilliant has no public API (its MCP server runs on your machine), so this step
   runs through Claude: it saves the resolved tokens (`convert_html` with `tokens: true`), runs
   `node scripts/import-resolved.mjs <file>`, copies changed mode branches, aliases, typography and shadows into
   `brilliant/default.ds`, and pushes to `main`.
   Icons and the logo sync the same way ("sync icons from Brilliant"): Claude exports the icon variants and the logo
   mark as SVG and writes their paths into `brilliant/icons.json` and `brilliant/logo.json`. A new icon is a new
   variant of an Icon set in Brilliant. Images: the web editor cannot hand an image file to Claude, so export the
   frame's image from Brilliant into `brilliant/assets/` under the same name (or ask Claude from the desktop app).
2. **Release (GitHub Actions, `.github/workflows/release.yml`).** A push that changes `brilliant/` or `build.mjs` builds
   `dist/`, runs the tests, compares `dist/tokens.css` with the last release and tags the next version: a removed token
   is a major version, an added token minor, changed values a patch. Then it notifies the apps listed in `APPS`
   (needs the `APPS_DISPATCH_TOKEN` secret; without it, run "Design system update" by hand in each app's Actions tab).
3. **Apps (their "Design system update" workflow).** Each app installs the new version on its deploy branch, checks that
   every `var(--…)` it uses still exists, builds, and pushes. Its host deploys the push. If a token the app uses was
   removed or renamed, the workflow fails and nothing is pushed; fix the app (or the token) and run it again.

Add an app: copy the landing page's `.github/workflows/design-system-update.yml` (set `DEPLOY_BRANCH`) and add the
repo to `APPS` in `release.yml`.

Animations are documented in Brilliant (Motion section, start and end frames); their durations are the
`--motion-duration-*` tokens.
