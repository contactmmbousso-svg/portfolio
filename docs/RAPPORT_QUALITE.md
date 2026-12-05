# Rapport qualité — Étape 14

- **Date :** 2026-12-05
- **Version testée :** version de production (`npm run build` puis `npm run start`), en local. Refait sur l'adresse Vercel à l'étape 16 (section 5).
- **Outils :** Lighthouse 13.7.0 (Google), axe-core (le moteur d'accessibilité de Lighthouse, utilisé aussi sur les pages que Lighthouse ne couvre pas), tests automatiques de mise en page dans le navigateur.
- **Objectif du brief :** au moins 90 en accessibilité et en bonnes pratiques.

## 1. Scores Lighthouse (après corrections)

| Page | Appareil | Accessibilité | Bonnes pratiques | SEO | Performance* |
|------|----------|:---:|:---:|:---:|:---:|
| Accueil `/fr` | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | 98 / 100 |
| Accueil anglais `/en` | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | 98 / 100 |
| Détail d'un projet | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | 98 / 100 |
| Parcours (salle de cinéma) | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | 84 / 83 |
| Connexion Admin | mobile / ordinateur | 100 / 100 | 100 / 100 | 50 / 50** | 98 / 100 |

\* Performance mesurée lors du premier passage, ordinateur au repos. Ce score varie beaucoup sur un ordinateur occupé (de 98 à 71 pour la même page d'accueil lors d'un passage suivant) : il sera remesuré sur Vercel.
\*\* Voulu : la page de connexion est **interdite aux moteurs de recherche** (`noindex`), Lighthouse le compte comme une erreur SEO.

**Page 404 :** Lighthouse refuse de noter une page qui renvoie le code 404. Elle a été vérifiée avec axe : aucune erreur WCAG.

## 2. Téléphone, tablette, ordinateur

Pages testées : accueil FR et EN, détail d'un projet, Parcours, 404, et les 14 pages de l'Admin, en **375 px** (téléphone), **768 px** (tablette) et **1280 px** (ordinateur).

| Vérification | Résultat |
|---|---|
| Débordement horizontal (la page « déborde » sur le côté) | Aucun, sur toutes les pages et toutes les tailles |
| Zones cliquables trop petites (moins de 24 px) | Aucune gênante : seules les cases à cocher (20 px) et boutons radio (16 px), dont l'étiquette est aussi cliquable, et l'adresse e-mail (21 px de haut, bien espacée) — conformes à la règle WCAG 2.5.8 |
| Accessibilité des pages Admin (axe, WCAG 2.2 AA) | 14 pages sur 14 sans erreur |
| Contraste en **mode sombre** (axe) | 3 problèmes trouvés → corrigés (voir ci-dessous) |

## 3. Anomalies trouvées et corrigées

| # | Anomalie | Correction |
|---|----------|------------|
| 1 | **Page 404 de l'Admin** : une adresse inconnue (`/admin/nimporte-quoi`, `/admin/projets/999999`) affichait la page brute de Next.js, en anglais, sans le design ni le menu | Nouvelle page `src/app/admin/(protege)/not-found.tsx` : en français, avec le menu de l'Admin et un bouton « Retour au tableau de bord » |
| 2 | **Rouge d'erreur illisible en mode sombre** : #DC2626 sur fond noir = contraste 3,7 (minimum 4,5) pour les messages d'erreur des formulaires et les boutons « Supprimer » | Décision validée par Mame Bousso : en mode sombre, textes d'erreur en **#F87171** (contraste 6,5) ; ajouté dans REGLES_DESIGN.md |
| 3 | **Boutons rouges en mode sombre** : texte #F5F5F4 sur #DC2626 = 4,42 | Texte blanc #FFFFFF (4,8) |
| 4 | **Aperçu du module Apparence en mode sombre** : fond noir au lieu de blanc, texte presque invisible (contraste 1,1) | L'aperçu garde toujours le fond blanc du mode clair (variable `--fond-clair`) |
| 5 | **Textes plus petits que la règle** (14 px) : 17 pastilles à 12 px et les initiales des mois à 11,2 px | Décision validée par Mame Bousso : nouvelle taille **« étiquette » 12 px** réservée aux pastilles courtes (classe `text-etiquette`, ajoutée dans REGLES_DESIGN.md) ; initiales des mois passées à 12 px |

Après corrections : contrastes conformes en mode sombre sur toutes les pages testées, scores Lighthouse inchangés en mode clair (100 partout).

## 4. Remarques sans correction

- **Lien « Aller au contenu »** signalé par axe (règle `region`, simple bonne pratique) : c'est le lien d'évitement pour le clavier, il est volontairement placé avant le contenu et sa cible existe. Lighthouse ne le compte pas.
- **Performance de la page Parcours (≈ 84)** : la salle de cinéma demande plus de calculs au chargement que les autres pages. À remesurer sur Vercel ; à optimiser seulement si le score y reste sous 90.

## 5. Scores sur le site en ligne (étape 16)

Adresse : **https://mamebousso.vercel.app** — 2026-12-05, Lighthouse 13.7.0.

| Page | Appareil | Accessibilité | Bonnes pratiques | SEO | Performance |
|------|----------|:---:|:---:|:---:|:---:|
| Accueil `/fr` | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | 96 / 100 |
| Accueil anglais `/en` | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | 98 / 100 |
| Détail d'un projet | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | 99 / 100 |
| Parcours (salle de cinéma) | mobile / ordinateur | 100 / 100 | 100 / 100 | 100 / 100 | **83** / 99 |
| Connexion Admin | mobile / ordinateur | 100 / 100 | 100 / 100 | 50 / 50* | 98 / 100 |

\* Voulu : page de connexion interdite aux moteurs de recherche (`noindex`).

- Objectif du brief atteint partout (≥ 90 en accessibilité et bonnes pratiques).
- **Parcours sur mobile (83)** : l'affichage est rapide (premier contenu en 1,1 s, aucun décalage), mais le téléphone simulé reste occupé 640 ms à préparer les animations de la salle de cinéma (« Total Blocking Time ») avant de répondre aux gestes. Optimisation possible plus tard (tâche à part).
- Rapports complets de l'accueil gardés pour la soutenance : `docs/lighthouse/accueil-fr-mobile.html` et `docs/lighthouse/accueil-fr-ordinateur.html` (à ouvrir dans un navigateur).

## 6. À faire par Mame Bousso

- [ ] **Relecture par un camarade** (demandée par le brief) : lui faire parcourir le site sur son téléphone et l'Admin, noter ses remarques ici, puis les corriger.
- [ ] Vérifier le site sur son propre téléphone (vrai appareil, pas seulement la simulation).
- [x] Étape 16 : relancer Lighthouse sur l'adresse Vercel et garder le rapport HTML pour la soutenance.
