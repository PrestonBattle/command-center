# Backlog

The bot takes the **first unchecked item whose status is `ready`** and whose
`after` items are all checked, and opens one PR for it against `bot/dev`. Each PR ticks its own
box, so merging the PR marks the item done. An item with an open `bot/<ID>-…`
PR is in progress and is skipped.

Status:
- `ready`: the bot can build it.
- `preston`: Preston writes this one himself (core logic he wants to own).
  The bot skips it.
- `decision`: needs a choice from Preston first. The bot skips it.
- `later`: written down so nobody invents their own version, but not to be
  built yet. The bot skips it.

Keep items small: one PR each, under ~400 changed lines.

---

## Emails (Dec 14)

Preston's call on Dec 14: start with a **weekly digest** and a **monthly
report** email to the account owner. Payment-day alerts, reminders about
clients and anything sent *to* clients (that's invoicing, G16) come later.

Defaults, until Preston changes them:
- Both emails on for every account, each with a one-click unsubscribe.
- Weekly: Monday 7am in the business's timezone. Monthly: the 1st, 7am,
  about the month that just ended.
- Plain, readable email: a text version plus simple HTML with inline styles
  (email clients ignore our CSS variables), no images, works in Outlook.
  Every figure links into the app; nothing in the email changes data.
- Payments count as paid on their due date, so the weekly email asks
  "these were due: did they arrive?" rather than warning about overdue
  ones nobody has marked.
- Sent through Resend (`global/lib/send-email.ts`, already used by the
  feedback form).

### Bot can build

- [x] **E1 · Weekly digest email content** · `ready`
  A pure `buildWeeklyDigest(data, today)` in `global/lib/emails/` that takes
  the business data the app already loads (`loadBusiness`' shape) and
  returns `{ subject, text, html }`. Sections: collected vs expected this
  month and coverage of the floor; payments due in the last 7 days to
  confirm (with a link to Money); anything marked "didn't arrive"; setup
  gaps from Needs attention; stale leads as one line. Empty sections are
  left out; a quiet week says so in one line. Extend `sendEmail` to take an
  optional `html`. Tests for the builder, and a `/dev` page that renders the
  email with sample data.

- [x] **E2 · Monthly report email content** · `ready` · after E1
  `buildMonthlyEmail(report)` from the existing `buildMonthlyReport` output:
  collected vs expected, floor coverage, one-offs, unpaid, leads won, and a
  link to `/reports/monthly?month=…` for the full printable report. Same
  layout pieces as E1 (shared header, footer and unsubscribe line, no
  repeated markup). Tests and a `/dev` preview.

- [x] **E4 · Settings → Notifications** · `ready` · after E3
  A Notifications tab on Settings (`PageTabs`): two switches (Weekly
  summary, Monthly report) with a one-line description each, saved by a
  server action. Plus the `/unsubscribe` page the email links to: reads the
  signed token from E3, turns that email off, says so, and links to
  Settings. Readable signed out (needs Preston's proxy line, like Terms).

### Preston's (scheduled job, cross-account access, schema)

- [x] **E3 · Sending job** · `preston` · after E1, E2
  - Columns on `org`: `weekly_digest` and `monthly_report` (boolean,
    default true) and `last_digest_on` / `last_monthly_on` (date) so a
    retry or overlapping run never sends twice. Schema change.
  - A cron route (`/api/cron/emails`, checks `CRON_SECRET`) that finds the
    orgs where it's now 7am local on a Monday (or the 1st), loads each
    one's data with the service-role client, builds the email (E1, E2) and
    sends it. One org failing is logged and skipped, not fatal.
  - Decision: Vercel Hobby runs cron once a day, so "7am local" needs Pro
    (hourly) or a compromise (one daily run, e.g. 12:00 UTC).
  - Signed unsubscribe token (HMAC of org id + email type with a secret)
    for E4's page.
  - Owner's email address from `auth.users` via the service role.

- [ ] **E5 · Turn it on** · `preston` · after E3, E4
  `RESEND_API_KEY`, `CRON_SECRET` and the unsubscribe secret set in
  production; the sending domain verified in Resend; one real week and
  month received and checked on a phone and in Gmail and Outlook.

### Later

- [ ] **E6 · Payment-day alerts** · `later` · after E5
  Opt-in: an email the morning a payment is due, "did it arrive?".

- [ ] **E7 · Reminders about clients** · `later` · after E5
  Owner-facing nudges (a paused client to follow up, a client with no
  service), likely as a section of the weekly digest rather than new mail.

---

## Full product (from the user stories, Dec 11)

The gaps from the "Command Center user stories" doc, in build order. Preston
asked for them to be worked through on Dec 11. Story codes (c7, m6, …) are
rows in that doc.

### Bot can build

- [x] **G1 · Help link** · `ready`
  A "Help" item at the bottom of the sidebar and the phone tab bar's menu
  that opens a mail link to the support address (one constant in
  `APPCONFIG`). Story t10.

- [x] **G2 · Change a service's price or interval** · `ready`
  "Edit" on each active service on the client page: amount and interval in
  a dialog. Past payments keep their amounts; only future expected
  payments change. Story c7.

- [x] **G3 · Record a payment with its own amount and date; one-off payments** · `ready`
  "Mark paid" gets a "Paid a different amount…" option (amount and date).
  A "Record payment" button on the client page and on Money for one-off
  payments with no service (`payments.service_id` is already nullable).
  Stories m6, m7.

- [x] **G4 · Lead sources** · `ready`
  Pick where a lead came from (the `sources` table; add a new source
  inline) in the lead form; source shown on the card; a small "Where leads
  come from" panel on Leads: count and won per source. Story l7.

- [x] **G5 · Client tags** · `ready`
  Add and remove tags on a client (the `tags` / `client_tags` tables and
  data layer exist); tag chips on client cards; filter Clients by tag in
  the URL (`?tag=`). Story c10.

- [x] **G6 · Client timeline** · `ready`
  A timeline on the client page from the `activity` table, newest first:
  payments, status changes, services added or ended, notes. Write
  activity rows from the existing actions where they're missing. Story c11.

- [x] **G7 · Revenue and coverage over time** · `ready` · after G3
  A 12-month chart of collected revenue against the floor on the Money
  page (no new dependency: `@mantine/charts` or hand-drawn SVG), with a
  data table fallback for screen readers. Stories m10, v8.

- [x] **G8 · Win rate and time to close** · `ready` · after G4
  On Leads: win rate (won ÷ closed) and average days from created to won,
  over the last 90 days. Story l10.

- [x] **G9 · Change password and email while signed in** · `ready` (Preston OK'd Dec 11; he reviews)
  Settings → Account: change password (current + new), change email
  (Supabase sends a confirmation to the new address). Stories a3, a4.

- [x] **G10 · Terms and privacy pages** · `ready` (draft wording; Preston approves)
  `/terms` and `/privacy`, readable signed out, linked from signup and
  Settings. The bot drafts plain-language template wording marked for
  Preston to approve; nothing claims legal review. Story t9.

- [x] **G18 · Reports: monthly summary** · `ready` (Preston asked Dec 11)
  A Reports page (nav: Settings → Reports, or its own link) and the first
  report: a printable monthly summary (the dashboard as a document):
  collected vs expected, by client, one-offs, overdue, floor coverage,
  leads won. Print stylesheet (no nav, white page, page breaks), a
  "Download PDF" button that opens the print dialog (Save as PDF), and a
  CSV of the same rows. No new dependency.

- [x] **G19 · Reports: year summary** · `ready` · after G18
  Revenue by month and by client for a calendar year, totals, one-offs
  listed: for taxes and the accountant. Print + CSV.

- [x] **G20 · Reports: client statement** · `ready` · after G18
  For one client and a date range: services, payments received, anything
  outstanding. Printable to send to the client. Linked from the client page.

- [x] **G21 · Reports: Life vest** · `ready` · after G18
  The floor, its breakdown, every monthly cost (custom ones too), coverage
  and the biggest-client risk, on one page. Print + CSV.

### Needs a decision or Preston

- [ ] **G11 · Lead notes and follow-up dates** · `decision`
  Notes and a "follow up on" date per lead, shown on the card and in Needs
  attention when due. Needs `leads.notes` and `leads.follow_up_on`
  columns (schema). Stories l8, l9.

- [ ] **G12 · Payment reminders and weekly summary email** · `later`
  Split on Dec 14: the weekly and monthly emails are E1–E5 under "Emails"
  above. Payment-day alerts and reminders about clients wait until those
  are live. Stories m9, d7.

- [ ] **G13 · Merge and deploy** · `preston`
  `bot/dev` → `dev` → `main`, then deploy. Story t2.

- [ ] **G14 · Sign in with Google** · `later`
  Supabase Google provider plus a button on login and signup. Story g9.

- [ ] **G15 · Recover an abandoned signup** · `later`
  Let someone who never entered their code sign up again (cleanup of
  unconfirmed accounts and their empty orgs). Story g8.

- [ ] **G16 · Invoices or payment links to clients** · `later` · after R11
  Story m8.

- [ ] **G17 · Yearly costs spread across months** · `later`
  Enter a cost as yearly; the floor counts a twelfth. Story v7.

Also from the stories, already listed below: billing (R11), delete account
(R12), rate limiting (R10), the proxy fix (R7), production setup (R13).

## Launch

These are the items between the app and charging for it, from the break-it
pass on Oct 21 (dev server, local Supabase). The R items come first because
the bot takes the first `ready` item in the file.

Order: R5 (Preston asked for it first), R1 → R2 → R3, then Data flow
A1–A6, then R4. The rest wait on
Preston.

### Bot can build

- [x] **R1 · Forms survive surprises** · `ready`
  `useActionForm` and `useActionButton` catch a thrown action (a network
  drop or an expired session) and show a form error instead of crashing:
  "You've been signed out. Sign in again", with a link back to this page.
  Today any submit after the session ends throws "An unexpected response
  was received from the server." R7 removes the cause; R1 makes the next
  surprise fail softly.

- [x] **R2 · Error pages** · `ready` · after R1
  Add `app/(app)/error.tsx` inside the app shell: what happened, Try again,
  and Back to dashboard. Add a bare `app/global-error.tsx` for when the
  layout itself breaks. Both use glass, have one `<h1>`, and move focus to
  the heading. Today a server error shows Next's blank "Application error".

- [x] **R3 · Security headers** · `ready`
  In `next.config.ts`:
  - `poweredByHeader: false`
  - `X-Frame-Options: DENY` and `frame-ancestors 'none'`, so no other site
    can embed the app
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` turning off camera, mic and location

  A full CSP is R14, because Mantine's inline styles need care. HSTS is set
  at the host.

- [x] **R4 · Page through Money and Clients** · `ready` · after A2, A4
  With 400 clients, Money renders 1,600 rows (90,000px tall, 5.5s to load
  locally) and Clients renders 400 cards.
  - Clients: 50 per page, with `?page=` in the URL, working alongside
    search.
  - Money: group by status, show the first 25 in each group with a "Show
    all", and keep totals counting everything.

- [x] **R5 · Geist, one font file** · `ready`
  Preston picked Geist (Oct 22) over the current Bricolage + Reddit Sans,
  which load 23 font files. Use one variable-weight Geist file for both body
  and headings, with equal-width numbers on figures so money columns line
  up. Check all three themes.

### Preston's (auth, proxy, dependencies, schema)

- [ ] **R6 · Upgrade Next.js** · `preston`
  16.2.4 has published critical advisories: remote code execution through
  image optimization, ways around the proxy, and server-action denial of
  service. Move to the latest 16.x (16.4.2 as of Oct 21); `npm audit` says
  it isn't a major bump. In the same PR, drop the unused `ioredis`, `pino`
  and `pino-pretty`, and run `npm audit fix` for the moderate advisories.

- [x] **R7 · Don't redirect server actions in the proxy** · `preston`
  `updateSession` answers a signed-out server-action POST with a 307 to
  `/auth/login`. The client can't follow it, so the form crashes. Skip the
  redirect when the request has a `Next-Action` header and let
  `getDataLayer()` redirect instead: an action can redirect, but a 307 to a
  page can't be followed.

- [x] **R8 · Forgot password** · `ready` (Preston OK'd Dec 11: a code, not a link)
  "Forgot password?" on login → email a code → enter the code and a new
  password on one screen → signed in. Uses Supabase's reset email; its
  template must show `{{ .Token }}`.

- [x] **R9 · Confirm email at signup** · `ready` (code, approved Dec 11)
  After the signup form, "Check your email": enter the emailed code to
  confirm the address, which signs you in and starts onboarding. Needs
  "Confirm email" on in Supabase and `{{ .Token }}` in the "Confirm signup"
  template. With confirmation off, signup goes straight in as before.

- [ ] **R10 · Limit login attempts (Redis)** · `decision`
  25 wrong passwords in a row went through with no slowdown. The login
  action has a spot marked for a limiter, and `ioredis` is already in
  `package.json` (unused). Decisions, with the suggested choice first:
  1. **Where Redis runs.** This follows from hosting (R13): Upstash +
     `@upstash/ratelimit` (over HTTP, so it suits serverless and anywhere
     else); or `ioredis` + a managed Redis on a long-running server (port
     qrum's limiter).
  2. **What's limited.**
     - Login: by email (failures only) and by IP.
     - Signup: by IP.
     - Forgot password, once R8 exists: by email and IP.
  3. **Numbers.** A sliding window:
     - login: 5 failures per email per 15 min, 20 attempts per IP per 15 min
     - signup: 5 per IP per hour
  4. **Message.** "Too many attempts. Try again in N minutes." The same
     message whether or not the account exists. A successful login clears
     the count.
  5. **Redis down.** Fail open (let logins through) and send an alert,
     rather than fail closed (which locks everyone out).
  6. **Real IP.** Only trust `x-forwarded-for` behind a proxy that
     overwrites it (Vercel does; on a VPS, nginx or Caddy must be set up
     to).
  7. **Supabase's own limit** counts per IP, and every login comes from
     the server's IP. Raise it in production, and let this limiter do the
     per-person job.
  8. **Dev and tests.** An in-memory limiter when `REDIS_URL` isn't set.
  9. **Who builds it.** It touches auth, `package.json` and `.env`, so it's
     Preston's, or a bot PR he reviews. The bot would build
     `global/lib/rate-limit.ts` (with the fallback and tests) and the
     gates; Preston creates the Redis instance and sets the env vars.

- [ ] **R11 · Billing** · `decision`
  The big one. Decide first:
  - price
  - trial length, and whether a card is needed up front
  - what an unpaid account sees (read-only is kindest)

  Then build Stripe Checkout, the Customer Portal, and a webhook that
  writes the subscription status on the org (a schema change). The app
  layout checks that status.

- [ ] **R12 · Terms, privacy, delete account** · `decision`
  - Terms of service and privacy policy pages, with wording from Preston
    or a template he approves.
  - Settings, "Export my data": a CSV of clients, payments and leads. The
    bot can build this.
  - Settings, "Delete my account": deletes the org and the auth user. It
    needs a SQL function, so it's Preston's.

- [ ] **R13 · Production setup** · `preston`
  - a live Supabase project with backups (point-in-time recovery)
  - hosting on the subdomain, with env vars set
  - error monitoring (Sentry or the host's own)
  - one signup on the real domain, tested end to end

### Later

- [ ] **R14 · Content Security Policy** · `later` · after R3
  A nonce-based CSP once the R3 headers are in. It needs testing against
  Mantine's inline styles and Next's scripts.

- [ ] **R15 · Browser tests in the repo** · `later`
  The Playwright checks live outside the repo: signup → onboarding →
  clients → money, the edge cases, and axe in every theme. Move them in and
  run them in CI against a local Supabase. This needs `@playwright/test`, a
  new dependency.

- [ ] **R16 · Length limits in the database** · `later`
  The forms cap text length but the tables don't, so a direct API call
  saved a 100,000-character name. Add `check (length(name) <= …)` to the
  text columns. That's a schema change, so it's Preston's.

## Settings

- [x] **S1 · Business and profile settings** · `ready`
  Business (name, type, timezone with a "use this device's" shortcut) and
  Your profile (first and last name, phone; email shown locked, since it's
  the login) on Settings, each with its own Save and a "Saved" notice.
  Same rules as onboarding. Tax rate stays on Life vest.

- [x] **S2 · Export my data** · `ready`
  "Your data" on Settings: one CSV download each for clients, contacts,
  services, payments and leads. The bot-buildable half of R12; account
  deletion stays Preston's.

## Data flow

Every page moves to the same shape, modelled on qrum's events pages:

```
_server/queries.ts   import "server-only"; fetch + map → a view object
page.tsx             starts the promises (no await), renders the title at once
<SectionBoundary>    error fallback with Try again + Suspense + skeleton
section              unwraps the promise; picks the empty state or the content
pieces               props in, markup out
```

Rule: a section that isn't interactive is an async server component that
awaits its promise. One that is interactive (dragging, live controls) is a
client component that calls `use()`. `SectionBoundary` takes `children`, so a
server section stays server-side inside it. Page titles show at once and
numbers stream in.

- [x] **A1 · SectionBoundary and skeletons** · `ready`
  Add `global/components/section-boundary.tsx`: a client error boundary
  (Callout in `--bad`, "Try again" re-renders just that section) wrapped
  around `Suspense`. Add `global/components/skeleton/`: line, block, card and
  table-row pieces in glass, with the pulse off under reduced motion and
  `aria-busy` on the region. Write the rule above into CLAUDE.md ("Where
  things go" gets `_server/`) and add the pieces to `/dev`.

- [x] **A2 · Clients on the pattern** · `ready` · after A1
  `clients/_server/queries.ts` → `getClientsView({ q, status })`. Title
  "Clients" and the Add button show at once; the count and recurring total,
  toolbar results and grid stream in. Skeleton: six cards in the grid.

- [x] **A3 · Leads on the pattern** · `ready` · after A1
  `getLeadsView({ q })`. The board stays a client section (`use()`), since
  dragging needs it. Skeleton: the stage columns with two cards each.

- [x] **A4 · Money on the pattern** · `ready` · after A1
  `getMoneyView({ month })`. The month nav is instant; the collected bar and
  tables stream in. `loadBusiness` stays as the shared loader underneath.

- [x] **A5 · Dashboard in three sections** · `ready` · after A1
  Stats, Snapshot + Needs attention, and Payments each get their own
  boundary, so a slow part doesn't hold up the rest and a failed part
  doesn't blank the page. Data that several sections need is loaded once
  (React `cache`).

- [x] **A6 · Client detail, Life vest, Settings** · `ready` · after A1
  Same pattern. Client detail uses slots like qrum's event page (header,
  services, payments, activity) and calls `notFound()` for a missing client.

---

## Foundations

- [x] **F1 · Theme variables** · `ready`
  Add the Sunset CSS variables to `globals.css` (`--text`, `--text-muted`,
  `--text-faint`, `--accent`, `--ok`, `--warn`, `--bad`, `--field-bg`,
  `--field-bg-hover`, `--field-border`, `--glass-*`). Mantine theme:
  `primaryColor: "orange"`, `primaryShade: 9`; remove the custom purple
  palette. Replace hard-coded colors in existing components with variables.

- [x] **F2 · Glass and background, Sunset** · `ready` · after F1
  Update `glass/style.css` to the tuned light values (8% tint,
  `saturate(170%)`, gradient ring, inner top edge, soft shadow, optional
  `--glass-outline`). Update `Background` to the Sunset blobs. Remove the
  unused commented-out shapes.

- [x] **F3 · Input styling** · `ready` · after F1
  `global/styles/inputs.module.css` and `Input` / `InputWrapper` theme
  overrides so every Mantine input gets the glass field look. Delete the
  empty `inputs/text-input.tsx`.

- [x] **F4 · Domain inputs** · `ready` · after F3
  `MoneyInput`, `PercentInput`, `IntervalSelect`, `BusinessTypeSelect` in
  `global/components/inputs/`, plus `index.ts`. Add each to `/dev`.

- [x] **F5 · Layout building blocks** · `ready` · after F2
  `StepHeader`, `FormSection`, `FieldGrid`, `Callout`, `FormActions`.
  Add each to `/dev`.

- [x] **F6 · Shared action plumbing** · `ready`
  `global/lib/action-result.ts` (`ActionResult`, `toFieldErrors`,
  `attempt`). `global/lib/money.ts` (cents↔dollars, `formatMoney`).
  Update `onboarding/action.ts` to import them instead of defining its own.

- [x] **F7 · Navbar** · `ready` · after F2
  Glass sidebar per the review: layout classes on `Glass`, theme colors,
  `aria-current` in `NavbarLink`, one-line title.

- [x] **F8 · Mobile navigation** · `ready` · after F7
  Bottom tab bar below `sm` using the same `APPCONFIG.navbar` items.

- [x] **F9 · CI and scripts** · `ready`
  Add `"typecheck": "tsc --noEmit"` to `package.json` scripts. Fix existing
  lint warnings (unused imports). `.github/workflows/ci.yml` runs lint and
  typecheck on PRs.

- [x] **F10 · `/dev` route** · `preston`
  Dev-only exception in the proxy plus `dev/layout.tsx` with `notFound()` in
  production. (Touches auth middleware.)

- [x] **F11 · Error logging** · `ready`
  One JSON log line per error (`global/lib/log/`), `onRequestError` in
  `instrumentation.ts` for every uncaught server error, and browser errors
  from error pages and sections sent to the same logs. No new dependency;
  Sentry can plug into the one `write` function later (R13).

## Cleanup

- [x] **C1 · Dashboard layout** · `ready` · after F2
  Replace the inline `<style>` grid in `app/page.tsx` with Tailwind grid
  classes. Move `SAMPLE` data into `_lib/sample.ts`.

- [x] **C2 · One surface style** · `ready` · after F5
  Move dashboard panels from `Panel` (paper) to `GlassPanel`; delete
  `panel/panel.tsx` once nothing uses it.

- [x] **C3 · Names and typos** · `ready`
  `floor/_componets` → `_components`; `global/lib/parse.csv.tsx` →
  `parse-csv.ts`; nav "Campaigns" label matches the Sources page decision;
  `onboarding/utils/` → `onboarding/_lib/`.

- [x] **C4 · README** · `ready`
  Replace the create-next-app README: what the app is, setup, env vars
  needed (names only), scripts, folder map (link to `CLAUDE.md`).

## Onboarding

- [x] **O1 · App route group** · `ready` · after F7
  Move the dashboard into `app/(app)/page.tsx`. `(app)/layout.tsx`:
  `getDataLayer()` → org; redirect to `/onboarding` if not finished; render
  Navbar + `<main>`. Root layout keeps only providers and background.

- [x] **O2 · Onboarding gate and progress** · `ready` · after O1
  `onboarding/layout.tsx` (finished → `/`), `onboarding/page.tsx` (redirect
  to current step), `requireStep()` helper, `OnboardingProgress` wrapping
  the shared `Stepper` (fix `window` shadowing, drop `completedSteps`, add
  `aria-current`, focus styles, theme colors).

- [x] **O3 · Step 1: business** · `ready` · after O2, F4, F5
  Page + form using `useOnboardingForm`, `businessSchema`, `saveBusiness`.

- [x] **O4 · Step 2: floor form** · `ready` · after O3
  Personal and business `FormSection`s from `EXPENSE_CATEGORIES`,
  tax and estimated revenue, "Finish later" (`skipFloor`). Summary panel
  shows totals as the user types. Uses `calculateFloor` from O4a.

- [x] **O4a · Floor calculation** · `preston` (drafted by Claude, review it)
  `global/lib/floor.ts`: `business + personal / (1 − taxRate)`, matching the
  SQL `org_floor_cents`, plus tests.

- [x] **O5 · Step 3: clients, manual entry** · `ready` · after O3
  Editable rows (name, email, amount, interval), add/remove row, running
  total vs floor, "Skip for now", using `saveClients`.

- [x] **O6 · Step 3: CSV import** · `ready` · after O5
  `papaparse` (needs Preston's OK to add the dependency), column-mapping
  step, preview rows into the manual table, 500-row limit, template
  download.

- [x] **O8 · Quick floor in onboarding** · `ready` · after O4
  Step 2 asks two rough totals (personal, business) plus taxes instead of
  fifteen categories. "Break it down" opens a section's categories; the
  total is stored as that section's "Other" category, so nothing is counted
  twice. Life vest keeps the full form.

- [x] **O7 · Done step** · `ready` · after O5
  Summary of what was set up, `finishOnboarding` button.

## App pages

- [x] **P1 · Clients list** · `ready` · after O1
  Card grid from `dl.clients.list()` with primary contact and monthly
  amount; search and status filter in the URL (`?q=&status=`).

- [x] **P2 · Client detail** · `ready` · after P1
  Contacts, services, tags, activity timeline. Edit via actions.

- [x] **P2a · Edit and remove contacts** · `ready` · after P2
  A "⋯" menu on each contact: Edit (same fields as Add), Make primary, and
  Remove (with an are-you-sure). Removing the primary hands it to the next
  contact.

- [x] **P3 · Add / edit client** · `ready` · after P1
  Form + actions for client, primary contact, first service.

- [x] **P3a · Edit client details** · `ready` · after P3
  "Edit details" on the client page: name, website, client since and notes,
  in a dialog. Website and notes show under the header. Status keeps its
  own picker.

- [x] **P4 · Leads board** · `ready` · after O1
  Kanban by stage, move stage via action (keyboard-accessible move, not
  drag-only).

- [x] **P5 · Payment schedule** · `decision` (computed on the fly; see REVIEW-NOTES §2)
  Generate expected `payments` rows ahead of time, or compute on the fly?
  Preston decides; then this becomes `preston` or `ready`.

- [x] **P6 · Money page** · `ready` · after P5
  This month's payments, collected vs expected bar, "Mark paid" action.

- [x] **P7 · Life vest page** · `ready` · after O4a
  Coverage vs floor and what-if sliders using `calculateFloor`.

- [x] **P8 · Dashboard on real data** · `ready` · after P6, P7
  Replace sample data with data-layer queries.

## Leads

Order: L7 → L8 → L5 → L4 → L1 → L2 → L3. All use the existing tables; no
schema changes.

- [x] **L7 · Inputs line up in every form** · `ready`
  Theme-level: inputs in a grid row align at the bottom whatever is above
  them (hint, wrapped label). Remove the one-off fix in `ExpenseFields`.
  Check Add lead, Add client, Life vest and onboarding forms.

- [x] **L8 · Edit a lead** · `ready` · after L7
  Extract `LeadForm` (initial values, action, submit label) used by Add and
  Edit. New `updateLead` action with the same schema. Edit opens from the
  card (the lead's name, or a "⋯" menu that also holds Move to and Delete).
  Stage isn't in the form. Converted leads can still fix contact details.

- [x] **L5 · Search leads** · `ready` · after L8
  Search box above the board, `?q=` in the URL, filtered on the server.
  Matches name, contact, email and phone. Columns without a match say
  "No matches". Same toolbar pattern as Clients.

- [x] **L4 · Scrollable stage columns** · `ready` · after L5
  Desktop: columns a fixed height, each scrolling on its own, focusable with
  a label. Header shows count and monthly value. Phone: one stage at a time
  with stage tabs.

- [x] **L1 · Drag leads between stages** · `ready` · after L4
  dnd-kit (Preston OK'd the dependency): mouse, touch and keyboard. The card
  moves instantly (`useOptimistic`) and snaps back with a message if
  `moveLead` fails. The column under the card highlights. Keep "Move to…"
  in the card menu (WCAG 2.5.7). Screen-reader announcements on pick up and
  drop. Honors `prefers-reduced-motion`.

- [x] **L2 · Converted leads leave the board** · `ready` · after L1
  Converted leads show in Won for 30 days, then drop off the board (still
  counted in stats). Client page shows "Won from a lead on {date}".

- [x] **L3 · Lock converted leads** · `ready` · after L2
  A converted lead can't be dragged, moved or deleted. The card says
  "Client now" and links to the client. To stop working with them, end the
  client (keeps payment history; deleting a client deletes its payments).

- [ ] **L6 · Load more per column** · `later`
  Only if a column passes ~50 leads: "Show more" and batched loading in the
  data layer.

## Life vest

- [x] **LV1 · Dashboard and Monthly costs tabs, custom costs** · `ready` (Preston asked Dec 11)
  Life vest splits into two tabs (`?tab=costs`): Dashboard (coverage, What
  if) and Monthly costs. Costs are a list (name and hint left, amount
  right) with the floor summary sticky beside them. "Add a cost" in
  Personal and Business adds a named custom cost (an expense row with no
  category); remove with the bin. No schema change.

- [x] **LV2 · Costs first, coverage in a bar** · `ready` (Preston asked Dec 27) · after LV1
  The Dashboard tab repeated the dashboard's Snapshot, so it goes. Tabs are
  Monthly costs (first) and What if. Coverage, revenue, cushion and biggest
  client sit in a slim bar beside the tabs. Personal and Business costs show
  one at a time.

- [x] **LV3 · One-time and financed purchases** · `ready` (Preston asked Dec 27; he reviews the table and floor change) · after LV2
  A One-time tab. A purchase counts in full in its month, or split with the
  next month (the default after the 15th, changeable per purchase). Financed
  ones add their payment (monthly, or every 2 weeks averaged) for a set
  number of months (6, 12, 36 or typed) or until marked paid off, whichever
  comes first. Included in the floor everywhere it's shown for a month; the
  12-month chart keeps the monthly-costs floor. New `purchases` table.

## Dashboard

- [x] **D1 · Explain numbers with "?" tips** · `ready`
  Global `InfoTip`: opens on hover, focus or tap; stays open while hovered;
  Escape or a click elsewhere closes it (WCAG 1.4.13). The explanation is
  the button's description for screen readers. `info` prop on `Stat` and
  the Snapshot figures. Tips on all six dashboard numbers.

- [x] **D2 · Animated Snapshot explainer** · `ready` · after D1
  "?" on the Snapshot opens a step-through: the tank fills to each state
  (Underwater, Treading water, Afloat, Clear) using your own floor, the
  figure counts to the state's number, and each step explains it. Last
  step: where you are now. Next/Back and state chips; no auto-advance.
  Reduced motion: states change without animation.


- [x] **D3 · Dashboard layout** · `ready`
  Three compact stats on top; Snapshot (2/3) beside Needs attention (1/3),
  same height, with the list scrolling inside its card (count in the
  title, fade while there's more); Payments full width below. Attention is
  grouped: setup gaps first, one line per client that owes (oldest debt
  first), stale leads as one line. Snapshot shows how to set a floor
  instead of "0%" when none is set; Needs attention shows "All clear" when
  empty. Phones stack at natural height.
