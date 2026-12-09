// ─── Pixel-diff captured screenshots against the baseline ──────────
// Usage: node scripts/ui-diff.mjs <capturedDir> [baselineDir] [--threshold 0.1]
// Expects matching subpaths (e.g. desktop/dark/view-dashboard.png) in both.
// Prints per-file mismatch ratio; flags > maxRatio as CHANGED.

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';

const args = process.argv.slice(2);
const capturedDir = args[0];
const baselineDir = args[1] || 'docs/ui-baseline';
const thresholdIdx = args.indexOf('--threshold');
const threshold = thresholdIdx >= 0 ? Number(args[thresholdIdx + 1]) : 0.12;
// A page whose content legitimately changes (activity timestamps, rotating
// tips) will never be pixel-identical — flag above this ratio for review.
const maxRatio = Number(process.env.UI_DIFF_MAX_RATIO || 0.01);

if (!capturedDir) {
  console.error('Usage: node scripts/ui-diff.mjs <capturedDir> [baselineDir]');
  process.exit(2);
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (entry.endsWith('.png')) yield p;
  }
}

let checked = 0, flagged = 0, missing = 0;
const results = [];

for (const file of walk(capturedDir)) {
  const rel = relative(capturedDir, file);
  const baseline = join(baselineDir, rel);
  if (!existsSync(baseline)) { missing++; results.push([rel, 'NO-BASELINE']); continue; }

  const a = PNG.sync.read(readFileSync(baseline));
  const b = PNG.sync.read(readFileSync(file));
  if (a.width !== b.width || a.height !== b.height) {
    results.push([rel, `SIZE ${a.width}x${a.height} vs ${b.width}x${b.height}`]);
    flagged++; checked++; continue;
  }
  const diff = new PNG({ width: a.width, height: a.height });
  const diffPixels = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold });
  const ratio = diffPixels / (a.width * a.height);
  const verdict = ratio <= maxRatio ? 'ok' : 'CHANGED';
  if (verdict !== 'ok') flagged++;
  results.push([rel, `${(ratio * 100).toFixed(3)}% ${verdict}`]);
  checked++;
}

for (const [rel, verdict] of results) console.log(`  ${verdict.padEnd(24)} ${rel}`);
console.log(`\n${checked} compared, ${flagged} flagged, ${missing} missing baseline`);
process.exit(flagged > 0 ? 1 : 0);
