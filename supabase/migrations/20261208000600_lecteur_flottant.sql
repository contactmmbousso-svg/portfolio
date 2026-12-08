-- =====================================================================
-- Migration 11 — Petit lecteur flottant des publicités (2026-12-08)
-- Boutons du petit lecteur qui reste à l'écran pendant le défilement (lus par les lecteurs d'écran),
-- modifiables dans Admin › Textes des sections.
-- =====================================================================

insert into public.textes_sections (cle, texte_fr, texte_en) values
  ('publicites.pause', 'Mettre la vidéo en pause', 'Pause the video'),
  ('publicites.reprendre', 'Reprendre la vidéo', 'Resume the video'),
  ('publicites.agrandir', 'Agrandir la vidéo', 'Enlarge the video')
on conflict (cle) do nothing;
