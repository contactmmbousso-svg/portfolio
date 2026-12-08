-- =====================================================================
-- Migration 8 — Quatre logos de plus dans le classeur « Logos » (2026-12-08)
-- Images dans public/creations/ ; modifiables ensuite dans Admin › Créations et publicités.
-- « where not exists » : relancer ce fichier n'ajoute pas de doublon.
-- =====================================================================

insert into public.creations (categorie, titre_fr, titre_en, client_fr, client_en, image_url, ordre)
select v.categorie, v.titre_fr, v.titre_en, v.client_fr, v.client_en, v.image_url, v.ordre
from (values
  ('logo', 'IKIGAÏ Market', 'IKIGAÏ Market', 'Logo · 2 versions', 'Logo · 2 versions', '/creations/logo-ikigai-market.webp', 13),
  ('logo', 'Roots & Co', 'Roots & Co', 'Logo · 4 déclinaisons', 'Logo · 4 variations', '/creations/logo-roots-and-co.webp', 14),
  ('logo', 'Panda Pack', 'Panda Pack', 'Logo', 'Logo', '/creations/logo-panda-pack.webp', 15),
  ('logo', 'Drepa''Help', 'Drepa''Help', 'Logo', 'Logo', '/creations/logo-drepa-help.webp', 16)
) as v (categorie, titre_fr, titre_en, client_fr, client_en, image_url, ordre)
where not exists (select 1 from public.creations c where c.image_url = v.image_url);
