-- ===========================================================================
-- MedChain — migration 01
-- Run this ONCE in Supabase → SQL Editor if you already ran the original
-- schema.sql (before the data layer was wired to Supabase).
--
-- 1. Allow the 'revoked' access-request status (patients revoking consent).
-- 2. Add the ledger `payload` column so block hashes re-verify after reload.
-- ===========================================================================

alter table public.access_requests
  drop constraint if exists access_requests_status_check;

alter table public.access_requests
  add constraint access_requests_status_check
  check (status in ('pending', 'approved', 'denied', 'revoked'));

alter table public.ledger
  add column if not exists payload text;
