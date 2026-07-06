-- ===========================================================================
-- MedChain — Supabase schema, helpers, and row-level security.
--
-- Run this once in the Supabase dashboard → SQL Editor → New query → Run.
-- Safe to re-run: every statement is guarded with IF NOT EXISTS / OR REPLACE
-- except the policies, which are dropped-and-recreated.
-- ===========================================================================

-- ───────────────────────────────────────────────────────── Tables ─────────

-- Profiles: one row per user, linked to a Supabase Auth user via `auth_id`.
-- The primary key is the human-readable MedChain global id (PT-…/HS-…) that
-- hospitals type in to look up a patient — we keep it instead of using the
-- raw auth UUID so the existing UX is preserved.
create table if not exists public.profiles (
  id            text primary key,
  auth_id       uuid not null unique references auth.users(id) on delete cascade,
  role          text not null check (role in ('patient', 'hospital')),
  name          text not null,
  email         text not null,
  mobile        text,
  address       text,
  verified      boolean not null default true,
  -- patient-only fields
  dob           date,
  gender        text,
  blood_group   text,
  -- hospital-only fields
  hospital_type text,
  license       text,
  created_at    timestamptz not null default now()
);

create table if not exists public.records (
  id            text primary key,
  patient_id    text not null references public.profiles(id) on delete cascade,
  hospital_id   text references public.profiles(id) on delete set null,
  hospital_name text,
  type          text not null,
  title         text not null,
  doctor        text,
  date          date,
  notes         text,
  file_name     text,
  lab_results   jsonb,
  medications   jsonb,
  block_hash    text,
  created_at    timestamptz not null default now()
);

create table if not exists public.access_requests (
  id            text primary key,
  patient_id    text not null references public.profiles(id) on delete cascade,
  hospital_id   text not null references public.profiles(id) on delete cascade,
  hospital_name text,
  purpose       text,
  scope         text not null default 'all',
  status        text not null default 'pending' check (status in ('pending', 'approved', 'denied', 'revoked')),
  created_at    timestamptz not null default now(),
  decided_at    timestamptz
);

-- Append-only audit ledger (the client-side hash chain is persisted here).
create table if not exists public.ledger (
  hash         text primary key,
  block_index  integer not null,
  prev_hash    text not null,
  action       text not null,
  actor        text,
  summary      text,
  data         jsonb,
  patient_id   text references public.profiles(id) on delete set null,
  nonce        bigint,
  -- Full block as JSON text so its hash re-verifies byte-for-byte after a
  -- reload (jsonb would reorder keys and break the chain).
  payload      text,
  created_at   timestamptz not null default now()
);

create index if not exists records_patient_idx  on public.records(patient_id);
create index if not exists records_hospital_idx on public.records(hospital_id);
create index if not exists requests_patient_idx  on public.access_requests(patient_id);
create index if not exists requests_hospital_idx on public.access_requests(hospital_id);
create index if not exists ledger_patient_idx    on public.ledger(patient_id);

-- ───────────────────────────────────────────── Helper functions ───────────
-- SECURITY DEFINER so they bypass the caller's own RLS while only ever
-- resolving rows keyed by the caller's JWT (auth.uid()).

create or replace function public.my_profile_id()
returns text language sql stable security definer set search_path = public as $$
  select id from public.profiles where auth_id = auth.uid()
$$;

create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where auth_id = auth.uid()
$$;

-- Does the calling hospital hold an approved access grant for this patient?
create or replace function public.hospital_has_access(p_patient text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.access_requests r
    where r.patient_id  = p_patient
      and r.hospital_id = public.my_profile_id()
      and r.status      = 'approved'
  )
$$;

-- ───────────────────────────────────────────── Row-level security ─────────

alter table public.profiles        enable row level security;
alter table public.records         enable row level security;
alter table public.access_requests enable row level security;
alter table public.ledger          enable row level security;

-- profiles ------------------------------------------------------------------
drop policy if exists "profiles insert self"          on public.profiles;
drop policy if exists "profiles select own"           on public.profiles;
drop policy if exists "profiles update own"           on public.profiles;
drop policy if exists "profiles hospital reads patients" on public.profiles;

create policy "profiles insert self"
  on public.profiles for insert to authenticated
  with check (auth_id = auth.uid());

create policy "profiles select own"
  on public.profiles for select to authenticated
  using (auth_id = auth.uid());

create policy "profiles update own"
  on public.profiles for update to authenticated
  using (auth_id = auth.uid())
  with check (auth_id = auth.uid());

-- Hospitals must read a patient's basic profile to verify a global id on
-- upload. NOTE: this exposes patient profile rows to any hospital account —
-- acceptable for the demo. For production, replace with a SECURITY DEFINER
-- lookup RPC that returns only name/gender/blood_group for a known id.
create policy "profiles hospital reads patients"
  on public.profiles for select to authenticated
  using (role = 'patient' and public.my_role() = 'hospital');

-- records -------------------------------------------------------------------
drop policy if exists "records patient reads own"      on public.records;
drop policy if exists "records hospital reads allowed" on public.records;
drop policy if exists "records hospital inserts"       on public.records;

create policy "records patient reads own"
  on public.records for select to authenticated
  using (patient_id = public.my_profile_id());

create policy "records hospital reads allowed"
  on public.records for select to authenticated
  using (
    hospital_id = public.my_profile_id()
    or public.hospital_has_access(patient_id)
  );

create policy "records hospital inserts"
  on public.records for insert to authenticated
  with check (hospital_id = public.my_profile_id() and public.my_role() = 'hospital');

-- access_requests -----------------------------------------------------------
drop policy if exists "requests party reads"     on public.access_requests;
drop policy if exists "requests hospital creates" on public.access_requests;
drop policy if exists "requests patient decides"  on public.access_requests;

create policy "requests party reads"
  on public.access_requests for select to authenticated
  using (
    patient_id = public.my_profile_id()
    or hospital_id = public.my_profile_id()
  );

create policy "requests hospital creates"
  on public.access_requests for insert to authenticated
  with check (hospital_id = public.my_profile_id() and public.my_role() = 'hospital');

-- Only the patient may approve/deny their own requests.
create policy "requests patient decides"
  on public.access_requests for update to authenticated
  using (patient_id = public.my_profile_id())
  with check (patient_id = public.my_profile_id());

-- ledger --------------------------------------------------------------------
-- Insert + read only; absence of UPDATE/DELETE policies makes rows immutable
-- to all clients under RLS (append-only).
drop policy if exists "ledger insert"      on public.ledger;
drop policy if exists "ledger read related" on public.ledger;

create policy "ledger insert"
  on public.ledger for insert to authenticated
  with check (true);

create policy "ledger read related"
  on public.ledger for select to authenticated
  using (
    patient_id is null
    or patient_id = public.my_profile_id()
    or public.hospital_has_access(patient_id)
  );

-- ───────────────────────────────────────────── Grants ─────────────────────
-- Supabase usually grants these by default; declared explicitly so the schema
-- is self-contained. RLS still gates every row.

grant usage on schema public to authenticated;
grant select, insert, update on public.profiles        to authenticated;
grant select, insert         on public.records         to authenticated;
grant select, insert, update on public.access_requests to authenticated;
grant select, insert         on public.ledger          to authenticated;
grant execute on function public.my_profile_id()                to authenticated;
grant execute on function public.my_role()                      to authenticated;
grant execute on function public.hospital_has_access(text)      to authenticated;
