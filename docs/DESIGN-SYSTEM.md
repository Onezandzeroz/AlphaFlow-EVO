# AlphaFlow Design System 2.0 — "Nordisk Ledger"

**Status:** Active spec for the `ui-modernization` branch · **Created:** 2026-12-09 · **Source of truth:** this file + `src/app/globals.css` token layer
**Derived from:** UI-MODERNIZATION-PLAN.md §4, frontend-design discipline, ui-ux-pro-max fintech guidance. Baseline evidence: `docs/ui-baseline/`.

---

## 1. North star

**A calm, precise, trust-signaling ledger — numbers first, decoration silent.**

AlphaFlow's users are Danish single-owner businesses, micro-ApS'er and small bookkeeping offices. Their daily job: post vouchers, stay VAT-compliant, invoice, and know their financial position at a glance. The design should feel like well-kept Danish bookkeeping: understated, exact, functional. Not a playground, not a marketing site.

**Where boldness is spent:** the numeric typography and the status/color system. Everything else stays quiet.

## 2. Principles (application rules, not slogans)

| # | Principle | Concrete rule |
|---|---|---|
| P1 | Numbers are the interface | Every amount uses `.amount` (tabular numerals). Numeric table columns right-aligned, same decimals (2) as data, thousands separator `.` per da-DK. |
| P2 | Calm surfaces, sharp data | Cards: 1px border, no hover shadow, no hover-lift unless the card is a button. Kill: shine sweeps, breathing glows, orbs, glassmorphism in the app shell (marketing may keep tasteful gradient hero). |
| P3 | Density with air | 4px spacing grid. Tables: comfortable = `py-3`, compact = `py-1.5` (toggle). Page gutters 24px desktop / 16px mobile. |
| P4 | Status you can scan | One `<StatusPill>` system everywhere. Dot + label, semantic colors from §3.3. Never freeform `bg-*/10 text-*/10` ad-hoc badges. |
| P5 | Motion with restraint | Non-user-triggered motion: max one orchestrated moment per view (or none). Entrances ≤200ms ease-out, exits ≤150ms. Nothing infinite except skeleton/spinner. `prefers-reduced-motion`: all non-essential animation off. |
| P6 | Dark is the primary theme | Every component designed against dark first (data-heavy app), then light. Both must pass 4.5:1 for text. |
| P7 | One vocabulary | Same words for the same thing across all 24 views ("Bogført", "Udestående", "Forfalden"). Button labels are verbs; the toast confirms with the same verb. |

## 3. Tokens

Token names extend the existing Tailwind-4 `@theme inline` variables in `globals.css`. Legacy hardcoded hex values migrate to these tokens during screen passes (never en masse).

### 3.1 Color

| Token | Light | Dark | Use |
|---|---|---|---|
| `--background` | `#f7f9f8` | `#0e1211` | App canvas |
| `--card` | `#ffffff` | `#161b1a` | Cards, tables, panels |
| `--surface-raised` *(new)* | `#ffffff` | `#1c2221` | Popover, dropdown, dialog, command palette |
| `--surface-sunken` *(new)* | `#eef2f0` | `#121615` | Table headers, sidebar well, inset panels |
| `--foreground` | `#16201d` | `#dee5e3` | Primary text |
| `--muted-foreground` | `#5f6b68` | `#8b9694` | Secondary text, labels |
| `--border` | `#e3e9e7` | `#262e2c` | Hairlines, card borders |
| `--primary` | `#0d9488` | `#2dd4bf` | Brand actions, active states |
| `--primary-foreground` | `#ffffff` | `#0e1211` | Text on primary |
| `--success` *(new)* | `#15803d` | `#4ade80` | Paid, posted, positive delta |
| `--warning` *(new)* | `#b45309` | `#fbbf24` | Pending, due soon, paused |
| `--destructive` | `#dc2626` | `#f87171` | Overdue, destructive actions, negative delta |
| `--info` *(new)* | `#0e7490` | `#67e8f9` | Neutral informational status |

**Chart ramp** (ordered, colorblind-safe alternation of hue + luminance; assign series by position):

| Token | Light | Dark |
|---|---|---|
| `--chart-1` | `#0d9488` teal | `#2dd4bf` |
| `--chart-2` | `#6366f1` indigo | `#818cf8` |
| `--chart-3` | `#d97706` amber | `#f59e0b` |
| `--chart-4` | `#475569` slate | `#94a3b8` |
| `--chart-5` | `#be185d` rose | `#f472b6` |

Delta/semantics in charts: positive = `--success`, negative = `--destructive` (never teal/red ambiguity).

### 3.2 Typography

Family stays **Geist Sans** (deliberate choice: precision grotesque, excellent numerals) + **Geist Mono** for identifiers. No new fonts.

| Role | Size/line | Weight | Notes |
|---|---|---|---|
| Page title | 24/30 | 600 | One per view, in `<PageHeader>` |
| Section title | 18/24 | 600 | Card titles |
| Sub-section | 16/22 | 500 | |
| Body / table cell | 14/20 | 400 | Default |
| Table header | 12/16 | 500, `--muted-foreground` | Sentence case, never ALL-CAPS |
| Small / meta | 12/16 | 400 | |
| Micro (badges) | 11/14 | 500 | Pills only |
| Display (marketing hero) | 30–48 | 600 | Tracking `-0.02em` |

Numeric classes:

```css
.amount { font-variant-numeric: tabular-nums; letter-spacing: 0.01em; }  /* all money */
.code   { font-family: var(--font-geist-mono); font-size: 0.92em; }      /* voucher/account/CVR numbers */
```

Formatting: `da-DK` locale everywhere — `1.234,56 kr.`, dates `5. dec. 2026`. Negative amounts: minus sign + `--destructive` in tables/summaries (parens style is not Danish convention).

### 3.3 Status semantics (single source)

| Status | Token | Dot | Danish label |
|---|---|---|---|
| Draft | `--muted-foreground` | gray | Kladder |
| Pending/sent | `--warning` | amber | Sendt / Afventer |
| Paid/posted | `--success` | green | Betalt / Bogført |
| Overdue | `--destructive` | red | Forfalden |
| Active | `--success` | green | Aktiv |
| Paused | `--warning` | amber | Pauset |
| Info | `--info` | cyan | — |

### 3.4 Radius, elevation, focus

- Radius: cards 12 (`--radius-lg`), buttons/inputs 8 (`--radius-md`), inner chips 6, pills 999. No mixed radii inside one card.
- Elevation: borders first. Shadows **only** on floating layers (popover/dialog/tooltip/palette): `0 8px 24px -8px rgb(0 0 0 / .25)` (dark: stronger). Tables/cards get **no** shadow, hover = background tint `--surface-sunken`.
- Focus: 2px `--primary` ring with 2px offset on all interactive elements, visible in both themes (Vercel-guidelines requirement).

### 3.5 Motion

| Kind | Duration | Easing | Rule |
|---|---|---|---|
| Enter (view/card) | 200ms | `cubic-bezier(0.16, 1, 0.3, 1)` | Once per view load, single block — not per-card stagger |
| Enter (micro: pill, row) | 120ms | ease-out | |
| Exit | 150ms | ease-in | |
| Feedback (press) | scale 0.98, 80ms | linear | Buttons/touch targets only |
| Skeleton | shimmer 1.5s loop | — | The only allowed infinite animation |

Deleted from the legacy system: `navActivePulse`, `navGlowBreathe`, `shineSweep`, `notificationBadgePulse` (replace with static styles), `gradientShift` border animation, orb backgrounds in app shell. All replaced by static equivalents.

## 4. Component conventions (Phase 2 layer)

New shared components in `src/components/shared/`, built on existing `ui/` primitives + Tremor Raw pastes in `ui/tremor/`:

| Component | API sketch | Replaces |
|---|---|---|
| `<Amount value currency>` | formats da-DK, `tabular-nums`, negative=destructive, `size?: sm|md|lg`, `compact?` | per-screen amount spans |
| `<StatusPill status>` | typed union incl. invoice/journal/period statuses | `badge-*` + ad-hoc badges |
| `<StatCard label value delta icon?>` | quiet card, optional sparkline slot, delta uses success/destructive | per-screen stat cards |
| `<PageHeader title description actions>` | one H1 per view + actions slot + optional breadcrumb | hand-rolled headers |
| `<DataTable>` | convention layer: `numericColumns`, `compact`, `stickyHeader`, `emptyState` | raw `ui/table` setups |
| `<EmptyState icon title action?>` | one invitation-to-act pattern | ad-hoc empties |
| `<ChartCard title description legend?>` | consistent chart container + skeleton + da-DK tooltip | per-screen chart boxes |

Tremor Raw adoption: KPI trackers, sparklines, progress bars, bar lists — pasted, re-themed to §3 tokens, quarantined in `src/components/ui/tremor/` until audited.

## 5. Charts convention

- Engine: Recharts (kept). All charts wrapped in `<ChartCard>`.
- Grid: horizontal hairlines only, `--border`, dashed off. No vertical gridlines.
- Axis: `--muted-foreground`, 12px, da-DK number/date formatting; drop axis when the data is labeled directly.
- Tooltip: `--surface-raised`, border hairline, amounts via `<Amount>` formatting; never raw floats.
- Series colors: §3.1 ramp in order; single-series charts use `--chart-1`.
- Area charts: subtle gradient fill (chart color at 16% → 0%); line width 2; no dots unless sparse data.
- Bar lists (Tremor): value labels tabular, percent-of-total bars for account breakdowns.

## 6. Anti-generic checklist (run before marking any screen Done)

Per frontend-design calibration — the app currently exhibits several. On each screen pass, remove:
- [ ] Identical rounded cards with identical soft shadows for unrelated content (differentiate: KPI vs table vs form)
- [ ] Hover lift/shadow on non-interactive cards
- [ ] Infinite pulses/glows/shine sweeps (see §3.5 deletions)
- [ ] ALL-CAPS table headers / eyebrow labels (sentence case instead)
- [ ] `→` appended to buttons/links unless it navigates
- [ ] Ad-hoc `bg-emerald-500/10`-style badges not from the status system
- [ ] Numbers in proportional numerals / left-aligned amount columns
- [ ] Inconsistent empty states (use `<EmptyState>`)

## 7. Migration rules

1. `globals.css` split order: `tokens.css` (§3), `base.css`, `components.css`, `utilities.css`, `legacy.css` — pure file move first, screenshot-diff before edits.
2. One screen at a time replaces legacy classes with tokens/components; `legacy.css` shrinks per commit.
3. `.light-forced` marketing rescue rules stay isolated in `legacy.css` until marketing pass (5.19); never delete during app-screen phases.
4. i18n: any copy change goes through `src/lib` translation files (da/en), keys unchanged.
5. Never touch: `src/app/api/**`, `prisma/**`, business logic in `src/lib/**` (plan guardrail G1).
