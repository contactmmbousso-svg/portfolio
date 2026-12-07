-- Deux nouvelles icônes pour les catégories de compétences (2026-12-07) :
-- « social » (Social media & community management) et « video » (Audiovisuel).
-- La liste doit rester identique à ICONES_CATEGORIE (src/lib/validations/schema-competences.ts).
alter table public.categories_competences drop constraint if exists categories_competences_icone_check;
alter table public.categories_competences
  add constraint categories_competences_icone_check
  check (icone in ('projet', 'coordination', 'communication', 'social', 'design', 'video'));
