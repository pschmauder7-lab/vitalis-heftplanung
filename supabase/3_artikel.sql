-- Vitalis Heftplanung – Schritt 3: Dateispeicher für den Artikelpool
-- Einmal im Supabase SQL Editor ausführen. Darf auch mehrfach ausgeführt werden.

-- privater Speicher-Bereich „artikel“ (max. 50 MB pro Datei)
insert into storage.buckets (id, name, public, file_size_limit)
values ('artikel', 'artikel', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

-- nur freigeschaltete Teammitglieder dürfen Dateien sehen, hochladen und löschen
drop policy if exists artikel_lesen     on storage.objects;
drop policy if exists artikel_hochladen on storage.objects;
drop policy if exists artikel_aendern   on storage.objects;
drop policy if exists artikel_loeschen  on storage.objects;

create policy artikel_lesen     on storage.objects for select to authenticated
  using (bucket_id = 'artikel' and public.is_member());
create policy artikel_hochladen on storage.objects for insert to authenticated
  with check (bucket_id = 'artikel' and public.is_member());
create policy artikel_aendern   on storage.objects for update to authenticated
  using (bucket_id = 'artikel' and public.is_member())
  with check (bucket_id = 'artikel' and public.is_member());
create policy artikel_loeschen  on storage.objects for delete to authenticated
  using (bucket_id = 'artikel' and public.is_member());
