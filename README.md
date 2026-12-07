# Portfolio — Mame Bousso THIOUNE

Portfolio personnel bilingue (français / anglais), **entièrement modifiable depuis un espace Admin privé** : aucun contenu visible n'est écrit dans le code.

- **Site en ligne :** https://mamebousso.vercel.app
- **Espace Admin :** `/admin` (une seule administratrice, connexion par e-mail et mot de passe)
- **Méthode :** projet « Vibe Coding portfolio » d'Orange Digital Center (REF DIG SA8), réalisé pas à pas avec Claude Code, un prompt par tâche ; chaque étape est vérifiée puis commitée.

---

## 1. Ce que contient le site

**Partie publique** (`/fr` et `/en`) :

| Section | Contenu |
|---------|---------|
| Hero | Photo, nom, titre, accroche, disponibilité, boutons « Voir mes projets » et « Me contacter », téléchargement du CV (s'il est en ligne) |
| À propos | Présentation, chiffres clés animés, atouts, langues, centres d'intérêt |
| Compétences | Catégories de compétences et outils du quotidien |
| Projets | Cartes (image, titre, description, technologies, liens) et une page de détail par projet avec sa galerie |
| Parcours | Une « salle de cinéma » : chaque année est un chapitre, avec scènes et photos |
| Contact | Coordonnées, réseaux sociaux et formulaire protégé contre le spam |
| Page 404 | Page « introuvable » personnalisée, aussi dans l'Admin |

**En plus (bonus du brief) :** mode sombre, version anglaise, animations discrètes qui respectent le réglage « réduire les animations ».

## 2. Stack technique

| Outil | Rôle |
|-------|------|
| [Next.js 16](https://nextjs.org) (App Router) + TypeScript strict | Pages publiques, espace Admin, actions serveur |
| Tailwind CSS v4 + shadcn/ui + icônes Lucide | Mise en forme pilotée par `REGLES_DESIGN.md` |
| Supabase (PostgreSQL + RLS, Auth, Storage) | Contenu, connexion de l'administratrice, images et CV |
| zod | Validation des formulaires dans le navigateur **et** sur le serveur |
| motion, @dnd-kit, browser-image-compression | Animations, réorganisation par glisser-déposer, images allégées en WebP |
| Vercel | Hébergement, mise à jour automatique à chaque envoi sur GitHub |

Chaque ajout à la stack est justifié dans `REGLES_PROJET.md` (section 1).

## 3. Organisation du code

```
src/
├── app/[lang]/          partie publique bilingue (accueil, projets/[slug], parcours, 404)
├── app/admin/           connexion + pages protégées de l'Admin (une par module)
├── components/public/   sections du site
├── components/admin/    formulaires et listes de l'Admin
├── lib/data/            lecture du contenu (public : mis en cache ; Admin : vérifie l'administratrice)
├── lib/validations/     règles zod, une par module
├── lib/supabase/        connexions à Supabase (clé publique uniquement)
├── i18n/                langues et textes fixes de l'interface
└── proxy.ts             langue dans l'adresse + protection de /admin
supabase/                scripts SQL : tables, règles RLS, stockage, contenu de départ
docs/                    cadrage, schéma de la base, journal de prompts, rapports
```

## 4. Installer le projet sur son ordinateur

**Prérequis :** Node.js 20 ou plus récent, un compte Supabase (offre gratuite).

1. **Récupérer le code et installer les dépendances**
   ```bash
   git clone https://github.com/contactmmbousso-svg/portfolio.git
   cd portfolio
   npm install
   ```
2. **Préparer la base Supabase** : créer un projet, puis dans *SQL Editor* exécuter dans l'ordre les fichiers de `supabase/migrations/` (tables, règles RLS, stockage, type « événement »), puis `supabase/donnees-initiales.sql` (contenu de départ).
3. **Créer le compte de l'administratrice** : *Authentication › Users › Add user* (e-mail + mot de passe), puis ajouter son identifiant dans la table `administratrice` (`insert into public.administratrice (user_id) values ('<identifiant>');`). Ensuite, **désactiver les inscriptions publiques** (*Authentication › Sign In / Providers*).
4. **Renseigner les variables d'environnement** : copier `.env.example` en `.env.local` et remplir les deux valeurs (*Project Settings › API Keys*) :
   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   ```
   Seule la clé **publique** (« publishable ») est utilisée. La clé secrète `service_role` ne doit **jamais** être ajoutée au projet.
5. **Lancer le site**
   ```bash
   npm run dev
   ```
   Site : http://localhost:3000 — Admin : http://localhost:3000/admin

| Commande | Effet |
|----------|-------|
| `npm run dev` | Version de développement (se recharge à chaque modification) |
| `npm run build` puis `npm run start` | Version de production, comme sur Vercel |
| `npm run lint` | Vérifie la qualité du code |

**Mise en ligne :** importer le dépôt dans Vercel, ajouter les deux mêmes variables, puis indiquer l'adresse du site dans Supabase (*Authentication › URL Configuration › Site URL*).

## 5. Utiliser l'Admin

Se connecter sur `/admin/login`. Chaque enregistrement met le site public à jour **immédiatement** ; chaque suppression demande une confirmation. Tous les textes existent en français et en anglais.

| Module | Ce qu'on y modifie |
|--------|--------------------|
| Tableau de bord | Vue d'ensemble, derniers messages, raccourcis |
| Messages | Messages du formulaire de contact : lire, marquer lu / non lu, répondre par e-mail, supprimer |
| Profil et Hero | Nom, titre, accroche, photo, disponibilité, cartes du Hero |
| À propos | Présentation, chiffres clés, atouts, langues, centres d'intérêt |
| Compétences | Catégories, compétences et outils (glisser-déposer pour l'ordre) |
| Projets | Ajouter, modifier, masquer, réordonner les projets et leurs photos |
| Expériences et parcours | Expériences, formations et chapitres de la salle de cinéma |
| Contact et réseaux | E-mail, WhatsApp (facultatif : masqué s'il est vide), localisation, réseaux sociaux |
| CV | Envoyer ou retirer le CV en PDF (5 Mo maximum) |
| Textes des sections | Titres, boutons et petits textes du site |
| Apparence | Couleurs et polices (choix limités à la charte), logo, mode sombre |
| SEO | Titre, description et image de partage (1200 × 630 px conseillé) |
| Sécurité | Changer le mot de passe, déconnecter tous les appareils, bilan de sécurité |

**Images :** JPG, PNG ou WebP, 2 Mo maximum ; elles sont converties et allégées automatiquement avant l'envoi.

## 6. Sécurité

- Aucun secret dans le code ni sur GitHub : les clés sont dans `.env.local` (ignoré par Git) et dans les réglages Vercel.
- **RLS** sur toutes les tables : le public lit seulement ce qui est publié ; seule l'administratrice (fonction `est_admin()`) peut écrire. Le public peut envoyer un message, jamais le lire.
- Admin protégé deux fois : par `src/proxy.ts`, puis par une revérification serveur dans chaque page et chaque action.
- Formulaires validés dans le navigateur et sur le serveur ; fichiers vérifiés par leur contenu réel, pas par leur nom.
- Formulaire de contact protégé : champ piège invisible, délai minimal, nombre d'envois limité.
- En-têtes de sécurité sur toutes les pages (affichage dans un cadre interdit, HTTPS obligatoire…).

Détails et tests : `docs/RAPPORT_SECURITE.md`.

## 7. Documentation du projet

| Fichier | Contenu |
|---------|---------|
| `REGLES_DESIGN.md` | Identité visuelle : couleurs, polices, tailles, composants, interdits |
| `REGLES_PROJET.md` | Règles techniques : stack, dossiers, conventions, sécurité, gestion du contenu |
| `docs/CADRAGE.md` | Public visé, objectifs, sections et contenus |
| `docs/SCHEMA_BDD.md` | Schéma de la base de données et règles d'accès |
| `docs/JOURNAL_PROMPTS.md` | Journal des prompts, étape par étape |
| `docs/RAPPORT_SECURITE.md` | Tests de sécurité (en local puis en ligne) |
| `docs/RAPPORT_QUALITE.md` | Lighthouse, responsive, accessibilité ; rapports complets dans `docs/lighthouse/` |

## 8. Autrice

**Mame Bousso THIOUNE** — Chargée de projet & coordination · Référente Digital, Dakar.
Contact : via le formulaire du site ou [LinkedIn](https://www.linkedin.com/in/mame-bousso-thioune-519413352).
