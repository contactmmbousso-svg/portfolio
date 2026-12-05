-- =====================================================================
-- Migration 1 — Tables du portfolio (étape 8)
-- À exécuter dans Supabase : SQL Editor > New query > coller > Run.
-- Règle : chaque texte visible existe en deux colonnes, _fr et _en.
-- Les tables « 1 ligne » (profil, apparence, seo) ont un id forcé à 1.
-- =====================================================================

-- ---------- Administratrice ----------
-- Un seul compte a le droit de modifier le site. Son identifiant (créé à l'étape 10
-- dans Supabase Auth) sera ajouté ici. Personne ne peut lire cette table depuis le site.
create table public.administratrice (
  user_id uuid primary key references auth.users (id) on delete cascade,
  cree_le timestamptz not null default now()
);

-- ---------- Profil et Hero (1 ligne) ----------
create table public.profil (
  id smallint primary key default 1 check (id = 1),
  prenom text not null,
  nom text not null,
  nom_logo text not null,
  titre_fr text not null,
  titre_en text not null,
  accroche_fr text not null,
  accroche_en text not null,
  disponible boolean not null default true,
  disponibilite_fr text not null default '',
  disponibilite_en text not null default '',
  localisation_fr text not null default '',
  localisation_en text not null default '',
  photo_url text,
  photo_detouree boolean not null default false,
  alt_photo_fr text not null default '',
  alt_photo_en text not null default '',
  -- À propos : paragraphes séparés par une ligne vide
  a_propos_fr text not null default '',
  a_propos_en text not null default '',
  langues_fr text[] not null default '{}',
  langues_en text[] not null default '{}',
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  whatsapp text not null default '',
  cv_url text,
  logo_url text
);

-- Petites cartes qui flottent autour de la photo du Hero
create table public.cartes_hero (
  id bigint generated always as identity primary key,
  icone text not null check (icone in ('briefcase', 'trophy', 'badge')),
  sur_titre_fr text not null,
  sur_titre_en text not null,
  texte_fr text not null,
  texte_en text not null,
  ordre integer not null default 0
);

-- ---------- À propos ----------
create table public.chiffres_cles (
  id bigint generated always as identity primary key,
  valeur integer not null check (valeur >= 0),
  suffixe_fr text not null default '',
  suffixe_en text not null default '',
  libelle_fr text not null,
  libelle_en text not null,
  ordre integer not null default 0
);

create table public.atouts (
  id bigint generated always as identity primary key,
  titre_fr text not null,
  titre_en text not null,
  texte_fr text not null,
  texte_en text not null,
  ordre integer not null default 0
);

create table public.centres_interet (
  id bigint generated always as identity primary key,
  icone text not null check (icone in ('lecture', 'voyage', 'sport')),
  texte_fr text not null,
  texte_en text not null,
  ordre integer not null default 0
);

-- ---------- Compétences ----------
create table public.categories_competences (
  id bigint generated always as identity primary key,
  icone text not null check (icone in ('projet', 'coordination', 'communication', 'design')),
  titre_fr text not null,
  titre_en text not null,
  texte_fr text not null default '',
  texte_en text not null default '',
  ordre integer not null default 0
);

-- Une compétence sans catégorie (categorie_id vide) est un « outil » du bandeau qui défile
create table public.competences (
  id bigint generated always as identity primary key,
  categorie_id bigint references public.categories_competences (id) on delete cascade,
  nom_fr text not null,
  nom_en text not null,
  niveau smallint check (niveau between 1 and 5),
  ordre integer not null default 0
);
create index competences_categorie_idx on public.competences (categorie_id);

-- ---------- Projets ----------
create table public.projets (
  id bigint generated always as identity primary key,
  -- adresse de la page : lettres minuscules, chiffres et tirets (ex. ikigai-market)
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  titre_fr text not null,
  titre_en text not null,
  categorie_fr text not null default '',
  categorie_en text not null default '',
  description_courte_fr text not null,
  description_courte_en text not null,
  -- description longue = contexte + étapes + résultat (page de détail)
  contexte_fr text not null default '',
  contexte_en text not null default '',
  etapes_fr text[] not null default '{}',
  etapes_en text[] not null default '{}',
  resultat_fr text,
  resultat_en text,
  role_fr text,
  role_en text,
  annee text check (annee ~ '^\d{4}$'),
  technologies_fr text[] not null default '{}',
  technologies_en text[] not null default '{}',
  image_couverture_url text,
  alt_couverture_fr text not null default '',
  alt_couverture_en text not null default '',
  lien_demo text check (lien_demo ~ '^https://'),
  lien_code text check (lien_code ~ '^https://'),
  publie boolean not null default false,
  mis_en_avant boolean not null default false,
  ordre integer not null default 0
);

-- Galerie d'un projet (plusieurs photos)
create table public.images_projets (
  id bigint generated always as identity primary key,
  projet_id bigint not null references public.projets (id) on delete cascade,
  url text not null,
  alt_fr text not null,
  alt_en text not null,
  ordre integer not null default 0
);
create index images_projets_projet_idx on public.images_projets (projet_id);

-- ---------- Expériences et formations ----------
-- Dates au format AAAA-MM (ou AAAA si le mois n'est pas connu) ; date_fin vide = en cours
create table public.experiences (
  id bigint generated always as identity primary key,
  type text not null check (type in ('experience', 'formation')),
  intitule_fr text not null,
  intitule_en text not null,
  organisation text not null,
  lieu text not null default '',
  date_debut text not null check (date_debut ~ '^\d{4}(-(0[1-9]|1[0-2]))?$'),
  date_fin text check (date_fin ~ '^\d{4}(-(0[1-9]|1[0-2]))?$'),
  description_fr text not null default '',
  description_en text not null default '',
  ordre integer not null default 0
);

-- ---------- Parcours « salle de cinéma » ----------
-- Un chapitre = une année ; chaque année contient des scènes, chaque scène des photos
create table public.annees_parcours (
  id bigint generated always as identity primary key,
  annee text not null unique check (annee ~ '^\d{4}$'),
  titre_fr text not null,
  titre_en text not null
);

create table public.scenes_parcours (
  id bigint generated always as identity primary key,
  annee_id bigint not null references public.annees_parcours (id) on delete cascade,
  date_debut text check (date_debut ~ '^\d{4}(-(0[1-9]|1[0-2]))?$'),
  date_fin text check (date_fin ~ '^\d{4}(-(0[1-9]|1[0-2]))?$'),
  titre_fr text not null,
  titre_en text not null,
  recit_fr text not null,
  recit_en text not null,
  ordre integer not null default 0
);
create index scenes_parcours_annee_idx on public.scenes_parcours (annee_id);

create table public.images_scenes (
  id bigint generated always as identity primary key,
  scene_id bigint not null references public.scenes_parcours (id) on delete cascade,
  url text not null,
  alt_fr text not null,
  alt_en text not null,
  ordre integer not null default 0
);
create index images_scenes_scene_idx on public.images_scenes (scene_id);

-- ---------- Contact ----------
create table public.liens_sociaux (
  id bigint generated always as identity primary key,
  reseau text not null,
  url text not null check (url ~ '^https://'),
  ordre integer not null default 0
);

-- Messages du formulaire de contact (lisibles uniquement par l'administratrice)
create table public.messages (
  id bigint generated always as identity primary key,
  nom text not null check (char_length(nom) between 2 and 80),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message text not null check (char_length(message) between 10 and 2000),
  cree_le timestamptz not null default now(),
  lu boolean not null default false
);

-- ---------- Apparence (1 ligne) ----------
-- Couleurs au format #RRGGBB ; polices limitées à celles autorisées par REGLES_DESIGN.md
create table public.apparence (
  id smallint primary key default 1 check (id = 1),
  couleur_principale text not null default '#F97316' check (couleur_principale ~ '^#[0-9A-Fa-f]{6}$'),
  couleur_secondaire text not null default '#0F172A' check (couleur_secondaire ~ '^#[0-9A-Fa-f]{6}$'),
  couleur_accent text not null default '#C2410C' check (couleur_accent ~ '^#[0-9A-Fa-f]{6}$'),
  police_titres text not null default 'Bricolage Grotesque' check (police_titres in ('Bricolage Grotesque', 'Sora')),
  police_texte text not null default 'DM Sans' check (police_texte in ('DM Sans', 'Inter')),
  mode_sombre_actif boolean not null default true
);

-- ---------- Référencement (1 ligne) ----------
create table public.seo (
  id smallint primary key default 1 check (id = 1),
  titre_site_fr text not null,
  titre_site_en text not null,
  description_fr text not null,
  description_en text not null,
  image_partage_url text
);

-- ---------- Textes des sections ----------
-- Titres, sur-titres et boutons des sections (ex. cle = 'hero.bouton_projets'),
-- pour que tout ce qui est visible soit modifiable depuis l'Admin
create table public.textes_sections (
  cle text primary key check (cle ~ '^[a-z_]+(\.[a-z_]+)+$'),
  texte_fr text not null,
  texte_en text not null
);
