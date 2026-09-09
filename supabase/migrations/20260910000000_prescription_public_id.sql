-- Add an unguessable public identifier for prescriptions.
-- The integer PK stays for internal FKs (medicine_pres); public_id is used
-- in URLs and share links so sequential ids are never exposed publicly.
-- Postgres 11+ fast default backfills existing rows without a table rewrite.

alter table public.prescription
  add column public_id uuid not null default gen_random_uuid();

create unique index prescription_public_id_key on public.prescription (public_id);
