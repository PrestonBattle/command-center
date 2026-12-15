-- E3 · Weekly and monthly emails (Dec 14). Run once in the Supabase SQL editor.
-- Adds per-business switches for the two emails and the local date each was
-- last sent, so a retried or overlapping job run never sends twice.
-- Existing policies already cover these columns: "update own org" lets the
-- owner change the switches from Settings; the sending job uses the service role.

alter table public.orgs
  add column if not exists weekly_digest   boolean not null default true,
  add column if not exists monthly_report  boolean not null default true,
  add column if not exists last_digest_on  date,
  add column if not exists last_monthly_on date;
