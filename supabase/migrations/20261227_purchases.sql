-- LV3 · One-time and financed purchases (Dec 27). Run once in the Supabase SQL editor,
-- BEFORE running code that uses it: every money page reads this table.
--
-- A purchase counts toward the floor only in the months it covers:
--   • paid in full: the starting month, or split evenly with the next one (spread_months)
--   • financed: every month from the first payment until it's marked paid off
-- What it comes to in a given month is computed in the app (global/lib/purchases.ts),
-- never stored.

begin;

create table public.purchases (
  id                uuid primary key default gen_random_uuid(),
  org_id            uuid not null references public.orgs(id) on delete cascade,
  created_at        timestamptz not null default now(),
  scope             text not null check (scope in ('personal', 'business')),
  label             text not null check (length(label) between 1 and 60),
  amount_cents      integer not null check (amount_cents > 0),          -- the whole price
  starts_on         date not null,                                      -- bought on, or first payment
  spread_months     smallint not null default 1 check (spread_months in (1, 2)),
  payment_frequency text check (payment_frequency in ('monthly', 'biweekly')), -- null = paid in full
  payment_cents     integer check (payment_cents > 0),                  -- one payment
  paid_off_on       date,                                               -- financed only
  check ((payment_frequency is null) = (payment_cents is null)),
  check (paid_off_on is null or payment_frequency is not null)
);
create index purchases_org_id_idx on public.purchases (org_id);

-- Same rule as every other org-owned table: full access to your own org's rows only.
alter table public.purchases enable row level security;
create policy "org members manage purchases" on public.purchases
  for all to authenticated
  using (org_id = (select public.current_org_id()))
  with check (org_id = (select public.current_org_id()));

-- Explicit, because newer Supabase projects don't expose new tables to the API by default.
grant select, insert, update, delete on public.purchases to authenticated, service_role;

commit;
