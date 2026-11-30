// Saves Brilliant's resolved tokens as brilliant/resolved.json, keeping only this design's tokens.
//   node scripts/import-resolved.mjs <file>
// <file> is the answer of the Brilliant MCP call convert_html({ tokens: true }) for the project happy-bagel/untitled
// (Claude can produce it: "sync design tokens from Brilliant").
import { readFileSync, writeFileSync } from 'node:fs';

const raw = readFileSync(process.argv[2], 'utf8');
const base = JSON.parse(raw.slice(raw.indexOf('{'))).tokens.values.base;

// Brilliant's starter template ships palettes, numbered scale steps and default roles this design never uses.
const STOCK = [
  /^(primary|secondary|tertiary|quaternary|neutral|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|stone)(\.|$)/,
  /^(spacing|radius|visibility|stroke\.width|font\.(size|weight|lineHeight|letterSpacing))\.\d+(\.\d+)?$/,
  /^spacing\.overlap\./,
  /^font\.family\.(serif|mono)$/,
  /^font\.size\.(base|7xl|8xl|9xl)$/,
  /^color\.(secondary|tertiary|quaternary|info|glow)(\.|$)/,
  /^color\.on-(secondary|tertiary|quaternary|success|error|warning|info)$/,
  /^color\.(text\.display\.alt|surface\.pressed)$/,
];
const kept = Object.fromEntries(Object.entries(base).filter(([k]) => !STOCK.some(r => r.test(k))).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(new URL('../brilliant/resolved.json', import.meta.url), JSON.stringify(kept, null, 2) + '\n');
console.log(`brilliant/resolved.json: ${Object.keys(kept).length} tokens (${Object.keys(base).length - Object.keys(kept).length} stock tokens left out)`);
