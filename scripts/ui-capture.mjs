// ─── UI Baseline / Regression Screenshot Capture ────────────────────
// Part of the UI Modernization Plan (UI-MODERNIZATION-PLAN.md §8).
// Captures every app view + marketing page in {light, dark} × {desktop, mobile}.
//
// Usage:
//   bun scripts/ui-capture.mjs --out docs/ui-baseline [--only view1,view2]
//
// Requires: dev server on :3000 with a verified test user and an activated
// demo company (one-time, via the UI). Credentials from env
// UI_TEST_EMAIL / UI_TEST_PASSWORD (defaults below).

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ─── Config ─────────────────────────────────────────────────────────
const BASE = process.env.UI_BASE_URL || 'http://localhost:3000';
const EMAIL = process.env.UI_TEST_EMAIL || 'ui-test@alphaflow.dev';
const PASSWORD = process.env.UI_TEST_PASSWORD || 'UiTest2026!';

const args = process.argv.slice(2);
const getArg = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : def;
};
const OUT = getArg('--out', 'docs/ui-baseline');
const ONLY = getArg('--only', null)?.split(',').filter(Boolean) ?? null;

// The 24 SPA views (View union in src/app/login/page.tsx) + extras reachable
// via path navigation. Marketing pages are plain server routes.
const VIEWS = [
  'dashboard', 'transactions', 'exports', 'invoices', 'backups', 'audit-log',
  'accounts', 'journal', 'contacts', 'periods', 'ledger', 'reports',
  'bank-recon', 'aging', 'cash-flow', 'recurring', 'budget', 'projects',
  'settings', 'settings-company', 'settings-edelivery', 'annual-report',
  'hermes-oversight', 'einvoice-center',
];
const MARKETING = ['', 'features', 'pricing', 'about', 'faq', 'contact', 'ui-lab'];

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  mobile: { width: 390, height: 844 },
};
const THEMES = ['light', 'dark'];

// ─── Helpers ────────────────────────────────────────────────────────
async function ensureAuthedPage(browser, theme, viewport) {
  const ctx = await browser.newContext({ viewport, locale: 'da-DK' });
  await ctx.addInitScript((t) => {
    localStorage.setItem('theme', t);
    localStorage.setItem('alphaai-language', JSON.stringify({
      state: { language: 'da' }, version: 0,
    }));
    // Suppress the mobile onboarding-complete celebration overlay — it
    // replays on every fresh session and would photobomb app screenshots.
    localStorage.setItem('alphaflow-onboarding-dismissed', 'true');
  }, theme);
  const page = await ctx.newPage();

  // Login through the UI (cookie session then persists for this context).
  await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2500);
  // If already authed (SPA shows the app shell), skip the form.
  if ((await page.getByRole('button', { name: 'Log ud' }).count()) > 0) {
    return { ctx, page };
  }
  await page.getByRole('textbox', { name: 'E-mail' }).fill(EMAIL);
  await page.getByRole('textbox', { name: 'Adgangskode' }).first().fill(PASSWORD);
  await page.getByRole('button', { name: 'Log ind', exact: true }).click();
  await page.waitForTimeout(6000);
  // Re-enter demo mode (session-scoped — every new login starts in own data).
  // The demo company was seeded once via the UI ("Prøv demo-virksomhed").
  const demoResp = await page.evaluate(async () => {
    const enter = async () => {
      const r = await fetch('/api/demo-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'enter' }),
      });
      return { status: r.status, body: await r.text() };
    };
    let res = await enter();
    if (res.status !== 200) {
      await new Promise((ok) => setTimeout(ok, 2500));
      res = await enter();
    }
    return res;
  });
  console.log(`  demo-mode enter: ${demoResp.status} ${demoResp.body.slice(0, 120)}`);
  await page.waitForTimeout(1500);
  return { ctx, page };
}

async function settle(page, ms = 3500) {
  // Warmup pass: in dev, a first hit may trigger a Turbopack recompile that
  // outlasts the settle window (renders 404/partial CSS mid-compile — seen
  // as "Compiling…" in captures). A second goto lands on the warm route.
  await page.waitForTimeout(1200);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(ms);
}

async function shoot(page, path, file) {
  mkdirSync(dirname(file), { recursive: true });
  // fullPage:true is broken in this Chrome build (captureBeyondViewport
  // renders a squeezed layout with blank charts — verified 2026-12-09).
  // Workaround: grow the viewport to the content height, then take a
  // normal viewport screenshot.
  const target = page.viewportSize();
  const scrollHeight = await page.evaluate(
    () => Math.ceil(document.documentElement.scrollHeight),
  );
  const tallHeight = Math.min(scrollHeight + 20, 15000);
  if (tallHeight > target.height) {
    await page.setViewportSize({ width: target.width, height: tallHeight });
    // Resize can re-trigger entrance animations (e.g. the 2.3s onboarding
    // celebration on mobile) — let them play out before shooting.
    await page.waitForTimeout(2600);
  }
  await page.screenshot({ path: file, fullPage: false });
  if (tallHeight > target.height) {
    await page.setViewportSize(target);
  }
  console.log(`  ✓ ${path} → ${file}`);
}

// ─── Main ───────────────────────────────────────────────────────────
// Playwright's default pipe-based handshake hangs on this Windows host, so the
// capture connects to a self-launched headless Chrome over a TCP CDP port.
// Start it first:
//   chrome.exe --headless=new --remote-debugging-port=9222 --user-data-dir=%TEMP%\pw-cdp-profile about:blank
const CDP_URL = process.env.UI_CDP_URL || 'http://localhost:9222';
const browser = await chromium.connectOverCDP(CDP_URL, { timeout: 30000 });
try {
  for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
    for (const theme of THEMES) {
      console.log(`\n=== ${vpName} / ${theme} ===`);
      let authed = null;

      // Marketing + auth pages (no login needed)
      for (const m of MARKETING) {
        const name = m === '' ? 'home' : m;
        if (ONLY && !ONLY.includes(name)) continue;
        const ctx = await browser.newContext({ viewport, locale: 'da-DK' });
        await ctx.addInitScript((t) => localStorage.setItem('theme', t), theme);
        const page = await ctx.newPage();
        await page.goto(`${BASE}/${m}`, { waitUntil: 'domcontentloaded' });
        await settle(page, 2500);
        await shoot(page, `/${m}`, join(OUT, vpName, theme, `marketing-${name || 'home'}.png`));
        await ctx.close();
      }

      // App views (need session)
      for (const view of VIEWS) {
        if (ONLY && !ONLY.includes(view)) continue;
        if (!authed) authed = await ensureAuthedPage(browser, theme, viewport);
        const { ctx, page } = authed;
        await page.goto(`${BASE}/${view}`, { waitUntil: 'domcontentloaded' });
        await settle(page, 4500);
        if (process.env.UI_MEASURE && view === 'dashboard') {
          const m = await page.evaluate(() => ({
            innerWidth: window.innerWidth,
            mainW: Math.round(document.querySelector('main')?.getBoundingClientRect().width ?? -1),
            board: [...document.querySelectorAll('main div')]
              .filter((d) => { const s = getComputedStyle(d); return s.display === 'flex' && s.flexWrap === 'wrap' && d.children.length > 2; })
              .slice(0, 2)
              .map((d) => ({ w: Math.round(d.getBoundingClientRect().width), kids: [...d.children].slice(0, 4).map((c) => { const r = c.getBoundingClientRect(); return { w: Math.round(r.width), style: (c.getAttribute('style') || '').slice(0, 80) }; }) })),
          }));
          console.log('  [measure]', JSON.stringify(m));
        }
        await shoot(page, `/${view}`, join(OUT, vpName, theme, `view-${view}.png`));
      }
      if (authed) { await authed.ctx.close(); authed = null; }
    }
  }
  console.log('\nDone.');
} finally {
  await browser.close();
}
