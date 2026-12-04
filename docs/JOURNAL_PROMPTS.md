# Journal de prompts

> Obligatoire. Pour chaque étape importante : prompt initial, résultat obtenu, problème rencontré, prompt amélioré, résultat final, vérification.
> Livrable final : sélectionner les **10 meilleurs prompts** et **5 échecs analysés** (voir la fin du fichier).

---

## Modèle d'entrée (à copier)

### Étape N — Titre
- **Date :**
- **Prompt initial :**
  > …
- **Résultat obtenu :**
- **Problème rencontré :**
- **Prompt amélioré :**
  > …
- **Résultat final :**
- **Vérification (comment je l'ai testé) :**
- **Commit :** `hash` — message

---

## Entrées

### Étape 1 — Cadrage
- **Date :** 2026-12-04
- **Prompt initial :**
  > Analyse le document et fais-moi un retour.
- **Résultat obtenu :** analyse du cahier des charges : points forts, zones floues (méthode CREATE non définie, conflit entre couleurs figées dans Tailwind et module Apparence), pièges techniques (cache Next.js, RLS admin, inscriptions Supabase, pause du projet Supabase gratuit).
- **Problème rencontré :** —
- **Prompt amélioré :**
  > Je veux faire mon portfolio en suivant exactement ces méthodes, ce processus et cette stack technique, sans laisser aucun détail.
- **Résultat final :** modèles CADRAGE.md, REGLES_DESIGN.md et ce journal créés ; questions de cadrage posées.
- **Vérification :** fichiers présents, structure conforme aux sections 6.1, 8 et 9 du cahier des charges.
- **Commit :** (Git pas encore installé)

### Étape 1-2 — Analyse du dossier ref et brouillon de design
- **Date :** 2026-12-04
- **Prompt initial :**
  > Dans ref il y a coach, CV, photos, projets, inspirations (2 images + 2 liens). Rouge : j'aime la disposition et la lumière derrière, pas la couleur. Jaune : je veux ça en orange (mon logo est orange), fond blanc. Bachir : animations et superpositions. Blackbuur : orange, propreté, style. Inspire-toi de tout ça.
- **Résultat obtenu :** lecture du CV, des 40 photos et visite des 2 sites (polices, couleurs et bibliothèques d'animation relevées). CADRAGE.md rempli, REGLES_DESIGN.md rempli en brouillon.
- **Problème rencontré :** blackbuur.pro utilise en réalité un **jaune doré (#FFC61A) sur fond noir**, pas de l'orange ; le logo orange n'est pas dans ref, donc le code couleur exact manque.
- **Prompt amélioré :** (à venir après validation)
- **Résultat final :** brouillon à valider.
- **Vérification :** aucune case vide dans REGLES_DESIGN.md (sauf les ❓ en attente de décision).
- **Commit :** (dépôt pas encore créé)

### Étape 2-3 — Validation du design et règles du projet
- **Date :** 2026-12-04
- **Prompt initial :**
  > C'est parfait. Pas de logo pour l'instant : mets mon nom. Prends le portrait Sonatel pour l'instant. Belladone = notre équipe de 6, devenue une agence de communication digitale. Atelier coach : branding et identité de marque pour entrepreneurs et PME/PMI, en une journée. Mail affichable ; pour WhatsApp, prévoir l'espace avec 77 000 00 00. Titre validé.
- **Résultat obtenu :** CADRAGE.md complété, REGLES_DESIGN.md marqué validé (logo texte provisoire, polices alternatives pour l'Admin), REGLES_PROJET.md rédigé (stack, dossiers, conventions, sécurité, tables, interdits), CLAUDE.md et .gitignore créés.
- **Problème rencontré :** « tout ce qui est visible doit être modifiable » inclut aussi les titres de sections et les boutons → ajout d'une table `textes_sections`. Les couleurs doivent être modifiables → variables CSS au lieu de couleurs figées dans Tailwind.
- **Prompt amélioré :** —
- **Résultat final :** les deux fichiers de règles sont présents (vérification de l'étape 3, côté fichiers).
- **Vérification :** relecture des fichiers ; `ref/` et `.env*` exclus de Git dans `.gitignore`.
- **Commit :** `a153f73` — docs: cadrage, règles de design et règles du projet (étapes 1 à 3)
- **Problème rencontré à l'envoi :** `git push` lancé depuis le terminal de l'IA → « terminal prompts disabled » (impossible d'ouvrir la connexion GitHub). **Solution :** relancer dans mon propre Terminal, connexion GitHub dans le navigateur (Git Credential Manager), puis envoi réussi.
- **Vérification étape 3 :** dépôt public `contactmmbousso-svg/portfolio` créé, les deux fichiers de règles présents en ligne, `ref/` absent du dépôt.

---

## Sélection finale

### 10 meilleurs prompts
1.
2.
3.
4.
5.
6.
7.
8.
9.
10.

### 5 échecs analysés
| # | Prompt | Ce qui a échoué | Pourquoi | Correction |
|---|--------|-----------------|----------|------------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |
