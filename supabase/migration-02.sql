-- ===========================================================================
-- MedChain — migration 02 : real file storage
-- Run ONCE in Supabase → SQL Editor.
--
-- Adds a private `records` storage bucket for actual documents (PDF/scans),
-- a `file_path` column on records, and storage RLS mirroring record access:
--   • hospitals may upload
--   • a patient reads files in their own folder
--   • a hospital reads files for patients it uploaded to / has approved access
-- ===========================================================================

alter table public.records
  add column if not exists file_path text;

insert into storage.buckets (id, name, public)
  values ('records', 'records', false)
  on conflict (id) do nothing;

-- INSERT: only hospitals may upload documents.
drop policy if exists "records upload" on storage.objects;
create policy "records upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'records' and public.my_role() = 'hospital');

-- SELECT: patient owns the folder, or the hospital has access / uploaded it.
-- Files are stored at  <patientId>/<recordId>-<filename>, so folder[1] = patientId.
drop policy if exists "records read" on storage.objects;
create policy "records read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'records' and (
      (storage.foldername(name))[1] = public.my_profile_id()
      or public.hospital_has_access((storage.foldername(name))[1])
      or exists (
        select 1 from public.records r
        where r.patient_id = (storage.foldername(name))[1]
          and r.hospital_id = public.my_profile_id()
      )
    )
  );
