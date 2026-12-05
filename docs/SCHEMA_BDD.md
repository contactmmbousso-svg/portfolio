# Schéma de la base de données (étape 8)

> Proposition à **relire et corriger avant de l'appliquer** (règle du brief, étape 8).
> Scripts SQL : `supabase/migrations/` (à exécuter dans l'ordre 1 → 2 → 3).
> Statut : validé et appliqué dans le projet Supabase « portfolio » (organisation « Mame Bousso », offre gratuite, région Europe de l'Ouest) — 2026-12-05.

## Vocabulaire
- **Table** : un tableau, comme une feuille Excel. Chaque **ligne** est un élément (un projet, une compétence…), chaque **colonne** une information (titre, image…).
- **Clé étrangère** : une colonne qui pointe vers une ligne d'une autre table (ex. une photo « appartient » à un projet). Si on supprime le projet, ses photos partent avec (`on delete cascade`).
- **Contrainte (`check`)** : une règle que la base vérifie elle-même (ex. une couleur doit ressembler à `#F97316`). Même si quelqu'un contourne le site, la base refuse les valeurs fausses.
- **RLS (Row Level Security, sécurité par ligne)** : pour chaque table, des règles qui disent **qui peut lire** et **qui peut écrire**. Sans règle, tout est refusé.
- **Bucket** : un dossier en ligne de Supabase Storage pour ranger les fichiers (photos, CV).

## Les tables

Toutes les colonnes de texte visible existent en `_fr` et `_en`. Les colonnes `ordre` servent à réordonner les éléments dans l'Admin.

| Table | Lignes | Contenu | Section du site |
|-------|--------|---------|-----------------|
| `administratrice` | 1 | identifiant du seul compte admin | — (invisible) |
| `profil` | 1 | prénom, nom, nom du logo, titre, accroche, disponibilité, localisation, photo (+ détourée oui/non, texte alternatif), texte « à propos », langues parlées, e-mail, WhatsApp, CV, logo | Hero, À propos, Contact, pied de page |
| `cartes_hero` | plusieurs | icône, sur-titre, texte | cartes qui flottent autour de la photo |
| `chiffres_cles` | plusieurs | valeur, suffixe (« e », « nd »), libellé | compteurs animés |
| `atouts` | plusieurs | titre, texte | « Ce que j'apporte » |
| `centres_interet` | plusieurs | icône, texte | « En dehors du travail » |
| `categories_competences` | plusieurs | icône, titre, texte | les 4 cartes de compétences |
| `competences` | plusieurs | catégorie, nom, niveau (1 à 5, facultatif) | pastilles ; **sans catégorie = outil** du bandeau qui défile |
| `projets` | plusieurs | slug (adresse), titre, catégorie, description courte, contexte, étapes, résultat, rôle, année, technologies, image de couverture, liens démo/code, **publié oui/non**, mis en avant, ordre | cartes Projets + page de détail |
| `images_projets` | plusieurs | projet, image, texte alternatif | galerie d'un projet |
| `experiences` | plusieurs | type (expérience / formation / événement), intitulé, organisation, lieu, dates (AAAA-MM), description | détails des années du Parcours |
| `annees_parcours` | plusieurs | année, titre du chapitre | chapitres de la salle de cinéma |
| `scenes_parcours` | plusieurs | année, dates, titre, récit | scènes d'une année |
| `images_scenes` | plusieurs | scène, image, texte alternatif | photos projetées |
| `liens_sociaux` | plusieurs | réseau, adresse (https) | Contact, pied de page |
| `messages` | plusieurs | nom, e-mail, message, date, lu oui/non | formulaire de contact → Admin |
| `apparence` | 1 | couleurs (#RRGGBB), police des titres (Bricolage Grotesque ou Sora), police du texte (DM Sans ou Inter), mode sombre actif | thème du site |
| `seo` | 1 | titre du site, description, image de partage | onglet du navigateur, partage sur les réseaux |
| `textes_sections` | plusieurs | clé (ex. `hero.bouton_projets`), texte | titres, sur-titres et boutons de toutes les sections |

### Liens entre les tables
```mermaid
erDiagram
  categories_competences ||--o{ competences : "contient"
  projets ||--o{ images_projets : "galerie"
  annees_parcours ||--o{ scenes_parcours : "scènes"
  scenes_parcours ||--o{ images_scenes : "photos"
```

## Qui a le droit de faire quoi (RLS)

| Table | Visiteur (public) | Administratrice |
|-------|-------------------|-----------------|
| Tout le contenu (profil, compétences, parcours, réseaux, apparence, seo, textes…) | lire | lire, ajouter, modifier, supprimer |
| `projets`, `images_projets` | lire **seulement les projets publiés** | tout, y compris les projets masqués |
| `messages` | **envoyer** un message (jamais lire) | lire, marquer comme lu, supprimer |
| `administratrice` | rien | rien depuis le site (seule la fonction `est_admin()` la consulte) |
| Fichiers (`images`, `documents`) | voir un fichier par son adresse (pas lister) | envoyer, remplacer, supprimer |

- La fonction **`est_admin()`** vérifie que la personne connectée est **l'administratrice**, pas seulement « quelqu'un de connecté » (règle de sécurité n°4).
- Les inscriptions publiques seront désactivées dans Supabase Auth (étape 10) : de toute façon, un compte qui ne figure pas dans `administratrice` ne peut rien modifier.
- Fichiers : `images` accepte JPG, PNG, WebP jusqu'à 2 Mo ; `documents` accepte uniquement le PDF jusqu'à 5 Mo (règle n°7). Supabase refuse lui-même les autres fichiers.

## Écarts avec le modèle de REGLES_PROJET.md (section 5)
1. **Tables ajoutées** pour que tout ce qui est déjà visible soit modifiable : `cartes_hero`, `atouts`, `centres_interet`, `categories_competences`, `images_projets`, `annees_parcours`, `scenes_parcours`, `images_scenes`, et `administratrice` (pour `est_admin()`).
2. **`projets`** : la « description longue » est découpée en `contexte`, `etapes` et `resultat`, comme sur la page de détail ; ajout de `categorie`, `annee` et des textes alternatifs.
3. **`centres_interet`** devient une table (avec icône) au lieu d'une colonne du profil.
4. **Dates** des expériences et des scènes au format texte `AAAA-MM` (ou `AAAA` seul), car certains mois ne sont pas connus (soutenance, remise des diplômes).

## Points à valider par Mame Bousso
- [ ] La liste des tables te convient-elle ? Manque-t-il une information que tu veux pouvoir changer depuis l'Admin ?
- [ ] Les icônes sont limitées à celles déjà dessinées sur le site (ex. `briefcase`, `trophy`, `badge` pour le Hero). Une nouvelle icône demandera une petite modification du code : d'accord ?
- [ ] Couleurs de l'Admin : au format `#RRGGBB`. Le contraste sera vérifié dans le module Apparence (étape 12).

## Comment appliquer (après validation)
1. Sur supabase.com, ouvrir le projet (ou en créer un : région la plus proche, mot de passe de base gardé dans un gestionnaire de mots de passe, **jamais** dans le code).
2. Menu **SQL Editor** → **New query** → coller le fichier 1 → **Run**. Recommencer avec le fichier 2, puis le fichier 3.
3. Vérifier : **Table Editor** affiche les 19 tables, chacune marquée « RLS enabled » ; **Storage** affiche les buckets `images` et `documents`.
