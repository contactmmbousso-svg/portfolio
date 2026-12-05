# REGLES_PROJET.md

> Étape 3. Règles techniques du projet. L'IA doit lire ce fichier **et** REGLES_DESIGN.md avant chaque tâche.
> Statut : version 1 — 2026-12-04.

---

## 1. Stack technique retenue

| Domaine | Technologie | Rôle |
|---------|-------------|------|
| Framework | Next.js (App Router) + TypeScript (mode strict) | Pages publiques, espace admin, routes serveur |
| Style | Tailwind CSS | Mise en forme pilotée par REGLES_DESIGN.md |
| Composants | shadcn/ui (+ icônes Lucide) | Boutons, formulaires, tableaux, boîtes de dialogue |
| Base de données | Supabase (PostgreSQL) + RLS | Stockage de tout le contenu |
| Authentification | Supabase Auth (e-mail + mot de passe) | Connexion de l'unique administratrice |
| Stockage de fichiers | Supabase Storage | Photos, images de projets, logo, CV PDF, image de partage |
| Versionnement | Git + GitHub | Historique, lien avec Vercel |
| Hébergement | Vercel | Déploiement automatique |
| Outil de vibe coding | Claude Code | Génération du code par prompts |
| Tests | Lighthouse, tests manuels, Playwright (bonus) | Qualité, accessibilité, performance |

### Ajouts justifiés (le cahier des charges autorise une stack complétée si elle est justifiée)
| Ajout | Pourquoi |
|-------|----------|
| `@supabase/ssr` | Méthode officielle pour utiliser Supabase Auth avec Next.js (sessions dans les cookies, côté serveur) |
| `@supabase/supabase-js` | Bibliothèque officielle de Supabase (nécessaire à `@supabase/ssr`) ; utilisée seule, avec la clé publique, pour lire le contenu public et enregistrer les messages de contact (`src/lib/supabase/public.ts`) |
| `zod` + `react-hook-form` | Validation des formulaires **côté client et côté serveur** avec les mêmes règles (exigé par la section 7) ; c'est ce que shadcn/ui utilise pour ses formulaires. Formulaire de contact : seul `zod` est installé (schéma partagé `src/lib/schema-contact.ts` + `useActionState`, méthode officielle Next.js 16) ; `react-hook-form` ne sera ajouté que si les formulaires de l'Admin en ont besoin. |
| *(aucune bibliothèque)* — bilingue | Méthode **intégrée à Next.js 16** (guide officiel « internationalization ») : adresses `/fr/...` et `/en/...`, dossier `src/app/[lang]`, `src/proxy.ts`, dictionnaires JSON dans `src/i18n/`. `next-intl` abandonné : dépendance en moins, compatible avec le cache de Next.js 16. |
| *(aucune bibliothèque)* — mode sombre | Méthode **officielle Next.js 16** (guide « preventing-flash-before-hydration ») : script dans `<head>` + `src/lib/theme.ts`. `next-themes` abandonné : il provoquait une erreur React 19 (« script tag while rendering »). |
| `motion` (ex-Framer Motion) | Animations discrètes inspirées de bachirjeeng.netlify.app, faites pour React, gèrent « réduire les animations » |
| `@dnd-kit` | Réordonner compétences, projets et liens par glisser-déposer dans l'Admin |
| `browser-image-compression` | Convertir et alléger les images en WebP < 300 Ko avant l'envoi |

Aucune autre dépendance ne peut être ajoutée sans être justifiée ici.

### Versions installées (étape 4)
- Next.js **16.5** (Turbopack, **Cache Components activé par défaut** : la mise en cache des pages doit être gérée avec soin pour que l'Admin mette le site à jour immédiatement), React 19.3, Tailwind CSS **v4** (configuration dans `src/app/globals.css`, il n'y a plus de `tailwind.config`).
- shadcn/ui 4 (style `radix-nova`, base Radix), qui installe aussi `cn` (fusion des classes, paquet officiel shadcn), `class-variance-authority`, `lucide-react`, `radix-ui` et `tw-animate-css`.
- `AGENTS.md` est généré par Next.js : avant d'écrire du code Next.js, lire le guide correspondant dans `node_modules/next/dist/docs/`, car cette version diffère des anciennes.

---

## 2. Structure des dossiers

```
/
├── REGLES_DESIGN.md          # règles de design (lire avant toute interface)
├── REGLES_PROJET.md          # ce fichier
├── CLAUDE.md                 # rappelle à Claude Code de lire les deux fichiers de règles
├── README.md                 # documentation finale
├── docs/                     # cadrage, journal de prompts, schéma BDD, rapports sécurité et Lighthouse
├── ref/                      # contenus sources personnels — JAMAIS envoyé sur GitHub
├── supabase/
│   └── migrations/           # scripts SQL (tables, RLS, buckets), numérotés
├── public/                   # fichiers statiques
└── src/
    ├── app/
    │   ├── globals.css           # thème (couleurs, polices, tailles)
    │   ├── [lang]/               # partie publique bilingue (/fr, /en)
    │   │   ├── layout.tsx
    │   │   ├── page.tsx          # accueil : toutes les sections
    │   │   ├── projets/[slug]/page.tsx
    │   │   └── not-found.tsx     # 404 personnalisée
    │   └── admin/
    │       ├── login/page.tsx
    │       └── (protege)/        # toutes les pages admin protégées
    │           ├── layout.tsx    # menu latéral + vérification de session
    │           ├── page.tsx      # tableau de bord
    │           ├── profil/  a-propos/  competences/  projets/  experiences/
    │           ├── contact/  cv/  apparence/  seo/  messages/  textes/  securite/
    ├── components/
    │   ├── ui/                   # composants shadcn/ui (générés)
    │   ├── public/               # sections du site public (Hero, APropos…)
    │   └── admin/                # composants de l'espace admin
    ├── lib/
    │   ├── supabase/             # client navigateur, client serveur, session
    │   ├── validations/          # schémas zod (un fichier par module)
    │   ├── data/                 # fonctions de lecture du contenu
    │   └── utils.ts
    ├── i18n/                     # langues + dictionnaires fr.json / en.json (textes fixes de l'interface)
    └── proxy.ts                  # (ex-« middleware ») langue dans l'adresse + protection de /admin
```

---

## 3. Conventions de code

- **Langue** : noms de tables, colonnes, dossiers de pages et commentaires **en français** ; mots-clés techniques imposés par les outils en anglais.
- **Fichiers** : composants en `PascalCase.tsx` (`CarteProjet.tsx`), autres fichiers en `kebab-case.ts` (`schema-projet.ts`).
- **Composants** : un composant par fichier ; Server Components par défaut, `"use client"` seulement si nécessaire (formulaire, animation, interaction).
- **Écritures en base** : uniquement via des **Server Actions** placées dans un fichier `actions.ts` à côté de la page admin concernée.
- **Après chaque écriture** dans l'Admin : appeler `revalidatePath()` sur les pages publiques concernées, pour que le site se mette à jour **immédiatement** (indispensable pour la démonstration en direct).
- **Couleurs** : jamais de code couleur dans un composant ; uniquement les classes du thème défini dans `src/app/globals.css` (`bg-primary`, `text-lien`, `bg-muted`, `text-erreur`…). Le module Apparence remplacera les variables (`--orange`, `--encre`…) par les valeurs de la table `apparence`.
- **Typographie** : classes `text-h1`, `text-h2`, `text-h3`, `text-corps`, `text-petit`, `font-heading` ; conteneur de page = classe `conteneur` (1200 px max) ; paragraphes longs = `texte-lisible` (70 caractères).
- **Classes** : toujours importer `cn` depuis `@/lib/utils` (version configurée avec nos tailles de texte), jamais depuis `"cn"` directement.
- **Encodage** : tous les fichiers sont en UTF-8. Ne jamais réécrire un fichier avec un script PowerShell 5.1 sans forcer l'UTF-8 (sinon les accents deviennent « Ã© »).
- **Espacements** : unité de base 8 px. Avec Tailwind (1 unité = 4 px), on n'utilise que des valeurs **paires** pour les marges et espacements (`p-2`, `gap-4`, `py-16`, `mt-24`…).
- **Textes** : jamais de texte de contenu écrit en dur ; il vient de la base (FR et EN).
- **TypeScript** : pas de `any` ; types générés depuis Supabase.
- **Commits** : un commit par étape validée, message clair au format `type: description` en français (`feat: section Hero`, `fix: contraste du bouton`, `docs: journal étape 6`).

---

## 4. Règles de sécurité

1. **Aucun secret** dans le code, dans un prompt ou sur GitHub : clés dans `.env.local` (ignoré par Git) et dans les réglages Vercel. Un fichier `.env.example` liste les noms des variables, **sans les valeurs**.
2. Seules les clés **publiques** de Supabase (`NEXT_PUBLIC_SUPABASE_URL`, clé `anon`/publishable) peuvent aller dans le navigateur. La clé `service_role` n'est **jamais** utilisée côté navigateur ; idéalement, elle n'est pas utilisée du tout.
3. **Un seul compte administrateur**. Les **inscriptions publiques sont désactivées** dans Supabase Auth.
4. **RLS activée sur toutes les tables**. L'écriture est autorisée seulement si l'utilisateur connecté est l'administratrice (fonction SQL `est_admin()` qui vérifie son identifiant), pas simplement « connecté ».
5. **Toutes les routes `/admin`** (sauf `/admin/login`) sont protégées par `src/proxy.ts` **et** revérifiées côté serveur dans le layout et dans chaque Server Action.
6. **Validation des saisies** avec zod côté formulaire **et** côté serveur.
7. **Fichiers** : images limitées à JPG, PNG et WebP, et à 2 Mo avant compression ; CV limité au PDF, 5 Mo. Le type est vérifié côté serveur, et les buckets Storage ont leurs propres règles (lecture publique, écriture admin).
8. **Formulaire de contact** : champ piège invisible (*honeypot*), délai minimal avant envoi et limite du nombre d'envois. Le public peut **insérer** un message, jamais le **lire**.
9. **Messages d'erreur** : génériques pour le visiteur (« Une erreur est survenue ») ; aucun détail technique, SQL ou chemin de fichier.
10. **Données personnelles** : la date de naissance et le numéro de téléphone du CV ne sont **jamais** affichés ; le dossier `ref/` n'est jamais envoyé sur GitHub ; aucune photo de groupe sans l'accord des personnes.
11. Les tests de sécurité se font **uniquement sur ce projet**.

---

## 5. Modèle de données et règles de gestion du contenu

Tous les textes visibles existent en deux colonnes : `_fr` et `_en`.
Schéma détaillé (tables ajoutées, règles RLS, buckets) : `docs/SCHEMA_BDD.md` et `supabase/migrations/` (étape 8).

| Table | Contenu |
|-------|---------|
| `profil` (1 ligne) | nom, titre_fr/en, accroche_fr/en, photo_url, a_propos_fr/en, centres_interet_fr/en, email, whatsapp, cv_url, logo_url, disponibilite_fr/en, localisation |
| `competences` | nom_fr/en, categorie_fr/en, niveau (1 à 5), icone, ordre |
| `projets` | slug, titre_fr/en, description_courte_fr/en, description_longue_fr/en, image_couverture_url, images (liste), technologies (liste), role_fr/en, lien_demo, lien_code, publie (oui/non), mis_en_avant, ordre |
| `experiences` | intitule_fr/en, organisation, lieu, date_debut, date_fin (vide = en cours), description_fr/en, type (`experience` / `formation`), ordre |
| `liens_sociaux` | reseau, url, ordre |
| `chiffres_cles` | valeur, libelle_fr/en, ordre (compteurs animés, ex. « 2e prix hackathon ») |
| `messages` | nom, email, message, date, lu (oui/non) |
| `apparence` (1 ligne) | couleur_principale, couleur_secondaire, couleur_accent, police_titres, police_texte (choix limités à REGLES_DESIGN.md), mode_sombre_actif |
| `seo` (1 ligne) | titre_site_fr/en, description_fr/en, image_partage_url |
| `textes_sections` | cle (ex. `hero.bouton_projets`), texte_fr, texte_en — titres et boutons des sections, pour que **tout ce qui est visible** soit modifiable |

### Règles de gestion
- Seule l'administratrice connectée peut créer, modifier ou supprimer du contenu.
- Le public ne lit que ce qui est publié ; un projet masqué n'apparaît **jamais** (ni dans la liste, ni via son adresse directe).
- Toute suppression demande une **confirmation** (boîte de dialogue).
- Les champs obligatoires sont validés côté formulaire **et** côté serveur.
- Chaque module admin affiche un message de succès ou d'erreur après chaque action.
- Les couleurs et polices choisies dans l'Admin sont limitées aux valeurs autorisées par REGLES_DESIGN.md.
- Critère de réussite : **si un contenu est visible sur le site, il doit pouvoir être changé depuis l'Admin sans modifier une seule ligne de code.**

---

## 6. Interdits

L'IA n'a PAS le droit de :
- modifier un autre module que celui demandé dans le prompt ;
- supprimer un fichier, une table ou des données sans confirmation explicite ;
- écrire un secret (clé, mot de passe) dans le code, un commit ou un message ;
- désactiver la RLS ou ouvrir une table en écriture au public ;
- ajouter une dépendance non listée en section 1 sans la justifier ici ;
- écrire du contenu ou une couleur en dur ;
- faire « tout le portfolio » en une seule fois : **un prompt = une tâche** ;
- terminer une tâche sans expliquer ce qui a changé et **comment le tester**.
