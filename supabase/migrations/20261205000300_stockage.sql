-- =====================================================================
-- Migration 3 — Stockage des fichiers (Supabase Storage) (étape 8)
-- Deux « buckets » (dossiers en ligne) :
--   images    : photos du profil, des projets, du parcours, image de partage
--               JPG, PNG ou WebP, 2 Mo maximum
--   documents : le CV, PDF uniquement, 5 Mo maximum
-- Lecture publique (le site doit pouvoir afficher les images) ; écriture par l'administratrice seulement.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('images', 'images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('documents', 'documents', true, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Les fichiers d'un bucket public s'affichent par leur adresse sans règle de lecture ;
-- on n'autorise donc PAS la liste des fichiers au public. Seule l'administratrice peut tout gérer.
create policy "Gestion des fichiers par l'administratrice (lecture)" on storage.objects
  for select to authenticated
  using (bucket_id in ('images', 'documents') and (select public.est_admin()));
create policy "Gestion des fichiers par l'administratrice (ajout)" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('images', 'documents') and (select public.est_admin()));
create policy "Gestion des fichiers par l'administratrice (modification)" on storage.objects
  for update to authenticated
  using (bucket_id in ('images', 'documents') and (select public.est_admin()))
  with check (bucket_id in ('images', 'documents') and (select public.est_admin()));
create policy "Gestion des fichiers par l'administratrice (suppression)" on storage.objects
  for delete to authenticated
  using (bucket_id in ('images', 'documents') and (select public.est_admin()));
