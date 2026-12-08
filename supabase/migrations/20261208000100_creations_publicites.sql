-- =====================================================================
-- Migration 6 — Créations graphiques et publicités vidéo (2026-12-08)
--   creations   : affiches, logos, brochures et supports (une image chacun)
--   publicites  : vidéos publicitaires (fichier vidéo + image d'aperçu)
--   bucket « videos » : vidéos envoyées depuis l'Admin (MP4 ou WebM, 50 Mo maximum)
-- Même règle que tout le site : le public LIT, seule l'administratrice ÉCRIT.
-- Les chemins commençant par « / » désignent un fichier du dossier public/ du site
-- (contenu de départ) ; les autres, un fichier de Supabase Storage.
-- =====================================================================

create table public.creations (
  id bigint generated always as identity primary key,
  categorie text not null check (categorie in ('affiche', 'logo', 'brochure')),
  titre_fr text not null,
  titre_en text not null,
  client_fr text not null default '',
  client_en text not null default '',
  image_url text not null,
  ordre integer not null default 0
);

create table public.publicites (
  id bigint generated always as identity primary key,
  titre_fr text not null,
  titre_en text not null,
  description_fr text not null default '',
  description_en text not null default '',
  video_url text not null,
  apercu_url text,
  format text not null default 'paysage' check (format in ('paysage', 'portrait')),
  ordre integer not null default 0
);

alter table public.creations enable row level security;
alter table public.publicites enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array['creations', 'publicites']
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy "Lecture publique" on public.%I for select to anon, authenticated using (true)', t);
    execute format(
      'create policy "Ajout par l''administratrice" on public.%I for insert to authenticated with check ((select public.est_admin()))', t);
    execute format(
      'create policy "Modification par l''administratrice" on public.%I for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()))', t);
    execute format(
      'create policy "Suppression par l''administratrice" on public.%I for delete to authenticated using ((select public.est_admin()))', t);
  end loop;
end
$$;

-- ---------- Bucket « videos » ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4', 'video/webm'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "Vidéos : lecture par l'administratrice" on storage.objects
  for select to authenticated
  using (bucket_id = 'videos' and (select public.est_admin()));
create policy "Vidéos : ajout par l'administratrice" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'videos' and (select public.est_admin()));
create policy "Vidéos : modification par l'administratrice" on storage.objects
  for update to authenticated
  using (bucket_id = 'videos' and (select public.est_admin()))
  with check (bucket_id = 'videos' and (select public.est_admin()));
create policy "Vidéos : suppression par l'administratrice" on storage.objects
  for delete to authenticated
  using (bucket_id = 'videos' and (select public.est_admin()));

-- ---------- Contenu de départ ----------
insert into public.creations (categorie, titre_fr, titre_en, client_fr, client_en, image_url, ordre) values
  ('affiche', 'Call a BFF', 'Call a BFF', 'Orange · réseaux sociaux', 'Orange · social media', '/creations/orange-call-a-bff.webp', 0),
  ('affiche', 'I-Saloum', 'I-Saloum', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-i-saloum.webp', 1),
  ('logo', 'Diana Skin & Hair', 'Diana Skin & Hair', 'Logo', 'Logo', '/creations/logo-diana-skin-hair.webp', 2),
  ('affiche', 'Lazy 5G', 'Lazy 5G', 'Orange · réseaux sociaux', 'Orange · social media', '/creations/orange-lazy-5g.webp', 3),
  ('brochure', 'Dépliant 3 volets', 'Tri-fold leaflet', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-maquette-depliant.webp', 4),
  ('affiche', 'Arrive près de chez vous', 'Coming near you', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-arrive-pres-de-chez-vous.webp', 5),
  ('affiche', 'Goals Summer', 'Goals Summer', 'Orange · réseaux sociaux', 'Orange · social media', '/creations/orange-goals-summer.webp', 6),
  ('brochure', 'Panneau publicitaire 4×3', '4×3 billboard', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-maquette-panneau.webp', 7),
  ('affiche', 'Commandez en ligne', 'Order online', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-commandez-en-ligne.webp', 8),
  ('affiche', 'Campagne Instagram', 'Instagram campaign', 'Orange · 3 visuels', 'Orange · 3 visuals', '/creations/orange-campagne-instagram.webp', 9),
  ('brochure', 'Porte-clés', 'Key ring', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-maquette-porte-cles.webp', 10),
  ('affiche', 'Affiche paysage', 'Landscape poster', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-affiche-print.webp', 11),
  ('affiche', 'Affiche « Vos courses en ligne »', '“Groceries online” poster', 'IKIGAÏ Market', 'IKIGAÏ Market', '/creations/ikigai-affiche-panneau.webp', 12);

insert into public.publicites (titre_fr, titre_en, description_fr, description_en, video_url, apercu_url, format, ordre) values
  ('Spot IKIGAÏ Market', 'IKIGAÏ Market ad', 'Publicité pour les réseaux sociaux : idée, tournage et montage.', 'Social media ad: concept, shooting and editing.', '/publicites/spot-ikigai-market.mp4', '/publicites/spot-ikigai-market.webp', 'portrait', 0),
  ('Spot publicitaire Jumia', 'Jumia commercial', 'Spot publicitaire : tournage et montage vidéo.', 'Commercial: shooting and video editing.', '/publicites/spot-jumia.mp4', '/publicites/spot-jumia.webp', 'paysage', 1);

-- Les 3 maquettes IKIGAÏ rejoignent aussi la galerie du projet
insert into public.images_projets (projet_id, url, alt_fr, alt_en, ordre)
select p.id, v.url, v.alt_fr, v.alt_en, coalesce((select max(ordre) from public.images_projets where projet_id = p.id), -1) + v.rang
from public.projets p
cross join (values
  ('/creations/ikigai-maquette-panneau.webp', 'Panneau publicitaire IKIGAÏ Market au bord d''une route', 'IKIGAÏ Market billboard by a road', 1),
  ('/creations/ikigai-maquette-depliant.webp', 'Dépliant 3 volets IKIGAÏ Market, ouvert et fermé', 'IKIGAÏ Market tri-fold leaflet, open and closed', 2),
  ('/creations/ikigai-maquette-porte-cles.webp', 'Porte-clés IKIGAÏ Market noir et blanc', 'Black and white IKIGAÏ Market key rings', 3)
) as v(url, alt_fr, alt_en, rang)
where p.slug = 'ikigai-market';

-- Textes des deux sections et de l'écran de chargement (modifiables dans Admin › Textes des sections)
insert into public.textes_sections (cle, texte_fr, texte_en) values
  ('creations.sur_titre', 'Créations', 'Creative work'),
  ('creations.titre_debut', 'Des visuels qui', 'Visuals that'),
  ('creations.titre_mot_cle', 'parlent', 'speak'),
  ('creations.introduction', 'Affiches, logos, brochures et supports imprimés que j''ai conçus moi-même. Cliquez sur une image pour l''agrandir.', 'Posters, logos, brochures and print materials I designed myself. Click an image to enlarge it.'),
  ('creations.filtre_tout', 'Tout', 'All'),
  ('creations.filtre_affiches', 'Affiches', 'Posters'),
  ('creations.filtre_logos', 'Logos', 'Logos'),
  ('creations.filtre_brochures', 'Brochures et supports', 'Brochures and print'),
  ('creations.filtres', 'Filtrer les créations', 'Filter creative work'),
  ('creations.agrandir', 'Agrandir', 'Enlarge'),
  ('creations.fermer', 'Fermer', 'Close'),
  ('creations.precedente', 'Image précédente', 'Previous image'),
  ('creations.suivante', 'Image suivante', 'Next image'),
  ('publicites.sur_titre', 'Publicités', 'Commercials'),
  ('publicites.titre_debut', 'Des vidéos qui', 'Videos that'),
  ('publicites.titre_mot_cle', 'donnent envie', 'make you want more'),
  ('publicites.introduction', 'Spots publicitaires que j''ai imaginés, tournés et montés.', 'Commercials I came up with, shot and edited.'),
  ('publicites.lire', 'Lire la vidéo', 'Play the video'),
  ('chargement.sous_titre', 'Portfolio', 'Portfolio'),
  ('chargement.texte', 'Chargement du portfolio', 'Loading the portfolio')
on conflict (cle) do nothing;
