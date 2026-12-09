// ─── Phase 1 CSS surgery: split globals.css into ordered layers ────
// PURE FILE MOVE — content is sliced at exact line boundaries; no CSS is
// edited. Order is preserved by the @import chain in globals.css, so the
// cascade must be byte-identical. Verify with git diff + screenshots.
//
// Run: node scripts/split-globals-css.mjs
// Verify: git diff --stat && bunx tsc? no — screenshot-diff per plan §5 Phase 1.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src', 'app', 'globals.css');

// 1-based inclusive line ranges (validated 2026-12-09; NOTE: banner comment
// openers `/* ====` sit one line ABOVE their title line — boundaries fall on
// blank lines / openers, never mid-comment).
// 1–127    tokens: tailwind imports, @theme inline, light/dark palettes
// 128–164  base: @layer base resets, mobile viewport, onboarding bg var
// 165–1048 components: cards/buttons/badges/nav/info-boxes/table/input + light-forced & dark override guards
// 1049–1614 utilities: transitions/glass/orbs/variants/keyframes/micro-interactions/skeletons
// 1615–end legacy: accumulated polish layers (5-e, 6-b, ROUND 8, TASK 6/8, …) — shrinks during screen passes
const LAYERS = [
  { file: 'tokens.css', start: 1, end: 127 },
  { file: 'base.css', start: 128, end: 164 },
  { file: 'components.css', start: 165, end: 1048 },
  { file: 'utilities.css', start: 1049, end: 1614 },
  { file: 'legacy.css', start: 1615, end: Number.POSITIVE_INFINITY },
];

const lines = readFileSync(src, 'utf8').split('\n');
const total = lines.length;
if (total < 6000) throw new Error(`globals.css has only ${total} lines — map is stale, aborting`);

const outDir = join(root, 'src', 'app', 'styles');
mkdirSync(outDir, { recursive: true });

let covered = 0;
for (const layer of LAYERS) {
  const end = Math.min(layer.end, total);
  const slice = lines.slice(layer.start - 1, end).join('\n').trimEnd() + '\n';
  writeFileSync(join(outDir, layer.file), slice);
  covered += end - layer.start + 1;
  console.log(`  ${layer.file}: lines ${layer.start}-${end} (${end - layer.start + 1} lines)`);
}
if (covered !== total) throw new Error(`Coverage ${covered} != total ${total} — gaps/overlaps, aborting`);

const imports = [
  '/* Single entry point — the cascade order below mirrors the original',
  '   globals.css exactly (split 2026-12-09, pure file move).',
  '   See docs/DESIGN-SYSTEM.md and UI-MODERNIZATION-PLAN.md Phase 1. */',
  "@import 'tailwindcss';",
  "@import 'tw-animate-css';",
  "@import './styles/tokens.css';",
  "@import './styles/base.css';",
  "@import './styles/components.css';",
  "@import './styles/utilities.css';",
  "@import './styles/legacy.css';",
  '',
].join('\n');
writeFileSync(src, imports);
console.log(`  globals.css rewritten as import entry (was ${total} lines)`);
