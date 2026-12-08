-- =====================================================================
-- Migration 7 — Créations rangées en classeurs (2026-12-08)
-- Textes des classeurs (modifiables dans Admin › Textes des sections) et nouvelle phrase d'introduction.
-- Le filtre « Tout » n'est plus affiché : sa ligne reste en base mais n'est plus utilisée.
-- =====================================================================

insert into public.textes_sections (cle, texte_fr, texte_en) values
  ('creations.visuels', 'visuels', 'visuals'),
  ('creations.ouvrir', 'Ouvrir le classeur', 'Open the folder'),
  ('creations.refermer', 'Refermer le classeur', 'Close the folder')
on conflict (cle) do nothing;

-- Nouvelle introduction, seulement si l'ancienne n'a pas été modifiée entre-temps
update public.textes_sections
set texte_fr = 'Affiches, logos, brochures et supports imprimés que j''ai conçus moi-même. Ouvrez un classeur pour découvrir les visuels.',
    texte_en = 'Posters, logos, brochures and print materials I designed myself. Open a folder to see the visuals.'
where cle = 'creations.introduction'
  and texte_fr = 'Affiches, logos, brochures et supports imprimés que j''ai conçus moi-même. Cliquez sur une image pour l''agrandir.';
