# Command Center — rules for every change

Command Center is a subscription app for one-person businesses: clients, money
in, leads, and the "Life Vest" floor (the monthly revenue they need). These
rules apply to every change, by a person or a bot. If a rule and a request
conflict, follow the rule and say so in the PR.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) ·
Mantine 9 + Tailwind 4 · Supabase (Postgres + RLS) · zod 4 · @mantine/form.
Middleware lives in `src/proxy.ts`.

## Where things go

```
src/
  app/
    (app)/               signed-in app: layout = auth gate + navbar
      <feature>/
        page.tsx         server component: start the queries, lay out sections
        actions.ts       "use server" mutations for this feature
        _server/         queries.ts: import "server-only"; fetch + shape a view
        _components/     components only this feature uses
        _lib/            helpers only this feature uses
        _hooks/          client hooks only this feature uses
    onboarding/          same shape as a feature
    auth/                login / signup (outside (app))
    dev/                 component showcase, dev-only, sample data
  global/
    components/          shared UI, one folder per component
    hooks/               shared client hooks (use-*.ts)
    lib/                 shared pure helpers (money.ts, dates.ts, …)
    data/                data layer: the ONLY code that talks to Supabase
    types/               row types (types/supabase/types.ts)
    styles/              globals.css, theme, CSS modules
    config/              APPCONFIG (nav, hidden routes)
```

A thing lives in `global/` once a second feature needs it. Not before.

## Pages and data

Every page has the same layers (modelled on qrum's events pages):

```
_server/queries.ts   import "server-only" (never "use server", which would
                     make each query a public endpoint); fetch through
                     getDataLayer(), shape into a view object, return it
page.tsx             starts the queries without awaiting them; renders the
                     title and anything that needs no data straight away
<SectionBoundary>    skeleton while loading, a message + retry if it fails
section              receives the promise; picks the empty state or content
pieces               props in, markup out
```

- A section that isn't interactive is an **async server component** that
  awaits its promise (no JavaScript sent for it). One that is interactive
  (dragging, live controls) is a **client component** that calls `use()`.
  Same props either way, so switching is a one-line change.
- Page titles show at once; counts and totals stream in with their section.
- Never create the promise in a client component (it's remade every render).
- Each section's skeleton is shaped like the real thing and starts with
  `SkeletonRegion`, so nothing jumps and screen readers hear "Loading…".
- A missing record is `notFound()` in the query, not an empty section.

## Size and separation

- One component per file. Files stay under ~150 lines; split before that.
- Pages compose: they start queries and lay out sections. No awaiting data
  and no math in a page (see "Pages and data").
- No inline `<style>` blocks. Use Tailwind utilities or a CSS module.
- Presentational components take props and render. State, effects and
  submissions live in a hook (`use-<thing>.ts`), and the component calls it.
- Pure logic (math, formatting, mapping) goes in `_lib/` or `global/lib/`
  as plain functions with no React imports, so it can be tested alone.

## No repeated code

Before writing anything, search `src/global/` for an existing component,
hook or helper. Reuse or extend it. If you'd paste the same logic a second
time, extract it instead. Known building blocks:

- `Glass`, `GlassPanel` — every card and surface (the old paper `Panel` is gone).
- `global/components/inputs` — `MoneyInput`, `PercentInput`,
  `IntervalSelect`, `SearchInput` (writes `?q=` to the URL as you type). Plain text fields are Mantine `TextInput`; the theme
  styles every Mantine input, so never style a raw `<input>`.
- `global/components/layout` — `PageHeader` (quiet: 24px title, hairline under it;
  top-level pages pass `icon={navIconFor("/path")}` so it wears their nav icon),
  `FormSection`, `FieldGrid`,
  `Callout`, `FormActions`, `StatusBadge`, `Stat`, `EmptyState`.
- `global/components/page-tabs.tsx` — `PageTabs` (label, tabs, current, hrefFor): tabs as
  links, one URL each (`?tab=`), `aria-current`, scrolls sideways on phones.
  Life vest and Settings use it; each page has `_lib/tabs.ts` + `toXTab`.
- `global/components/tour/` — the guided app tour: `TourProvider` (wrap the
  signed-in app; `autoOpen` for a browser that hasn't seen it, `onSeen` = a
  server action that sets the `cc-tour-seen` cookie), `TourButton` (sidebar
  and Settings) and `useTour().open()`. It dims the page, rings a target and
  navigates between pages. Steps live in `global/lib/tour.ts` (`TOUR_STEPS`:
  page `href`, `targets`, text): edit them when a feature changes. A step
  points at an element with a `data-tour="name"` attribute (sidebar `nav`,
  `mobile-nav`, every `PageHeader` as `page-header`, `PageTabs` as
  `page-tabs`, `add-client`, `reports`, `tour-button`). Only target things
  that exist for a brand-new account (headers, buttons, tabs), never data
  rows. Card placement is `global/lib/tour-layout.ts`. Seen-state is a
  cookie, not a column.
- `global/components/feedback/` — `FeedbackButton` (sidebar + Settings → Account on
  phones) opens a Bug / Feature idea dialog. The app's `sendFeedback` action
  (`app/(app)/actions.ts`) is passed in as `action`. It emails
  `APPCONFIG.supportEmail` through Resend (`global/lib/send-email.ts`, a plain
  `fetch`, needs `RESEND_API_KEY`), message built by `global/lib/feedback-email.ts`,
  form schema `global/lib/schemas/feedback.ts`, state in `use-feedback-form.ts`.
  Nothing is stored; the support inbox is the record.
- `global/lib/emails/` — emails to the account owner. `renderEmail(content)`
  turns one `EmailContent` (sections of lines, a button, a footer with
  settings and unsubscribe links) into `{ subject, text, html }`, so the
  plain-text and HTML versions always match. Colors are hex in
  `email-html.ts` (`EMAIL_COLORS`: email clients ignore CSS variables) and
  every typed value goes through `escapeHtml`. `buildWeeklyDigest` is the
  Monday email; its input comes from `app/(app)/_lib/weekly-digest-input.ts`
  (`weeklyDigestInput(rows, links)`), which reuses the dashboard's rules:
  `monthMoney` (`app/(app)/_lib/month-money.ts`: schedule, totals, overdue,
  to-check) and `attentionItems`. `buildMonthlyEmail` is the email on the
  1st; `reports/monthly/_lib/monthly-email-input.ts` (`monthlyEmailInput`)
  builds it with the printable report's own `buildMonthlyReport`, and it
  links to that report. `sendEmail` takes an optional `html`.
  Sending: `app/api/cron/emails` (Vercel Cron, `vercel.json`, checks
  `CRON_SECRET`) runs `runEmailJob`: `emailsDue` (`email-schedule.ts`:
  Monday / the 1st, from 7am local, not already sent that day) decides,
  `global/data/admin.ts` (service role: `listEmailRecipients`, `ownerEmail`,
  `adminDataLayer`, `unsubscribeOrg`; never from a signed-in page) loads,
  and `unsubscribe-token.ts` signs each email's unsubscribe link.
  Switches live on Settings → Notifications (`setEmailSetting`); the link
  lands on `/unsubscribe` (public), where a button, not the page load,
  turns the email off, because mail scanners open every link.
  See them at `/dev/emails`.
- `global/hooks/use-is-active.ts` — whether a nav href matches the URL.
- `global/hooks/use-set-search-param.ts` — `setParam(key, value)` for
  filters that live in the URL. Changing a filter drops `?page=`.
- `global/lib/paging.ts` — `parsePage`, `paginate(items, page, perPage)`,
  `pageHref`; `global/components/pager.tsx` — `Pager` (Previous / Next and
  "Page 2 of 9 · 51–100 of 403"). Clients pages by 50.
- `global/lib/search.ts` — `matchesQuery(query, fields)`: the one search
  rule (case-insensitive, phone numbers match on digits).
- `global/lib/intervals.ts` — billing interval options and labels.
- `global/lib/floor.ts` — `calculateFloorCents`, `floorBreakdown`, `sumExpenses`.
- `global/lib/purchases.ts` — one-time and financed purchases (`purchases`
  table): what each comes to in a month (`purchaseCentsInMonth`,
  `purchaseCosts`) and `floorInMonth(expenses, purchases, month, rate)`. Any
  floor for a real month uses this or `loadBusiness` (`floorCents`, `costs`);
  `baseFloorCents` is monthly costs alone, for comparing months.
- `global/lib/billing.ts` — `monthlyCents`, `dueDateInMonth`,
  `monthlyRevenueCents`, `revenueByClient`, `scheduleForMonth`, `scheduleTotals`.
- `global/lib/effective-payments.ts` — `effectivePayments(...)`: real payment
  rows plus a stand-in for every assumed-paid payment (payments count as paid
  on their due date). Use it to add up money in (reports, history, a client's
  payments); use raw rows for service changes and CSV export. `loadBusiness`
  returns it as `received`.
- `global/lib/payment-status.ts` — payment status labels and badge tones.
- `global/lib/lead-stages.ts` — stages, open stages, `daysInStage`, `isStale`,
  `staleLeads(leads, today)`.
- `app/(app)/_lib/earlier-overdue.ts` — unpaid payments from recent months.
- `global/lib/dates.ts` — "YYYY-MM-DD" helpers, month params, formatting.
- `global/hooks/use-action-form.ts` — `useActionForm`: Mantine form + the
  action's zod schema + server errors + pending. Every form uses it.
- `global/hooks/use-action-button.ts` — `useActionButton` for one-click
  actions (Skip, Finish, Mark paid, Delete).
- `global/lib/schemas/fields.ts` — shared zod fields (`money`,
  `positiveMoney`, `requiredText`, `optionalEmail`, `intervalMonths`, `billingDay`, …).
- `global/lib/schemas/floor.ts`, `schemas/client.ts`, `schemas/business.ts`
  (`businessFields`, `timezoneField`) — schemas used by more than one feature.
  `fields.ts` also has `optionalPhone` (stored as digits, signup's rule).
- `global/lib/business-types.ts` — `BUSINESS_TYPES`, `BUSINESS_TYPE_OPTIONS`
  (onboarding and Settings).
- `global/lib/timezones.ts` — `timezoneOptions()` (every zone, grouped by
  region, with its GMT offset; build it on the server) and `utcOffsetLabel`.
- `global/components/floor/` — `FloorForm` (expenses + live floor summary),
  used by onboarding and Life vest. `quick` (onboarding) asks one rough
  total per section with "Break it down"; `global/lib/quick-floor.ts` says
  where that total is stored. The full form shows Personal or Business at a
  time (`useCostScope`; a failed save moves to the side with the error,
  `global/lib/cost-scope.ts`), lists costs as rows and has
  custom costs ("Add a cost"): expense rows with no category, synced on
  save by `global/lib/custom-costs.ts` (`planCustomCostSync`).
- `global/lib/save-floor.ts`, `create-clients.ts` — server-only writes
  shared by more than one action.
- `global/components/payments` — `RecordPaymentButton` (one-off payment
  dialog: Money passes a client list, a client page passes its id) and
  `ReceivedFields` (amount + date paid). `global/lib/schemas/payment.ts`
  and `global/lib/record-payment.ts` (`saveOneOffPayment`, server-only).
- `global/lib/parse-csv.ts` — CSV file → headers + rows.
- `global/components/button-link.tsx` — `ButtonLink`, `IconLink`: Mantine
  buttons that navigate. **Server components must use these, never
  `component={Link}`**: functions can't be passed from server to client.
- `global/components/stepper` — `Stepper`; `BackButton`; `ConfirmButton`
  (are-you-sure dialog before an action); `ConfirmDialog` (the same dialog
  without its button, for menus: you own `opened`).
- `global/components/info-tip.tsx` — `InfoTip`: a "?" that explains the
  thing next to it (hover, focus or tap; Escape closes). `Stat` and the
  Snapshot figures take an `info` prop instead of placing one by hand.
- `global/hooks/use-count-up.ts` — `useCountUp(target)`: a number that
  animates to its target (instant with reduced motion). For explainers,
  not for figures people read precisely.
- `global/components/not-found-panel.tsx` — `NotFoundPanel`, the 404 body
  used by `app/not-found.tsx` and `app/(app)/not-found.tsx`. Not in `/dev`:
  it renders the page's `<h1>`. See it at any bad URL.
- `global/components/error-panel.tsx` + `global/hooks/use-error-recovery.ts`
  — `ErrorPanel` and `useErrorRecovery`, the body of `app/error.tsx` and
  `app/(app)/error.tsx`: plain words, Try again (refreshes the server
  render), a way home, focus on the heading. Not in `/dev` for the same
  reason as `NotFoundPanel`. `app/global-error.tsx` is the bare last resort.
- `global/styles/controls.module.css` — button touch targets and the
  segmented filter, applied through the theme. Secondary buttons use
  `color="ink"` (warm brown), never Mantine's `"dark"`.
- `global/lib/themes.ts` + `global/styles/themes.css` + `theme-studio.css`
  + `theme-ink-paper.css` + `theme-prairie.css` — color themes. The picker
  offers Prairie (the default), Prairie night, Studio, Harbor and Ink (the
  night-blue page with solid black cards). Prairie shares Studio's palette
  and Prairie night shares Ink's; `theme-prairie.css` holds the differences.
  Harbor deep, Harbor night and Paper are hidden for launch: their CSS stays,
  and adding them back to `THEMES` restores them. A
  theme is one `[data-theme]` block of the same CSS variables; components
  never check which theme is on. New colors go in every theme block. Check
  contrast in each theme (on the glass, for the Harbor ones). Studio styles
  the sidebar and tab bar through their `app-nav` class and hides all
  but one background blob through `app-background`. Prairie also styles
  `app-header` (every `PageHeader`), `app-sidebar`, and `nav-orb`.
- `global/hooks/use-nav-target.ts` + `global/components/nav/nav-orb.tsx` — which
  nav item is current (follows the click, before the page loads) and the glass
  orb that slides to it. The orb shows only in the Prairie themes. Not in
  `/dev`: it is part of the nav.
- `global/lib/prairie-field.ts` + `global/components/prairie-field.tsx` — the
  curves behind the Prairie themes. Seeded, so server and client match; tune
  them in `PRAIRIE_FIELD`. Not in `/dev`: it is the page behind everything.
- `global/components/report/` — `ReportLayout` (title, businessName,
  period, generatedOn, csvHref?, controls?: the toolbar never prints),
  `ReportSection` (title, description?), `ReportTable` (caption, columns
  `{label, align?}`, rows, totals?, emptyText?) and `PrintButton` ("Download
  PDF" = the print window's Save as PDF; no PDF library). Every report lives
  under `app/(app)/reports/<name>/` and is listed in
  `reports/_lib/report-list.ts`. `global/styles/print.css` makes any page
  plain paper in print, in every theme (`.no-print` hides an element).
- `global/lib/to-csv.ts` (`toCsv`) and `global/lib/csv-response.ts`
  (`csvResponse(filename, csv)`) — every CSV download (Settings export,
  report CSVs, each a read-only GET route handler).
- `global/lib/client-status.ts` — client status labels and badge tones.
- `app/(app)/_lib/load-business.ts` — loads org, clients, services,
  payments, expenses, floor and revenue for the money views.
- `global/lib/money.ts` — `dollarsToCents`, `centsToDollars`, `formatDollars`,
  `formatCents`. All money conversion and display.
- `global/lib/action-result.ts` — `ActionResult`, `invalid()`, `toFieldErrors()`.
- `global/lib/attempt.ts` — `attempt(label, work)`: the write step of every
  action, turning `DbError`s into a friendly `formError`.
- `global/lib/safe-action.ts` — `safeAction(call)`: the browser side of an
  action call. A thrown action (signed out, offline, server down) becomes a
  failed result with a plain message instead of a crashed page. The form
  hooks use it; call it yourself only outside them.
- `global/components/section-boundary` — `SectionBoundary`: skeleton while
  a section loads, `SectionError` (message + Try again) if it fails, the
  section once it's in. Takes `children`, so server sections stay server.
- `global/components/skeleton` — `SkeletonRegion` (busy + "Loading…" for
  screen readers), `SkeletonLine`, `SkeletonCard`, `SkeletonRows`,
  `SkeletonPanel` (a panel's real title + placeholder lines or shapes). Colour is
  `--skeleton`; the pulse stops under reduced motion.
- `global/lib/log/` — `logError(label, error, context)` and `logWarn`
  (server-only): one JSON line per event for the host's logs. Never call
  `console.error` directly. `sendClientError(where, error)` gets a browser
  error into the same logs (error pages and `SectionBoundary` already do).
  `src/instrumentation.ts` logs every uncaught server error under the
  digest people see as "Reference". Not in `/dev`: nothing to see.
- `getDataLayer()` — all reads and writes.

## Data and actions

- **Every mutation is a server action** in the feature's `actions.ts`.
  No API routes for app data, no Supabase calls in components.
- Action shape, always:
  1. `"use server"`, parameter `input: unknown`
  2. `schema.safeParse(input)`; on failure return
     `{ ok: false, formError, fieldErrors }`
  3. `const dl = await getDataLayer()`
  4. writes inside `try`; catch `DbError` and return `e.userMessage`
  5. `redirect()` or `revalidatePath()` AFTER the try/catch, never inside
- Return type is `ActionResult` from `global/lib/action-result.ts`.
- zod schemas live next to the feature (`_lib/schemas.ts`) and are shared
  by the form (client validation) and the action (server validation).
- Money is integer cents in the database. Users type dollars; the schema
  converts. Never store floats, never store derived values (floor, MRR,
  overdue, days-in-stage) — compute them.
- The data layer (`global/data/`) is the only place that imports the
  Supabase client. Need a new query? Add a method there.

## Styling

- Prairie is the default: Harbor's mist / blush / champagne page (read
  from `:root`, so changing Harbor's changes both) under faint blurred curves,
  solid white cards with no outline, near-black text and black pill buttons.
  **Glass is only for what floats** (sidebar, phone tab bar, page header),
  never for content cards. The current page is a glass orb over its nav
  icon, which slides to the next one. Prairie night is near-black with those colors barely showing. Settings also offers Studio
  (white and grey, no glass), Harbor (glass on a blurred mist / powder /
  champagne background) and Ink (night blue with solid black cards).
- The typeface is Plus Jakarta Sans (`global/styles/fonts.ts`, `--font-app`). `Glass` / `GlassPanel` are still
  every card: the theme decides whether a card is glass or solid.
- Colors come from CSS variables only (`var(--text)`, `--text-muted`,
  `--text-faint`, `--accent`, `--ok`, `--warn`, `--bad`, `--field-*`,
  `--glass-*`). No hex codes in components; add a variable instead.
- Status colors carry meaning: `--ok` paid/above floor, `--bad` overdue,
  `--warn` stale/at risk. Don't use them for decoration.
- Mantine components are styled once in the theme, not per use.
- Spacing and type follow Tailwind's scale. Headings use `font-display`.

## Accessibility (required, not optional)

- Real elements: `<button>`, `<a href>`, `<label>`, `<nav>`, `<main>`,
  `<ol>/<li>` for steps, `<table>` for tables. Never `onClick` on a div.
- Every input has a visible label. Icon-only buttons get `aria-label`.
- Current nav link and current step use `aria-current`.
- Form errors are tied to their field (Mantine does this; don't bypass it)
  and the form-level error sits in a `role="alert"` region.
- Visible focus: use `focus-visible:` styles; never remove outlines without
  a replacement.
- Contrast: 4.5:1 for text, 3:1 for large text and UI edges. Check text on
  glass, not just on white.
- Touch targets at least 44×44px. Inputs at 16px+ font (stops iOS zoom).
- Colors are never the only signal: pair status color with a word or icon.
- Respect `prefers-reduced-motion` for any animation.
- One `<h1>` per page; headings don't skip levels.

## Documentation

- Every exported function, hook and component has a JSDoc comment saying
  what it is for. Comments explain *why*, not what the code says.
- Non-obvious decisions get a short comment at the spot (see the existing
  comments in `global/data/` for the tone).
- When you add a building block to `global/`, add it to the list under
  "No repeated code" above and to the `/dev` showcase.

## Naming

- Files and folders: kebab-case (`money-input.tsx`). Components: PascalCase.
  Hooks: `useThing` in `use-thing.ts`. Constants: `UPPER_SNAKE`.
- Types: `ThingRow` for database rows, `ThingInput` / `Thing` for zod
  input/output types.
- No `any`. No non-null `!` unless the comment says why it's safe.

## Checks before every PR

```bash
npm run lint
npm run typecheck
npm test
```

All three must pass with no new warnings.

## Pull requests

- One backlog item per PR. Aim for under ~400 changed lines.
- Branch: `bot/<backlog-id>-<short-slug>` from `bot/dev`. PRs target `bot/dev`.
  `bot/dev` is the bot's working line; Preston merges it into `dev` when ready.
- Title: conventional commit style, e.g. `feat(onboarding): floor step form`.
- Fill in the PR template, including the accessibility checklist.
- Never merge your own PR. Never push directly to `bot/dev`, `dev`, `main` or `master`.

## Off-limits for bots

These are owned by Preston. A bot may read them and suggest changes in a PR
description, but must not change them:

- Auth flow and `src/proxy.ts` / `src/app/supabase/*`
- RLS policies, SQL functions, migrations, the database schema
- Money math: floor, MRR, payment schedule generation
- `.env*` files, secrets, `package.json` dependencies (ask first)

If a backlog item needs one of these, stop and open a draft PR explaining
what decision is needed instead of guessing.
