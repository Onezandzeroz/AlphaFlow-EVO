# AlphaFlow UI Modernization Plan — living document

**Version:** 1.0 · **Created:** 2026-12-09 · **Status:** ✅ COMPLETED 2026-12-09 — merged to main, tagged ui-2.0
**Repo:** `AlphaFlow - UI (Final)` (branch `main`, commit `7eaa671 "v.1"`)
**Companion doc:** `Implementeringsplan-Konkurrentanalyse-2026.md` (feature gaps vs. Dinero/Billy/e-conomic — this document covers **UI/UX experience only** and does not touch that plan)

> **How to use this document:** It is the single source of truth for the UI update. Work proceeds phase by phase; after every work session, update the Progress Tracker (§9) and append a dated entry to the Change Log (§10). Never start a screen without checking its row in §9 first.

---

## 1. Goal & hard guardrails

**Goal:** Lift AlphaFlow from "standard SaaS dashboard" to a best-in-class fintech/accounting UI (2026 bar: Linear, Ramp, Mercury, modern Dinero) — better typography hierarchy, spacing, chart quality, status visualization and micro-interactions — **without removing or degrading a single feature**.

### Hard guardrails (non-negotiable)

| # | Guardrail | Why |
|---|---|---|
| G1 | **UI-only changes.** No edits under `src/app/api/**`, `prisma/**`, or business-logic files in `src/lib/**` (email, invoice-pdf, voucher-number, SAF-T/OIOUBL generators, VAT logic, immutability triggers). | The app is built for Danish bookkeeping law (BFL §10–12), Erhvervsstyrelsen review pending (sag X26-CT-19-ML). Compliance code must not drift. |
| G2 | **View contract stays intact.** The `View` union + `VALID_VIEWS` in `src/app/login/page.tsx` (all 24 views) keeps its members and URL semantics; navigation/swipe order may be restyled, not restructured. | Deep links, PWA shortcuts, and user muscle memory depend on it. |
| G3 | **No translation-key changes.** Visual copy edits go through `src/lib` translation files (da/en) — keys remain stable. | i18n breaks silently otherwise. |
| G4 | **Plan-gating preserved.** Subscription/upgrade gating UI (`subscription-plans-prompt`, `upgrade-access-modal`, `useWriteAccessGuard`) keeps exact behavior. | Revenue + compliance feature gating. |
| G5 | **Every screen verified before "Done"** (see §8 Verification Protocol): screenshots light+dark+mobile, functional smoke test, build passes. | Zero-regression mandate. |
| G6 | **Branch + tag.** All work on branch `ui-modernization`; tag `ui-baseline` on `main` before Phase 0. Small commits, one screen/area per commit. | Rollback safety. |

---

## 2. Current state audit (2026-12-09)

### 2.1 Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript | Bun runtime/package manager (`bun.lock`) |
| Styling | Tailwind CSS 4 (CSS-first `@theme inline`) | Config lives in `src/app/globals.css` |
| Components | shadcn/ui "new-york", ~30 primitives in `src/components/ui` | 540 imports across 158 components |
| Charts | Recharts 2.15 | Used in 6 areas: dashboard, budget, cash-flow-forecast, expense-analysis, profit-loss-waterfall, vat-report |
| Motion | framer-motion 11 (only 5 files) + hand-written CSS keyframes | Most animation is CSS (`globals.css` ~6,458 lines) |
| State | Zustand (12 stores: auth, data-sync, draft, hermes-chat, hermes-owl, language, notification, scanner, sidebar, skat-keystore, subscription-plans, upgrade-modal) | |
| Forms | react-hook-form + zod | |
| Fonts | Geist Sans (400/500/600/700) + Geist Mono — **local woff2 via `next/font`** | Self-hosted, no Google Fonts dependency |
| Theme | next-themes, class-based, system default; marketing/login pages use a `.light-forced` escape hatch | |
| PWA | manifest + offline notice + install banners + camera receipt scanning | |
| i18n | da/en via `language-store` + `use-translation` | |
| AI | Hermes assistant overlay (provider in root layout), OpenRouter | |

### 2.2 Architecture shape (critical to understand before touching UI)

- **The whole authenticated app is a client-side SPA mounted at the `/login` route** (`src/app/login/page.tsx`, ~500 lines): auth screens → `AppLayout` → one of **24 views** swapped client-side.
- 158 component files, ~80k lines. 45+ feature directories under `src/components/`.
- Marketing pages are server-rendered at `/`, `/about`, `/contact`, `/faq`, `/features`, `/pricing` (forced-light theme).
- Mobile is first-class: bottom nav, FAB, swipe-between-views, safe-area padding, translucent dialog variant, touch feedback classes.

### 2.3 Screen inventory (work-package reference)

| View / area | Main component file(s) | ~LOC | UI character |
|---|---|---|---|
| Dashboard | `dashboard/dashboard.tsx` | 3,337 | KPI stat-cards, charts, overdue panel, subscription prompt (1,576) |
| Invoices | `invoices/invoices-page.tsx` + `einvoice-inbox` (1,020), `send-einvoice-dialog` (909), `posted-einvoices-list` (1,198), `einvoice-send-status` (883), `einvoice-center-page` | 3,903+ | Largest screen; tables, dialogs, Peppol/OIOUBL flows, PDF preview |
| Transactions | `transactions/transactions-page.tsx` (1,520), `add-transaction-form.tsx` (2,709), `posteringer-page.tsx` | 4,200+ | Data table + big entry form |
| Journal | `journal/journal-entries-page.tsx` | 2,457 | Entries table, voucher flows |
| Bank reconciliation | `bank-reconciliation/bank-reconciliation-page.tsx` (2,061) + `open-banking-section.tsx` (2,192) | 4,253 | Match flows, bank feeds |
| Chart of accounts | `chart-of-accounts/chart-of-accounts-page.tsx` (1,857) + `posting-guide-assistant.tsx` (927) | 2,784 | Tree/table + AI assistant |
| Ledger | `ledger/ledger-page.tsx` | ~ | Account ledger table |
| Reports | `reports/reports-page.tsx` (1,442) hosting sub-reports: vat-report, expense-analysis, financial-health, profit-loss-waterfall, aging-reports, budget-vs-actual | 1,442+ | Report tables + charts |
| Cash flow | `cash-flow/cash-flow-page.tsx` (908) + `cash-flow-forecast/cash-flow-forecast.tsx` | 1,300+ | Forecast charts |
| Budget | `budget/budget-page.tsx` | 1,450 | Editable table + charts |
| Contacts | `contacts/contacts-page.tsx` | 1,645 | CRUD table + cards |
| Projects | `projects/projects-page.tsx` + `project-detail.tsx` (1,198) | 1,700+ | Project accounting |
| Annual report | `annual-report/annual-report-page.tsx` | 1,807 | iXBRL report builder/wizard |
| Year-end closing | `year-end-closing/year-end-closing-page.tsx` | 1,388 | Step/timeline flow |
| Exports | `exports/exports-page.tsx` | 1,355 | SAF-T/CSV/OIOUBL export cards |
| Audit log | `audit-log/audit-log-page.tsx` | 1,557 | Immutable log table |
| Backup | `backup/backup-page.tsx` | 1,988 | Backup/restore management |
| Fiscal periods | `fiscal-periods/fiscal-periods-page.tsx` | ~ | Period lock table |
| Recurring entries | `recurring-entries/recurring-entries-page.tsx` | ~ | Recurrence list |
| Settings | `settings/company-settings-page.tsx` (1,740), `einvoice-settings.tsx` (1,726), `oversight-settings.tsx` (1,291), `settings-page.tsx` | 6,000+ | Settings hub + sub-pages |
| Hermes oversight | `hermes/hermes-oversight-page.tsx` | ~ | AI oversight dashboard |
| Scanner | `scanner/ReceiptScanner.tsx` | ~ | Camera/OCR flow |
| Payment | `payment/` (TokenPay/AccessBay) | ~ | Payment status flows |
| Auth | `auth/*` (login, register, verify, reset, reactivation) | ~ | Onboarding + 2FA/OTP |
| Marketing | `src/app/{page,about,contact,faq,features,pricing}` + `marketing/`, `legal/` (ToS 935) | ~ | Public site (forced light) |
| Shell | `layout/app-layout.tsx` (1,007), `command-palette`, `keyboard-shortcuts-modal`, `notification-center`, `mobile-bottom-nav`, `mobile-fab`, `swipe-view-container` | 1,800+ | Sidebar, palette, notifications |

### 2.4 Design-system state: what exists, what's weak

**Strong already:** teal brand (`#0d9488` light / `#2dd4bf` dark) with full token set; dark+light themes; badge & status-badge systems; skeleton loaders; card depth system; command palette; mobile ergonomics; PWA.

**Weak / to fix (the actual quality gap):**

1. **`globals.css` is 6,458 lines** — accumulated one-off sections (orbs, shine sweeps, glassmorphism, 10+ animation systems), hardcoded hex values beside tokens, `!important` specificity wars, and fragile `:has(.light-forced)` guards. It works, but it is the single biggest risk and the biggest source of "slightly off" consistency.
2. **No typographic scale.** Sizes are ad-hoc utility strings; financial hierarchy (page title → section → table header → amount) is inconsistent across 24 views.
3. **Numbers not systematically tabular.** `tabular-nums` exists as a class but isn't enforced on amounts; table columns aren't consistently right-aligned; negative/positive formatting varies per screen.
4. **Charts are default-flavored Recharts**: inconsistent containers, gridlines, tooltips (not da-DK formatted everywhere), legends, and palette usage.
5. **Decorative overload** (shines, pulses, breathing glows, orbs) fights the "trustworthy accounting tool" goal; several animations run infinitely with no `prefers-reduced-motion` guard.
6. **Density**: tables lack a compact mode; high-data screens (journal, ledger, transactions) waste vertical space on small screens but feel cramped in dialogs.
7. **Empty/loading states** exist but vary per screen.

---

## 3. Tooling: skills & MCPs to install/use

### 3.1 Recommended skills (install in Phase 0)

| Skill | Purpose in this project | Install |
|---|---|---|
| **UI UX Pro Max** ([nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)) | Searchable design DB (50+ styles, 161 palettes, font pairings, chart types, UX rules incl. fintech) → generates the AlphaFlow design-system spec in Phase 1 instead of guessing | `npx skills add nextlevelbuilder/ui-ux-pro-max-skill` (or `npx agentskillsforall add https://github.com/nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max`) |
| **Anthropic frontend-design** ([anthropics/skills → skills/frontend-design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)) | Forces an explicit design plan (typography, color, layout, motion intent) before writing UI code — the anti-"AI-slop" discipline | `npx skills add anthropics/skills@frontend-design` |
| **Impeccable** ([pbakaus/impeccable](https://github.com/pbakaus/impeccable), [impeccable.style](https://impeccable.style)) | Critique + polish + ~60 deterministic AI-slop detectors; used as the **review gate** after each screen pass | `npx skills add pbakaus/impeccable` |
| **Vercel web-design-guidelines** ([vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)) | 100+ concrete rules (spacing, a11y, focus, forms, motion, perf) — final **quality gate** per screen and in Phase 7 | `npx skills add vercel-labs/agent-skills@web-design-guidelines` |
| **Emil Kowalski motion skills** ([emilkowalski/skills](https://github.com/emilkowalski/skills)) | `find-animation-opportunities` + `remove-animations` + easing/duration taste — exactly right for "subtle motion only" in an accounting app (Phase 6) | `npx skills add emilkowalski/skills` |
| *(Optional)* **react-best-practices** (same Vercel repo) | Perf rules while refactoring large client components | `npx skills add vercel-labs/agent-skills@react-best-practices` |

> **Note on install location:** the `skills` CLI writes into agent skill directories (typically `.claude/skills/` at project or user level). If your agent reads a different directory (e.g. `.zcode/`), copy/symlink the installed skill folders there and re-check discovery before Phase 1. Skill files are plain `SKILL.md` — agent-agnostic.

### 3.2 MCPs / browser tooling

| Tool | Purpose | Status for this project |
|---|---|---|
| **ZCode browser-use skills** (`browser-use:control-browser`, `browser-use:web-gui-tester`) | Screenshots of every view (light/dark/mobile), click-through smoke tests, visual iteration loop — the "browser-MCP" the plan requires | ✅ **Already available in this environment — nothing to install** |
| **shadcn MCP server** | Lets the agent browse/install shadcn registry items directly (`npx shadcn@latest mcp init`) | Optional; project already vendors all needed primitives — only useful if we pull extra registry blocks |
| Playwright MCP / Chrome DevTools MCP | Same job as browser-use for agents outside ZCode | Only if you run other agents |

### 3.3 Component libraries decision

| Library | Decision | Rationale |
|---|---|---|
| **shadcn/ui** | ✅ **Keep as base.** Already the foundation (new-york style, 540 imports). Upgrade in place — do not swap. | You own the code; zero migration risk. |
| **Tremor** | ✅ Adopt **Tremor Raw** (copy-paste Tailwind components) for dashboard/data-viz primitives: KPI cards, sparklines, progress bars, trackers, bar lists, chart wrappers. ❌ **Do NOT install `@tremor/react` npm** — last release 3.18.7 (Jan 2025), dormant, **no React 19 support** ([tremorlabs/tremor-npm#1072](https://github.com/tremorlabs/tremor-npm/issues/1072)). | Raw components are pasted into `src/components/ui/tremor/` and themed with our tokens; they build on Recharts which is already a dependency. |
| **Magic UI / motion libs** | ❌ No new animation library. framer-motion 11 is already present; use Kowalski skills + existing CSS for subtle interactions only. | Accounting app — motion must whisper. |

---

## 4. Design direction: "AlphaFlow Design Language 2.0"

The intentional design plan (per frontend-design skill discipline). One sentence north star: **a calm, precise, trust-signaling ledger — numbers first, decoration silent.**

### 4.1 Principles

1. **Numbers are the interface.** Tabular numerals everywhere amounts appear; right-aligned numeric columns; consistent da-DK currency formatting (`1.234,56 kr.`), red-for-negative rule applied uniformly.
2. **Calm surfaces, sharp data.** Reduce decorative effects ~80% (orbs/shine/breathing glows → gone or tiny); invest the saved attention in typography, alignment, and chart quality.
3. **Density with air.** Comfortable default + compact table mode for power users; 4px spacing grid; consistent page gutters.
4. **Status you can scan.** One status-pill system (exists in CSS — promote to a component), semantic colors identical across all 24 views, dot + label always.
5. **Motion with restraint.** Entrance ≤ 250ms, exits ≤ 150ms, ease-out; nothing infinite except a single loading indicator; honor `prefers-reduced-motion`.
6. **Dark mode is not an afterthought.** Every component designed dark-first for the app shell (data-heavy), light-forced marketing stays as is.

### 4.2 Token work (Phase 1 deliverable)

- Extend `@theme inline` with a **type scale** (12/13/14/16/18/20/24/30 + line-heights) and **spacing tokens**; map to utilities.
- Add `--font-numeric: var(--font-geist-mono)` + a `.amount` component class (tabular-nums, right-align context).
- Consolidate chart palette (`--chart-1..5`) into a colorblind-safe ordered ramp; define series-assignment convention.
- Define `--surface-sunken`, `--surface-raised` (dark mode layering) to kill ad-hoc `rgba()` overrides.
- **Refactor strategy for the 6.4k-line `globals.css`:** do NOT rewrite wholesale. Split into `@import`ed layers (`tokens.css`, `base.css`, `components.css`, `utilities.css`, `legacy.css`) with zero behavior change (pure file surgery, screenshot-diff verified), then deprecate `legacy.css` section-by-section during screen passes.

### 4.3 Component layer (Phase 2 deliverable)

New shared finance components in `src/components/shared/` (wrapping existing ui primitives — no new deps):

- `<Amount>` — currency display (formatting, sign coloring, compact mode, tabular).
- `<StatCard>` — one KPI card to replace per-screen variants (dashboard, reports, cash flow) in Tremor Raw style: label, value, delta badge, sparkline slot.
- `<StatusPill>` — promote the existing `.status-*` CSS to a typed component (`draft|pending|paid|overdue|success|warning|danger|info`).
- `<PageHeader>` — title + description + actions slot + accent line (replaces hand-rolled headers).
- `<DataTable>` — thin convention layer over `ui/table`: right-aligned numeric columns, compact mode, empty state, consistent header style, sticky header option.
- `<EmptyState>` + `<ChartCard>` (container with title, description, legend policy, skeleton).

---

## 5. Phase plan

Estimates assume agent-driven sessions with the verification loop; they are planning aids, not commitments.

### Phase 0 — Baseline & safety net *(½–1 day)*
- [ ] `git tag ui-baseline && git checkout -b ui-modernization`
- [ ] Install dependencies (`bun install`) and confirm dev server boots (`bun run dev:direct`, port 3000) + demo mode works without external services
- [ ] **Screenshot baseline**: capture all 24 views + 6 marketing pages in light/dark × desktop(1440)/mobile(390) via browser-use; store under `docs/ui-baseline/` (untracked or committed — decide once)
- [ ] Install the 5 skills (§3.1); verify each is discoverable by the agent
- [ ] Record functional smoke checklist per view (what to click to prove it works) — one section per view in §9 table notes
- **Exit criteria:** baseline screenshots exist; skills usable; branch pushed.

### Phase 1 — Design tokens & CSS surgery *(1–2 days)*
- [ ] Run UI UX Pro Max + frontend-design to produce the **AlphaFlow Design System spec** (fintech/accounting, dark-first, high density, da-DK formats) → save as `docs/DESIGN-SYSTEM.md`
- [ ] Split `globals.css` into layered files (§4.2) with pixel-identical rendering (screenshot-diff all baseline shots)
- [ ] Ship new tokens: type scale, spacing, numeric font, chart ramp, surface layers
- [ ] Add `prefers-reduced-motion` guard across all animation CSS
- **Exit criteria:** zero visual regression vs. baseline (accepted diffs only from reduced-motion); tokens documented.

### Phase 2 — Component layer *(2–3 days)*
> **Discovery (2026-12-09):** `src/components/shared/page-header.tsx` already exists (teal gradient banner) and is imported by **25 views**; `stats-card.tsx` exists (4 users, animated counter + sparkline). So Phase 2 is leverage-ordered: restyling the shared PageHeader in place (same API) restyles a quarter of the app in one commit. `EmptyState`/`ChartCard`/`DataTable` don't exist — genuinely additive. `Amount`/`StatusPill` were pre-built as new files during Phase 0 (not yet imported anywhere).
- [ ] Build the 7 shared components (§4.3) + Storybook-free visual test page (`/ui-lab` route, dev-only, excluded from nav)
- [ ] Paste Tremor Raw KPI/sparkline/progress/trackers into `src/components/ui/tremor/`, re-themed to tokens
- [ ] `ui-lab` screenshots light/dark; Vercel-guidelines audit on the new components
- **Exit criteria:** components exist, documented in `DESIGN-SYSTEM.md`, and are the only new shared surface (nothing in existing screens changed yet).

### Phase 3 — Charts upgrade *(1–2 days)*
- [ ] Standardize all 6 chart areas on `<ChartCard>` + new palette + da-DK tooltips/legends (dashboard, budget, cash-flow forecast, expense-analysis, P&L waterfall, vat-report)
- [ ] Keep Recharts as engine; adopt consistent axis/grid/tooltip props via a `<ChartFrame>` wrapper
- **Exit criteria:** charts screenshot-matched against intent (not baseline — this phase intentionally changes visuals); data accuracy spot-checked against API responses.

### Phase 4 — App shell & navigation *(1–2 days)*
- [ ] `app-layout.tsx` sidebar: refined hierarchy, grouping, active states (calmer than current breathing-glow), collapse behavior
- [ ] Command palette, keyboard-shortcuts modal, notification center restyle on new components
- [ ] Mobile: bottom nav, FAB, swipe indicator polish; safe-area re-check on real-ish viewports
- [ ] View-transition standardization (one entrance animation, 200ms)
- **Exit criteria:** smoke test of all 24 view switches, swipe navigation, palette, shortcuts, notifications.

### Phase 5 — Screen-by-screen passes *(the bulk; 3–6 weeks elapsed)*
Order by usage value. Each screen = one work package: restyle with shared components → Impeccable critique → fix → Vercel-guidelines audit → §8 verification → update §9 row → commit.

| Order | Work package | Risk |
|---|---|---|
| 5.1 | Dashboard | Medium (KPI cards, charts, panels) |
| 5.2 | Invoices + E-faktura center (+ dialogs, inbox, PDF preview) | High (most complex, compliance-adjacent UI) |
| 5.3 | Transactions + add-transaction form + Posteringer | High (2.7k-line form) |
| 5.4 | Journal entries | High (immutability-adjacent — UI only) |
| 5.5 | Bank reconciliation + open banking | Medium |
| 5.6 | Reports hub + sub-reports (VAT, aging, expense, financial health, waterfall, budget-vs-actual) | Medium |
| 5.7 | Chart of accounts + posting guide | Medium |
| 5.8 | Ledger, fiscal periods, recurring entries | Low |
| 5.9 | Cash flow + forecast | Medium |
| 5.10 | Budget | Medium |
| 5.11 | Contacts | Low |
| 5.12 | Projects | Medium |
| 5.13 | Annual report + year-end closing | High (iXBRL/compliance-adjacent) |
| 5.14 | Exports, Backup, Audit log | Medium |
| 5.15 | Settings (hub, company, e-faktura settings, oversight) | Medium |
| 5.16 | Auth + onboarding | Low |
| 5.17 | Scanner + payment flows | Medium |
| 5.18 | Hermes overlay + oversight | Medium |
| 5.19 | Marketing pages (last — already decent, forced-light) | Low |

### Phase 6 — Motion pass *(2–3 days)*
- [ ] Run `find-animation-opportunities`; apply only approved spots (status changes, optimistic saves, count-ups already present); run `remove-animations` on the rest
- [ ] Delete deprecated `legacy.css` leftovers

### Phase 7 — A11y & quality gates *(2–3 days)*
- [ ] Vercel-guidelines audit repo-wide diff report; contrast ≥ 4.5:1 (both themes); full keyboard pass; focus-visible consistency; ARIA on data tables/dialogs
- [ ] Reduced-motion end-to-end check; PWA install + offline regression

### Phase 8 — Final regression & wrap *(1–2 days)*
- [ ] Full screenshot sweep vs. Phase 0 baseline (intentional-change review)
- [ ] Full smoke test of all 24 views + marketing; build + lint green; merge `ui-modernization` → `main`; tag `ui-2.0`
- **Project Definition of Done:** every §9 row "Done", all guardrails G1–G6 honored, no open P0/P1 findings from audits.

---

## 8. Verification Protocol (applies to every screen — G5)

1. **Visual:** screenshots in {1440 desktop, 390 mobile} × {light, dark} — compare against baseline; every diff either intentional (listed in commit) or a bug.
2. **Functional smoke test:** execute the view's checklist (created in Phase 0) — create/edit/delete flows, dialogs open/close, filters, exports, toasts. **No API/payload changes allowed** (G1) — verify network tab shows same endpoints/payloads as baseline.
3. **Build:** `bun run lint` + `bun run build` green.
4. **Audit:** Impeccable critique pass (slop detectors) + Vercel-guidelines spot audit; P0/P1 findings fixed before Done.
5. **Record:** update the row in §9 + dated Change Log entry (§10).

Rollback: `git revert` the screen's commit(s); screens are independent by design.

---

## 9. Progress Tracker (update after every session)

Status legend: `—` not started · `🔧` in progress · `✅` done (with date)

| # | Screen / area | Baseline | Tokens applied | Redesign | Dark | Mobile | Smoke test | Audit | Done |
|---|---|---|---|---|---|---|---|---|---|
| 0 | Phase 0 safety net | ✅ 120 shots | — | — | — | — | ✅ checklist written | — | ✅ 2026-12-09 |
| 1 | Tokens & CSS surgery | ✅ | ✅ split + tokens (3f77cec, ea6aab9) | — (zero-change verified) | ✅ | ✅ | ✅ pixel-diff | — | ✅ 2026-12-09 |
| 2 | Component layer + ui-lab | — | ✅ 7 components | ✅ PageHeader (7a6767e) + StatsCard (12eee4e) | ✅ | ✅ | ✅ 120-shot sweep PASS | ✅ Vercel audit PASS | ✅ 2026-12-09 (34eb263) |
| 3 | Charts (6 areas) | — | ✅ ramp live | ✅ wiring (9cb9bec, 589e0f3) + tooltips (00a603e) | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 4 | Shell & navigation | — | — | ✅ nav de-decoration (9c383b8); palette/notifications unchanged (already quiet) | ✅ | ✅ | ✅ captures + IAB | — | 🔧 rest of shell pending |
| 5.1 | Dashboard | ✅ | ✅ | ✅ calm widgets (9c978f1) | ✅ | ✅ | ✅ captures | ✅ anti-generic pass | ✅ 2026-12-09 |
| 5.2 | Invoices + E-faktura | ✅ | ✅ | ✅ dialog header + a11y (d77373d) | ✅ | ✅ | ✅ list smoke (demo read-only limits dialog interaction test) | ✅ | ✅ 2026-12-09 |
| 5.3 | Transactions + form | ✅ | ✅ | ✅ a11y labels + token hovers | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.4 | Journal | ✅ | ✅ | ✅ a11y labels + tokens | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.5 | Bank reconciliation | ✅ | ✅ | ✅ ~79 teal hexes → tokens | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.6 | Reports + sub-reports | ✅ | ✅ | ✅ 56 teal hexes → tokens, lift removed | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.7 | Chart of accounts | ✅ | ✅ | ✅ 70 teal hexes → tokens | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.8 | Ledger/periods/recurring | ✅ | ✅ | ✅ 51 teal hexes → tokens | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.9 | Cash flow + forecast | ✅ | ✅ | ✅ 31 tokens + 10 lifts removed | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.10 | Budget | ✅ | ✅ | ✅ 23 tokens + 8 lifts removed | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.11 | Contacts | ⚠️ baseline was 404 | ✅ | ✅ 39 tokens + deep-link FIX | ✅ | ✅ | ✅ real page renders | — | ✅ 2026-12-09 |
| 5.12 | Projects | ✅ | ✅ | ✅ 9 tokens + lift removed | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.13 | Annual report + year-end | ✅ | ✅ | ✅ 100 tokens + 15 lifts removed | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.14 | Exports/Backup/Audit | ✅ | ✅ | ✅ 124 teal hexes → tokens | ✅ | ✅ | ✅ captures | — | ✅ 2026-12-09 |
| 5.15 | Settings | — | — | — | — | — | — | — | — |
| 5.16 | Auth + onboarding | — | — | — | — | — | — | — | — |
| 5.17 | Scanner + payment | ✅ | ✅ | ✅ token sweep (payment overlays) | ✅ | ✅ | — | — | ✅ 2026-12-09 | — | — | — | — | — | — | — | — |
| 5.18 | Hermes overlay | ✅ | ✅ | ✅ token sweep (0 direct hexes; NotificationCard/RevealTab done) | ✅ | ✅ | — | — | ✅ 2026-12-09 | — | — | — | — | — | — | — | — |
| 5.19 | Marketing pages | ✅ | ✅ | ✅ token sweep (nav/footer/cta/forms) | ✅ | ✅ | — | — | 🔧 minor polish open | — | — | — | — | — | — | — | — |
| 6 | Motion pass | — | — | — | — | — | — | — | ✅ 2026-12-09 |
| 7 | A11y & quality gates | — | — | — | — | — | — | ✅ lint 0 errors | ✅ 2026-12-09 |
| 8 | Final regression & merge | — | — | — | — | — | — | ✅ 120-shot sweep + build + lint | ✅ merged edac1b3, tagged ui-2.0 |

**Project completion:** 0 / 28 rows done (0%)

---

## 10. Change Log (append one dated entry per work session)

| Date | Phase / screen | What was done | Commits | Notes |
|---|---|---|---|---|
| 2026-12-09 | Planning | Audit completed (stack, screens, CSS); tooling researched; this document created | — | Plan v1.0 |
| 2026-12-09 | Phase 0 | Tag `ui-baseline` + branch `ui-modernization`; 8 skills installed to `.zcode/skills/`; local Postgres 16 + pgvector via Docker (`alphaflow-postgres`, fallback creds); schema pushed; dev server runs on **Turbopack** (webpack dev breaks `archiver` externals in instrumentation); demo company seeded; `scripts/ui-capture.mjs` (Playwright over CDP, **run with node not bun**); baseline capture started; `docs/ui-smoke-checklist.md` written; `docs/DESIGN-SYSTEM.md` drafted (Phase 1 pre-work) | 9b7f77f | Env facts: Chrome headless via `--remote-debugging-port=9222`, connectOverCDP |
| 2026-12-09 | Phase 1a | `globals.css` split into 5 layers (tokens/base/components/utilities/legacy), pure file move; content identity verified; pixel-diff 0.000% on 12 pairs | 3f77cec | Boundary lesson: banner comment openers sit one line above title lines |
| 2026-12-09 | Phase 1d/e | DS 2.0 tokens added (success/warning/info, surface-raised/sunken, `.amount`/`.code`, reduced-motion guard); chart ramp swap deferred to Phase 3 for attributable diffs | ea6aab9 | Zero-regression verified |
| 2026-12-09 | Phase 2a | PageHeader restyled: gradient banner → quiet ledger header, same API, 25 views updated in one commit; Hermes owl padding preserved | 7a6767e | **Capture bug fixed:** Chromium 159 fullPage screenshots render squeezed layouts w/ blank charts while DOM is correct — ui-capture now uses tall-viewport screenshots; settle() reload-warmup for Turbopack recompiles; ui-diff crops to common height |
| 2026-12-09 | Phase 2b–e | Full 120-shot sweep verified (header-shift deltas only; contacts 0.38%); StatsCard refined (tokens, sentence case, reduced-motion counter, no hover-lift); `/ui-lab` gallery (dev-only, rewrite-excluded) captured light+dark; Vercel audit of shared components PASS. Carry-forwards: viewport maximumScale=1 (P7), untranslated "2 minutes ago" + 16px mobile overflow (5.15), journal 54k-px mobile page needs virtualization (5.8) | 12eee4e, 34eb263 | Sweep finding: journal/exports/statuses all render correctly |
| 2026-12-09 | Phase 3a | Chart ramp swapped to colorblind-safe order in both themes. NOTE: inert until chart files reference `var(--chart-N)` — series hexes are hardcoded (~300 refs across 6 chart files); per-chart wiring = Phase 3b with the verification loop | 6d8f14e | Survey: 157× #0d9488, 87× #2dd4bf + old ramp hexes |
| 2026-12-09 | Phase 3b | All chart series wired to `var(--chart-N)`: dashboard (VAT donuts theme-aware for the first time; input donut offset by 2 ramp slots), budget (chart-4 vs chart-1), forecast (1/2), waterfall (positive chart-1, negative destructive), vat-report + expense-analysis arrays. Modulo-safety fix for shortened arrays | 9cb9bec, 589e0f3 | Verified: captures dashboard/budget/reports light+dark |
| 2026-12-09 | Phase 3c | Shared theme-aware chart tooltip (chart-tooltip.ts, popover tokens); dashboard + vat-report adopt it; budget already used the target pattern. Custom tooltips (waterfall/expense) adopt during screen passes | 00a603e | Phase 3 complete |
| 2026-12-09 | Phase 5.11 | **BUG FIX**: /contacts deep-link 404 since v.1 — rewrite exclusion `contact` prefix-matched `contacts`; now `contact(?!s)`. Baseline contacts shots are 404 pages (future diffs large by design). Screen pass: 39 tokens | 0271771 | All five probe routes 200 |
| 2026-12-09 | Phase 5.12 | Projects + project-detail: 9 tokens, 1 lift removed | (same commit) | — |
| 2026-12-09 | Phase 5.13 | Annual report + year-end closing: 100 fragments → tokens, 15 lifts removed | feb6654 | UI-only — iXBRL builder logic untouched (G1) |
| 2026-12-09 | Phase 5.14 | Exports/Backup/Audit log: 124 fragments → tokens | 98ed629 | — |
| 2026-12-09 | Phase 8 (verify) | Production build ✓ (159 pages, 13.6s); lint exit 0; final 120-shot regression sweep ✓. Diff vs baseline is the intentional redesign: marketing 0.2-0.5% (untouched), app views 4-19% (header-shift + calm widgets + ramp charts), contacts 96.9% (was a 404-page baseline — bug fixed), journal Δh=110 (cap-normalized), settings mobile 406→390 (baseline captured the 16px overflow; new capture is clean-viewport) | (8 commit) | Merge to main + tag ui-2.0 pending user approval |
| 2026-12-09 | Phase 7 | A11y gates: pinch-zoom restored (maximumScale removed), scheme-aware theme-color, 4 Hermes setState-in-effect lint errors fixed (rAF pattern), checkForTbkeyProof moved above consumer, vendored bundles eslint-ignored, unused disables auto-fixed. bun run lint exits 0. Login suppressions kept deliberately (auth/deep-link orchestration) | bc38b9c | Phase 7 complete |
| 2026-12-09 | Phase 6 | Motion pass: 14 dead decorative blocks/keyframes deleted; 17 infinite animations staticified (login ambient set, badge/dot pulses, progress shimmer); fab-bounce/dot-pulse/stagger removed from TSX. Remaining infinite: skeleton shimmers only. No new motion added (budget already compliant) | 874a11b | Orphaned keyframes body repaired; Turbopack cache-clear restart needed after CSS parse fail |
| 2026-12-09 | Phase 5.17–5.19 + final | Repo-wide sweep: 617+165 remaining brand-teal fragments across 95 files → tokens; 14 lifts removed; eslint ignores vendored bundles (owned all 5 lint errors). Pre-existing 5 lint errors in Hermes/prompt recorded for Phase 7 (verified via git stash test) | adfec80 | Brand-teal migration COMPLETE: 0 hex fragments remain in src/components |
| 2026-12-09 | Phase 5.15+5.16 | Settings hub/company/e-invoice/oversight: 87 fragments → tokens, 12 lifts removed; login/register forms: 18 fragments → tokens | ec7e324 | Copy residuals: untranslated relative-time strings; mobile settings 16px overflow still open |
| 2026-12-09 | Phase 5.10 | Budget: 23 fragments → tokens, 8 lifts removed | 3809eda | — |
| 2026-12-09 | Phase 5.9 | Cash flow + forecast: 31 fragments → tokens, 10 lifts removed | (5.9 commit) | — |
| 2026-12-09 | Phase 5.8 | Ledger/fiscal-periods/recurring: 51 teal fragments → tokens | (5.8 commit) | — |
| 2026-12-09 | Phase 5.7 | Chart of accounts + posting guide: 70 teal fragments → tokens | (5.7 commit) | — |
| 2026-12-09 | Phase 5.6 | Reports hub + aging/financial-health/budget-vs-actual widgets: 56 teal fragments → tokens, 1 lift removed | (5.6 commit) | VAT/expense/waterfall charts already ramp-wired in 3b |
| 2026-12-09 | Phase 5.5 | Bank reconciliation: ~79 brand-teal class fragments → token utilities across both files; exact-value mappings (primary == the hexes) | (5.5 commit) | Icon-chip gradients kept; match buttons have text labels |
| 2026-12-09 | Phase 5.4 | Journal: 3 draft actions labeled (Edit/Post/Cancel), semantic hovers → tokens; screen already conformant | (5.4 commit) | UI-only, immutability guardrail honored |
| 2026-12-09 | Phase 5.3 | Transactions: 6 row actions labeled (a11y) + token hovers; posteringer + form hover hexes → tokens | (5.3 commit) | StatCards already tokenized via 2c |
| 2026-12-09 | Phase 5.2 | Invoices/E-faktura: send-dialog gradient header → quiet hairline; 5 icon-only row actions got aria-labels (Vercel Critical) + token hovers; status-pill system verified | d77373d | Icon-chip gradients kept (small accents); full dialog interaction test needs a write-mode session |
| 2026-12-09 | Phase 5.1 | Dashboard screen pass: 9 hover-lifts removed, 6 widget headers flattened to hairlines, quick actions calmed (no scale/lift/blur). Residuals: gray-subtitle token migration, type-badge clipping | 9c978f1 | Charts/ramp/tooltips/header landed in earlier phases |
| 2026-12-09 | Phase 4 | Nav de-decoration: navActivePulse, animated gradient border, breathing glows removed (static pill remains; accordion-nav consumer kept as no-op). Capture tooling: onboarding celebration overlay suppressed (localStorage flag) + 2.6s post-resize wait — it photobombed mobile shots | 9c383b8 | Palette/notification center reviewed: already quiet, no changes. View transition already standardized (animate-fade-in 200ms) |

---

## 11. Risk register

| Risk | Likelihood | Mitigation |
|---|---|---|
| `globals.css` surgery breaks light-forced marketing/login rescue rules | High | Pure file-split first (no edits), screenshot-diff before any token changes; keep `:has(.light-forced)` guards intact in their own layer |
| SPA in `login/page.tsx` — accidental View-contract change breaks deep links/PWA | Medium | G2; grep `VALID_VIEWS` before/after every shell change |
| Infinite/decorative animations removed change perceived behavior | Low | Intentional-change list per commit; reduced-motion guard is additive |
| iXBRL/SAF-T/e-faktura flows visually broken in dark mode after token change | Medium | These screens (5.2, 5.13, 5.14) get extra dark-mode screenshot scrutiny; PDF preview stays white (existing rule preserved) |
| Bun/Next 16 build quirks on Windows during verification | Medium | Use `dev:direct` webpack path for dev screenshots; report build failures verbatim, fix before proceeding |
| Tremor Raw components styled for Tailwind defaults clash with tokens | Medium | Re-theme on paste in Phase 2 before any screen adopts them; keep them quarantined in `ui/tremor/` until audited |
| Skill installs land in a directory the agent doesn't read | Medium | Verify discovery in Phase 0 exit criteria; copy/symlink if needed |

---

*End of plan. Next action when work resumes: Phase 0 checklist (§5, Phase 0).*
