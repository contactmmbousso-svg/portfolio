-- =====================================================================
-- Migration 10 — Vidéo agrandie dans la section « Publicités » (2026-12-08)
-- Texte du bouton qui ferme la vidéo agrandie (lu par les lecteurs d'écran),
-- modifiable dans Admin › Textes des sections.
-- =====================================================================

insert into public.textes_sections (cle, texte_fr, texte_en) values
  ('publicites.fermer', 'Fermer la vidéo', 'Close the video')
on conflict (cle) do nothing;
