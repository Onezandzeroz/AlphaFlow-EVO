# UI Functional Smoke Checklist — per view

Part of UI-MODERNIZATION-PLAN.md §8. Execute the checklist for a view AFTER restyling it. "No-change" means compared to the pre-change behavior in the baseline screenshots/demo session. Demo data (Nordisk Erhverv ApS) is write-protected — read-only checks there; write checks need the own company (UI Test ApS).

Legend: [R] read-only check · [W] write/interaction check

## Shell (always)
- [R] Sidebar: all groups expand/collapse; active view highlighted
- [R] Language toggle DA/EN swaps labels; keys unchanged
- [R] Theme toggle Lys/Mørk switches without visual breakage
- [R] Notification center opens; unread count correct
- [R] Command palette (⌘K) opens, searches a page, navigates
- [R] Keyboard shortcuts modal (? or shortcut) opens
- [R] Hermes assistant opens/closes without layout shift
- [W] View switching via sidebar AND via swipe (mobile) AND browser back/forward

## dashboard
- [R] KPI cards render amounts (da-DK format), trend deltas
- [R] Charts render with data; tooltips in Danish
- [R] Recent activity list loads; invoice overview counts match cards
- [R] Widgets respect "Tilpas" (customize) layout

## invoices (+ e-faktura center)
- [R] Invoice list/table loads with status pills (Kladde/Sendt/Betalt/Forfalden)
- [W] Open invoice detail; preview renders (white page in both themes)
- [W] Create draft invoice → save (own company only)
- [R] E-faktura center: inbox list, send status pills
- [R] Send dialog opens; validation shows on empty submit

## transactions / posteringer
- [R] Table paginates (25/50/100); sort by date/amount works
- [W] Filters (type, VAT rate, search) apply and clear
- [W] Add transaction form: fill + save a entry in own company; form validates

## journal
- [R] Entries table loads; voucher numbers in mono font
- [R] Entry detail lines balance (debit=credit indicator)
- [W] Create manual journal entry draft (own company)

## accounts (chart of accounts)
- [R] Account tree/table loads with groups
- [R] Posting guide assistant opens
- [W] Search/filter accounts; expand group

## ledger
- [R] Select account → ledger lines load with running balance
- [R] Period selector works

## reports
- [R] Resultatopgørelse / balance / pengestrøm render with demo data
- [R] VAT report renders; rates table
- [R] Sub-reports (aging, expense analysis, financial health, waterfall, budget-vs-actual) each render

## bank-recon
- [R] Bank accounts list; open-banking section renders (demo bank)
- [R] Match suggestions UI present
- [W] Demo-match one line (own company if possible; else verify UI-only)

## aging
- [R] 5 age buckets render; totals match invoice overview

## cash-flow (+ forecast)
- [R] Charts render; period selector; forecast tab renders

## budget
- [R] Budget table renders; budget-vs-actual chart
- [W] Edit a budget cell in own company

## contacts
- [R] Customer/supplier tabs; cards/table
- [W] Create + delete a test contact (own company)

## projects
- [R] Project list; project detail loads with budget progress

## annual-report / year-end closing
- [R] Annual report wizard steps render; iXBRL preview accessible
- [R] Year-end timeline steps render with statuses

## exports
- [R] SAF-T / CSV / OIOUBL export cards render
- [W] Generate a CSV export in own company (download starts)

## backups
- [R] Backup list + schedule cards render; retention info visible

## audit-log
- [R] Immutable log table loads; filters (action/type) work

## periods / recurring
- [R] Fiscal period list with lock statuses
- [R] Recurring entries table (3 demo rows); pause/cancel buttons enabled (demo: read-only)

## settings (+ company + e-faktura settings)
- [R] Settings hub cards navigate to sub-pages
- [R] Company settings form loads with values
- [R] E-faktura settings sections render

## hermes-oversight
- [R] Oversight dashboard renders (admin view)

## auth (login/register)
- [R] Login form validation; forgot password link; register ↔ login switch
- [R] Marketing nav present; GDPR/SSL badges

## marketing (/, features, pricing, about, faq, contact)
- [R] Light theme forced; nav + footer links work; FAQ accordions expand
- [R] Pricing cards render 5 plans with correct prices
