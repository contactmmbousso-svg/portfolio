-- =====================================================================
-- Migration 9 — Logo African Skin & Hair dans le classeur « Logos » (2026-12-08)
-- La signature « baay art » visible sur l'image est l'ancien logo de Mame Bousso (confirmé par elle).
-- « where not exists » : relancer ce fichier n'ajoute pas de doublon.
-- =====================================================================

insert into public.creations (categorie, titre_fr, titre_en, client_fr, client_en, image_url, ordre)
select 'logo', 'African Skin & Hair', 'African Skin & Hair', 'Logo', 'Logo', '/creations/logo-african-skin-hair.webp', 17
where not exists (select 1 from public.creations where image_url = '/creations/logo-african-skin-hair.webp');
