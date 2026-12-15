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

### Étape 4 — Initialiser le projet
- **Date :** 2026-12-04
- **Prompt initial :** (prompt type du cahier des charges)
  > Lis REGLES_PROJET.md et REGLES_DESIGN.md. Initialise un projet Next.js avec TypeScript, Tailwind CSS et shadcn/ui. Configure les couleurs et les polices de Tailwind exactement comme dans REGLES_DESIGN.md. Ne crée aucune page pour l'instant.
- **Résultat obtenu :** projet Next.js 16.5 + TypeScript + Tailwind v4 + shadcn/ui créé ; palette et polices (Bricolage Grotesque, DM Sans) configurées sous forme de variables CSS.
- **Problèmes rencontrés :**
  1. `create-next-app` refuse un dossier qui contient déjà des fichiers, et refuse un nom commençant par « _ » → projet créé dans un dossier temporaire `portfolio-init`, puis déplacé.
  2. Tailwind v4 n'a plus de fichier `tailwind.config` : les couleurs se configurent dans `globals.css` (`@theme`). Le prompt type du cahier des charges date d'avant ce changement.
  3. shadcn/ui crée ses propres couleurs grises par défaut (hors palette) → toutes remplacées par les couleurs de REGLES_DESIGN.md.
  4. Pour vérifier visuellement, il faut une page : une page **temporaire** de vérification du thème a été créée (à supprimer à l'étape 6).
- **Prompt amélioré :**
  > Lis REGLES_PROJET.md et REGLES_DESIGN.md. Initialise Next.js + TypeScript + Tailwind + shadcn/ui. Configure les couleurs et polices sous forme de **variables CSS** dans globals.css (Tailwind v4), pour que l'Admin puisse les changer plus tard. Remplace toutes les couleurs par défaut de shadcn par la palette. Crée seulement une page temporaire de vérification du thème.
- **Résultat final :** `npm run lint` et `npm run build` sans erreur ; site local sur http://localhost:3000.
- **Vérification :** mesurée dans le navigateur : titres en Bricolage Grotesque 800 (41 px sur mobile, 72 px sur ordinateur), texte en DM Sans 16 px, fond #FFFFFF, texte #0F172A, liens #C2410C ; mode sombre testé (fond #0B0B0C).
- **Commit :** voir l'historique (`feat: initialisation Next.js…`)

### Étape 5 — Structure et composants de base (méthode CREATE)
- **Date :** 2026-12-04
- **Méthode CREATE** (non définie dans le cahier des charges ; interprétation retenue : le cadre de prompt de Dave Birss) :
  - **C**haracter (rôle) : « Tu es développeur front-end Next.js 16, rigoureux sur l'accessibilité. »
  - **R**equest (demande) : « Crée la mise en page globale : navigation, pied de page, conteneur, boutons et cartes. »
  - **E**xamples (exemples) : barre fixe floutée et cartes superposées de bachirjeeng.netlify.app ; boutons pilule et propreté de blackbuur.pro.
  - **A**djustments (ajustements) : respecter REGLES_DESIGN.md (pilule 48 px, cartes arrondies à 24 px, encre/orange, texte encre sur orange), bilingue FR/EN et mode clair/sombre visibles en permanence, menu plein écran sur mobile.
  - **T**ype of output (format) : composants React dans `src/components/public/`, page temporaire de démonstration.
  - **E**xtras : « Lis d'abord les deux fichiers de règles et AGENTS.md ; ne touche à aucun autre module ; explique-moi comment tester. »
- **Résultat obtenu :** Navigation (barre fixe, menu mobile plein écran, FR/EN, clair/sombre, lien d'évitement « Aller au contenu »), PiedDePage (fond encre), Section (conteneur + espacements), Button personnalisé, CarteProjet, Pastille, Logo texte provisoire.
- **Problèmes rencontrés (échecs analysés) :**
  1. **`new Date()` interdit** dans une page pré-construite par Next.js 16 (année du copyright) → fonction mise en cache avec `"use cache"` + `cacheLife("days")`.
  2. **Texte invisible sur le bouton noir** : l'utilitaire `cn` prenait `text-corps` (taille) pour une couleur et supprimait la couleur du texte → `cn` configuré avec nos tailles dans `src/lib/utils.ts`.
  3. **Accents cassés** (« Ã© ») après un remplacement automatique avec PowerShell 5.1 (mauvais encodage) → fichiers réparés, règle d'encodage UTF-8 ajoutée dans REGLES_PROJET.md.
  4. **Erreur React 19 « script tag »** causée par `next-themes` → remplacé par la méthode officielle Next.js 16 (script dans `<head>`), sans bibliothèque.
  5. **Ancienne page gardée en mémoire** lors du changement de langue (contenu en double, caché) → le bouton FR/EN recharge entièrement la page.
  6. Lucide n'a plus de logos de marques → réseaux affichés en texte + flèche (règle de design complétée).
- **Décision :** bilingue fait avec la méthode intégrée à Next.js 16 au lieu de `next-intl` (dépendance en moins).
- **Résultat final :** `lint` et `build` sans erreur ; console du navigateur sans erreur ni avertissement.
- **Vérification :** testé dans le navigateur en mobile (375 px) et ordinateur (1280 px) : ouverture/fermeture du menu (bouton et touche Échap), passage FR → EN (`/en`, `lang="en"`, libellés traduits), mode sombre (fond #0B0B0C, pied #161616) conservé après rechargement, texte blanc sur le bouton noir, pied de page complet (réseaux, e-mail, WhatsApp provisoire, © 2026).
- **Commit :** voir l'historique (`feat: structure et composants de base…`)

### Étape 6 (section 1) — Palette orange et blanc + Hero
- **Date :** 2026-12-04
- **Prompt initial :**
  > Le orange et le orange foncé sous « Me contacter », c'est bien. Je ne veux pas plusieurs couleurs : le bleu de nuit seulement pour le footer, pas de rose clair en fond. Comme blackbuur (jaune et noir), mais orange et blanc seulement. Pour le header, prends le modèle que je t'avais envoyé : les écritures d'un côté et la photo détourée de l'autre.
- **Résultat obtenu :** règle d'usage des couleurs ajoutée dans REGLES_DESIGN.md (orange + blanc dominants, encre seulement dans le pied de page, pas de fond crème) ; bouton secondaire en contour orange ; composant `Section` avec fond blanc ou bande orange ; section Hero : textes à gauche (nom avec surlignage orange, titre, accroche, 2 boutons), photo à droite devant un grand cercle orange et un halo lumineux, 3 cartes d'information qui flottent.
- **Problème rencontré :** la photo n'est pas encore détourée (aucun outil de détourage disponible sur l'ordinateur) → photo provisoire affichée en arche ; un réglage `detouree` permettra de passer au rendu libre dès que le PNG transparent sera fourni. Un petit point blanc sur fond orange a été retiré (règle de contraste).
- **Prompt amélioré :**
  > Applique la règle « orange + blanc dominants, encre seulement dans le footer » à REGLES_DESIGN.md et aux composants existants. Puis crée la section Hero sur le modèle Hawra : textes à gauche, photo détourée à droite devant un cercle orange, cartes flottantes (inspiration Bachir). Sur mobile, textes au-dessus de la photo. Contenus provisoires tirés de CADRAGE.md, en FR et EN.
- **Résultat final :** `lint` et `build` sans erreur.
- **Vérification :** testé en ordinateur (1280 px), en mobile (375 px, pas de défilement horizontal) et en mode sombre (fond noir, orange et blanc).
- **Commit :** voir l'historique (`feat: palette orange et blanc + section Hero…`)

### Étape 6 (section 2) — À propos
- **Date :** 2026-12-04
- **Prompt initial :**
  > Oui, À propos.
- **Résultat obtenu :** section « À propos » : titre « Coordonner, structurer, *livrer*. » (mot clé surligné en orange), présentation en 2 paragraphes tirés du CV, « Ce que j'apporte » en 3 étapes numérotées (Méthode, Coordination, Culture digitale), langues et centres d'intérêt en pastilles, 4 chiffres clés animés (5 expériences, 2e prix, 1 certification, 3 langues), dont une tuile orange pleine. FR et EN.
- **Problèmes rencontrés :**
  1. Le surlignage orange placé « derrière » le mot disparaissait sous le fond blanc de la section → classe `isolate` pour qu'il reste derrière le mot mais devant le fond.
  2. Sur mobile, les 4 tuiles de chiffres empilées prenaient trop de hauteur → 2 tuiles par ligne.
  3. Sur ordinateur, la colonne de droite laissait un grand vide → tuiles « collantes » (elles restent visibles pendant le défilement).
- **Prompt amélioré :**
  > Crée la section À propos : fond blanc, titre avec un mot clé surligné en orange, présentation tirée du CV (gestion de projet d'abord, digital en filigrane), « Ce que j'apporte » en étapes numérotées (style blackbuur), langues et centres d'intérêt, chiffres clés animés (style Bachir) en 600 ms maximum, sans animation si « réduire les animations » est activé. FR et EN, contenus provisoires.
- **Résultat final :** `lint` et `build` sans erreur.
- **Vérification :** ordinateur (1280 px), mobile (375 px, pas de défilement horizontal), mode sombre, version anglaise ; compteurs qui partent de 0 et s'arrêtent à la bonne valeur.
- **Commit :** voir l'historique (`feat: section À propos…`)

### Étape 6 (section 3) — Compétences (+ Hero inversé)
- **Date :** 2026-12-04
- **Prompt initial :**
  > Oui, on passe à compétences. Mais aussi, sur le header, inverse l'emplacement du texte et de l'image : l'image à gauche et les textes à droite.
- **Résultat obtenu :**
  1. Hero : photo à gauche, textes à droite sur ordinateur (sur mobile, textes toujours au-dessus) ; cartes flottantes déplacées pour déborder vers les textes ; REGLES_DESIGN.md mis à jour. Commit séparé (une tâche = un commit).
  2. Section « Compétences » : titre « Ce que je sais *faire*. », 4 cartes (Gestion de projet en orange plein, Coordination & organisation, Digital & communication, Design), chaque compétence en pastille ; catégorie « Outils » en bandeau orange qui défile (pause au survol, immobile si « réduire les animations »). FR et EN.
- **Problème rencontré :** le prompt contenait **deux tâches** → traitées l'une après l'autre, avec un commit chacune. Les niveaux (1 à 5) prévus dans la table `competences` ne sont pas affichés : des jauges auto-évaluées sont peu crédibles pour un recruteur.
- **Prompt amélioré :**
  > Crée la section Compétences à partir du CV, regroupée selon les catégories de CADRAGE.md : une carte par catégorie (gestion de projet mise en avant en orange), compétences en pastilles, et les outils dans un bandeau qui défile (respecter « réduire les animations »). FR et EN, contenus provisoires.
- **Résultat final :** `lint` et `build` sans erreur.
- **Vérification :** ordinateur (1280 px), mobile (375 px, pas de défilement horizontal), mode sombre ; le bandeau défile en boucle sans saut.
- **Commit :** voir l'historique (`feat: section Compétences…`)

### Retouche Hero — photo plus petite
- **Prompt :** « Pour le header, l'image est trop grande. Comme sur l'image que je t'avais envoyée : l'image détourée n'a pas la même taille que le texte à droite. »
- **Résultat :** photo réduite (340 px de large maximum) et colonne de textes élargie ; cartes flottantes plus petites et déplacées pour ne plus cacher le visage (positions différentes sur mobile et sur ordinateur).
- **Problème :** en réduisant la photo, la carte « Actuellement » se retrouvait sur le visage → repositionnement vérifié en capture d'écran sur les deux tailles.
- **Commit :** `a31db49` — fix: photo du Hero plus petite que le bloc de textes, cartes hors du visage

### Étape 6 (section 4) — Projets
- **Date :** 2026-12-04
- **Prompt initial :**
  > Oui, Projets d'abord.
- **Résultat obtenu :** section « Projets » : titre « Des projets menés *de bout en bout*. », 3 cartes (IKIGAÏ Market, Hackathon ADEPME, Atelier branding) avec catégorie, description, méthodes et outils en pastilles, lien « Voir le projet » vers `/[langue]/projets/[slug]` (page créée à l'étape 7). Le bloc de démonstration de l'étape 5 est retiré. FR et EN.
- **Problèmes rencontrés :**
  1. **Règle n°7 (données personnelles)** : plusieurs photos du hackathon montrent d'autres personnes reconnaissables → choix d'une photo de l'écran (charte graphique de l'équipe), recadrée pour ne garder aucun visage ; pour l'atelier, une photo où Mame Bousso est seule.
  2. Pas de photo pour IKIGAÏ Market dans `ref/` → emplacement orange avec les initiales (l'image sera ajoutée depuis l'Admin).
  3. L'ancien emplacement d'image affichait des lettres orange sur fond crème (contraste insuffisant) → aplat orange + lettres encre.
  4. L'étiquette « Technologies » de la liste était écrite en dur en anglais → traduite via les dictionnaires (« Méthodes et outils »).
- **Prompt amélioré :**
  > Crée la section Projets avec le composant CarteProjet : les 3 projets de CADRAGE.md, images 16:10 en WebP < 300 Ko sans visage reconnaissable d'autres personnes, lien vers la future page de détail. Retire le bloc de démonstration. FR et EN, contenus provisoires.
- **Résultat final :** `lint` et `build` sans erreur ; images de 47 et 71 Ko.
- **Vérification :** ordinateur (1280 px, 3 cartes alignées), mobile (375 px, pas de défilement horizontal), mode sombre, version anglaise.
- **Commit :** voir l'historique (`feat: section Projets…`)

### Étape 6 (section 5) — Expériences et formations (Parcours)
- **Date :** 2026-12-04
- **Prompt initial :**
  > Oui, Parcours.
- **Résultat obtenu :** section « Parcours » : titre « Mon *parcours*. », deux frises chronologiques côte à côte (Expériences : 5 postes ; Formations : 4 diplômes et certification), l'une sous l'autre sur mobile. Repère orange plein et pastille « En cours » pour ce qui continue. Dates écrites automatiquement selon la langue (« déc. 2025 » / « Dec 2025 »). FR et EN.
- **Problèmes rencontrés :**
  1. Le CV ne donne pas le mois de début de la licence à l'UNCHK (« depuis 2025 ») → les dates acceptent l'année seule.
  2. Pour que l'Admin puisse gérer les dates plus tard, elles sont stockées au format « AAAA-MM » (pas en texte libre), et une fin vide veut dire « en cours » (comme prévu dans la table `experiences`).
- **Prompt amélioré :**
  > Crée la section Expériences et formations sous forme de frise chronologique (deux colonnes sur ordinateur), à partir du CV. Mets en avant ce qui est en cours. Dates formatées selon la langue, fin vide = en cours. FR et EN, contenus provisoires.
- **Résultat final :** `lint` et `build` sans erreur.
- **Vérification :** ordinateur (1280 px, repères bien centrés sur la ligne), mobile (375 px, pas de défilement horizontal), mode sombre, version anglaise.
- **Commit :** voir l'historique (`feat: section Parcours…`)

### Retour arrière Hero + Parcours « salle de cinéma »
- **Date :** 2026-12-04
- **Prompt initial :**
  > Remets le header comme il était : les écritures à gauche, la photo à droite, avec la taille qu'elle avait. Pour le parcours, je veux quelque chose d'immersif, comme un cinéma : sur l'accueil juste une petite chose avec un call to action qui mène vers une page. Cette page est une salle de cinéma, avec les trucs rétro qui tournent (bobines), les petits carrés de pellicule, l'image projetée sur l'écran. Une histoire : bac scientifique, licence marketing, certification Référent Digital (ce que j'ai vécu à Sonatel Academy), UVS, cheffe de projet digital, design graphique… avec des images.
- **Résultat obtenu :**
  1. Hero restauré tel qu'au commit `a3159ec` avec `git checkout` (commande Git qui reprend un fichier d'une ancienne version) — commit séparé.
  2. Accueil : la frise est remplacée par une bande orange (pellicule décorative avec les années + bouton blanc « Entrer dans la salle »).
  3. Nouvelle page `/[langue]/parcours` : marquise lumineuse, écran entre deux rideaux orange, faisceau au-dessus des fauteuils, projecteur à bobines qui tournent pendant la lecture (avec les commandes), pellicule cliquable, compte à rebours 3-2-1, carton « À suivre… » avec boutons Contact / Accueil. 10 chapitres triés par date, chacun avec une phrase de récit à la première personne. Flèches du clavier pour changer de chapitre, annonce pour les lecteurs d'écran.
- **Problèmes rencontrés :**
  1. **Erreur d'hydratation** (le HTML préparé par le serveur ne correspondait pas exactement à celui du navigateur) : les positions des trous des bobines, calculées avec des sinus, différaient à la 17e décimale → arrondi à 2 décimales.
  2. Pendant le compte à rebours, changer de chapitre au clavier affichait un mauvais titre → toute navigation arrête l'introduction.
  3. Sur mobile, le carton de fin débordait de l'écran → textes et boutons plus compacts sur petit écran.
  4. Une salle de cinéma est sombre, alors que les règles interdisent le fond sombre par défaut → **exception écrite dans REGLES_DESIGN.md** pour cette page seulement.
  5. Photos : seules celles où une seule personne est visible sont utilisées (règle n°7) ; plusieurs chapitres n'ont pas encore d'image → carton façon cinéma muet en attendant.
- **Prompt amélioré :**
  > Lis les règles. Sur l'accueil, remplace la frise du Parcours par une bande orange avec un bouton vers /[langue]/parcours. Crée cette page comme une salle de cinéma (écran, rideaux, faisceau, projecteur à bobines avec commandes, pellicule cliquable), qui raconte le parcours chapitre par chapitre du plus ancien au plus récent, avec lecture automatique pouvant être mise en pause, navigation au clavier, et aucune animation si « réduire les animations » est activé. Ajoute l'exception « page sombre » dans REGLES_DESIGN.md.
- **Résultat final :** `lint` et `build` sans erreur ; pages `/fr/parcours` et `/en/parcours` générées ; images de 24 à 68 Ko.
- **Vérification :** ordinateur (1280 px) et mobile (375 px, pas de défilement horizontal) ; clic sur un cadre de la pellicule, défilement automatique des images d'un chapitre, flèches du clavier, carton de fin, version anglaise, aucune erreur dans la console.
- **Commits :** `0ca89e3` — revert: Hero remis comme avant ; puis `feat: parcours en salle de cinéma…`

### Parcours : billet de cinéma sur l'accueil + voix off
- **Date :** 2026-12-04
- **Prompt initial :**
  > Améliore le design à l'accueil, ce qui pousse à cliquer sur « Entrer dans la salle » : plus attractif, plus wow et plus simple. Cheffe de projet digital, c'est en 2025, pas en 2024. Est-ce qu'on peut avoir une voix off qui lit les phrases ? Je vais créer un dossier parcours et te donner les images pour chaque année ; pour Sonatel Academy, remplace les photos.
- **Résultat obtenu :**
  1. Accueil : la bande orange contient maintenant un grand **billet de cinéma** cliquable (« Séance unique — Mon parcours », début 2022, 10 chapitres, fin « À suivre… », talon avec un bouton lecture orange), un halo de lumière et deux grandes bobines décoratives.
  2. GreenFuture corrigé : mars → avril 2025.
  3. **Voix off** : bouton « Activer la voix off » sur le compte à rebours et sur le projecteur. Elle utilise la synthèse vocale intégrée au navigateur (Web Speech API, gratuite, rien n'est envoyé à un service extérieur). Le film attend la fin de la phrase avant de passer au chapitre suivant. Désactivée par défaut (les navigateurs bloquent le son sans clic).
  4. Dossier `parcours/` créé à la racine, un sous-dossier par chapitre, ignoré par Git (photos personnelles).
- **Problèmes rencontrés :**
  1. Sur mobile, les sous-titres recouvraient l'intitulé du carton « cinéma muet » → sur petit écran, seule l'année reste sur le carton (l'intitulé est déjà sur le fronton).
  2. Accessibilité : le bouton changeait à la fois de texte et d'état « enfoncé », ce qui se contredit pour un lecteur d'écran → on garde seulement le texte qui change.
- **Prompt amélioré :**
  > Lis les règles. Sur l'accueil, rends l'appel vers la salle de cinéma plus attractif et simple (un seul grand élément cliquable). Corrige la date GreenFuture (2025). Ajoute une voix off optionnelle (synthèse vocale du navigateur, désactivée par défaut) qui lit le récit de chaque chapitre, et attends la fin de la phrase avant de passer au suivant. Prépare un dossier non versionné pour mes photos, un sous-dossier par chapitre.
- **Résultat final :** `lint` et `build` sans erreur.
- **Vérification :** billet sur ordinateur et mobile (375 px, pas de défilement horizontal) ; voix off testée (voix « Microsoft Hortense », passage au chapitre suivant ~1,5 s après la fin de la phrase) ; plus de chevauchement sur mobile.
- **Commit :** `feat: billet de cinéma sur l'accueil et voix off dans la salle`

### Parcours : photos dans ref/Parcours + bac en 2023
- **Date :** 2026-12-04
- **Prompt initial :**
  > Attention, les photos du parcours sont dans le dossier ref, dans Parcours. Le bac, c'est 2023 : l'année scolaire était 2022-2023, je l'ai eu en 2023.
- **Résultat obtenu :**
  1. Les dossiers vides créés à la racine (`parcours/`) sont supprimés ; on utilise `ref/Parcours/<année>` (déjà jamais envoyé sur GitHub).
  2. Nouvelle règle d'affichage `anneeAffichee` : pour un chapitre terminé, on montre l'année d'obtention (fin), sinon l'année de début. Le bac affiche donc 2023 (pellicule, écran, billet de l'accueil) ; les autres années ne changent pas.
  3. Première photo du bac (`ref/Parcours/2023`) recadrée pour ne garder que Mame Bousso (une personne floue passait au fond, règle n°7), convertie en WebP (34 Ko).
- **Problème rencontré :** le premier recadrage coupait le visage → marge gauche élargie, sans faire réapparaître la personne du fond.
- **Prompt amélioré :**
  > Lis les règles. Les photos du parcours sont dans ref/Parcours/<année>. Pour un diplôme, affiche l'année d'obtention (fin de l'année scolaire), pas l'année de début. Intègre la photo de 2023 au chapitre Bac, recadrée pour qu'une seule personne soit visible.
- **Résultat final :** `lint` et `build` sans erreur ; pellicule « 2023, 2024, 2025… », billet « Début 2023 ».
- **Commit :** `fix: bac affiché en 2023 et photos du parcours lues dans ref/Parcours`

### Parcours : une année par chapitre, détails de l'année, son vintage
- **Date :** 2026-12-04
- **Prompt initial :**
  > J'ai commencé les deux licences en 2024, en même temps : marketing terminée en 2026, informatique pas encore terminée. Référent digital commencé en 2025. Supprime la voix off ; dès qu'on entre dans la salle, un son qui fait cinéma, vintage, nostalgique. Quand je clique sur 2023 ou 2025 dans la pellicule, en bas, tous les détails de l'année en blanc (projets, ODC…). Prends les photos de ref/Parcours par numéro, dans l'ordre croissant.
- **Résultat obtenu :**
  1. Dates corrigées : licence Marketing (École 221) 2024 → 2026, terminée ; licence Informatique (UVS) depuis 2024, en cours.
  2. Le film a maintenant **un chapitre par année** (2023, 2024, 2025, 2026), avec un titre et une phrase de récit par année. L'écran projette les photos de `ref/Parcours/<année>` dans l'ordre des numéros (8 photos en WebP, 18 à 65 Ko).
  3. Sous la pellicule : « Tout ce qui s'est passé en 2025 » avec une carte par étape (période, intitulé, organisation, description), texte blanc sur fond noir. Une étape sur plusieurs années (ex. les licences) apparaît dans chacune de ces années.
  4. Voix off supprimée. **Ambiance sonore vintage** fabriquée par le navigateur (Web Audio API, aucun fichier téléchargé) : petite valse façon boîte à musique au son étouffé et ondulant, crépitement de pellicule, cliquetis du projecteur pendant la lecture. Elle démarre dès l'entrée quand on arrive par le billet ; bouton « Couper le son » en haut de la page et sur le projecteur.
  5. Billet de l'accueil : « Début 2023 », « 4 chapitres ».
- **Problèmes rencontrés :**
  1. Deux photos montraient d'autres personnes (atelier de groupe, remise des diplômes) → recadrées pour ne garder que Mame Bousso (règle n°7).
  2. En remplaçant les données par script, le mot-clé `elements` existait aussi dans la section Compétences : le mauvais bloc a été remplacé → fichier restauré avec Git, puis remplacement ciblé dans la section Parcours. Leçon : toujours vérifier le résultat avec `git diff`.
  3. Les navigateurs bloquent le son tant que le visiteur n'a pas cliqué → le clic sur le billet suffit ; si on arrive directement par l'adresse, le son démarre au premier clic ou à la première touche.
- **Prompt amélioré :**
  > Lis les règles. Page Parcours : un chapitre par année, photos prises dans ref/Parcours/<année> par numéro croissant (une seule personne visible), et sous la pellicule le détail de toutes les étapes de l'année choisie. Corrige les dates des licences (2024-2026 marketing terminée, 2024-en cours informatique). Remplace la voix off par une ambiance sonore vintage générée par le navigateur, avec un bouton pour couper le son bien visible.
- **Résultat final :** `lint` et `build` sans erreur ; aucune erreur dans la console.
- **Vérification :** clic sur le billet → arrivée dans la salle avec le son autorisé ; clic sur chaque année (2023 : 1 étape, 2024 : 2, 2025 : 9, 2026 : 3) ; mobile (pas de défilement horizontal) et ordinateur (détails sur 2 colonnes).
- **Commit :** `feat: parcours par année avec détails et ambiance sonore vintage`

### Salle de cinéma : histoire plus touchante, son plus joyeux, décor tape-à-l'œil
- **Date :** 2026-12-04
- **Prompt initial :**
  > Je veux que l'histoire soit plus touchante, le son moins triste et plus cinéma, avec plus de volume. Et revois le design de la salle : plus joli, plus cinéma, plus tape-à-l'œil, qu'on voie tout de suite que c'est un cinéma.
- **Résultat obtenu :**
  1. Récits réécrits à la première personne, avec plus d'émotion, sans inventer de faits : « Là où tout commence », « Deux rêves à la fois », « L'année où j'ai osé », « Et maintenant… » (FR et EN). Sous-titre : « Une histoire vraie, une année par chapitre ».
  2. Son : fanfare de cuivres à l'ouverture, puis piano ragtime joyeux façon cinéma muet (ton majeur, basse « oum-pa »), volume plus fort avec un limiteur (évite que le son sature).
  3. Décor : marquise orange « À l'affiche » avec ampoules qui clignotent et grande année lumineuse, rideaux et lambrequin festonné autour de l'écran (visibles aussi sur mobile), rampe de lumières, trois rangées de fauteuils en arc, deux projecteurs qui balaient le haut de la page, titre avec un halo orange.
  4. Sur mobile, le récit s'affiche sous l'écran (il est plus long et cachait la photo).
- **Problème rencontré :** sur mobile, « 03/04 » passait seul à la ligne dans la marquise → groupe insécable et espacement des lettres réduit.
- **Prompt amélioré :**
  > Lis les règles. Salle de cinéma : réécris les récits de chaque année de façon plus émouvante (première personne, faits réels uniquement). Remplace la musique par une ambiance cinéma joyeuse (fanfare puis piano ragtime), plus forte mais sans saturer. Rends le décor spectaculaire : marquise à ampoules, rideaux et lambrequin, rampe de lumières, fauteuils, projecteurs dans le ciel, en gardant le thème orange et « réduire les animations ».
- **Résultat final :** `lint` et `build` sans erreur ; aucune erreur dans la console ; pas de défilement horizontal sur mobile.
- **Vérification :** ordinateur (1280 px) et mobile (375 px) ; son à écouter par Mame Bousso (je ne peux pas l'entendre).
- **Commit :** `feat: salle de cinéma plus spectaculaire, récits touchants et son joyeux`

### Salle de cinéma : 2025 raconté mois par mois, 2026 enrichi, design épuré
- **Date :** 2026-12-04
- **Prompt initial :**
  > Élargis 2025 : tout ce que j'ai fait (certification, gestion de projet, GreenFuture avec la coupe en bois gagnée par notre groupe, design graphique et montage, community management, UI/UX…), coupé par mois si possible, même sans photo. Première photo : le polo noir à l'ODC ; avant-dernière : la soutenance ; dernière : toujours la toge orange. En 2026, explique que je suis chargée de projet et ajoute les séances de coaching. Actualise depuis ref/Parcours. Rends la salle plus jolie, plus propre, plus moderne : pas de points blancs qui clignotent, on dirait Noël.
- **Résultat obtenu :**
  1. Chaque année est maintenant découpée en **scènes** (moments). 2025 en compte 9 : arrivée à l'ODC (févr.), gestion de projet (mars), GreenFuture et le trophée (mars–avr.), design graphique et montage (avr.–juil.), community manager (juil.–août), hackathon (sept.), UI/UX (sept.–déc.), soutenance, remise des diplômes. 2026 : chargée de projet au Made In Senegal Center (depuis déc. 2025), licence en marketing obtenue, séances de coaching.
  2. Photos actualisées depuis `ref/Parcours` (10 photos, dans l'ordre des numéros ; la nouvelle photo du trophée est placée sur la scène GreenFuture). Une scène sans photo est projetée en carton « mois + titre ».
  3. Les mois sont visibles : frise des 12 mois dans l'affiche (les mois de la scène s'allument), étiquette du mois sur l'écran, liste cliquable des moments sous le projecteur.
  4. Design épuré : plus d'ampoules blanches ni de festons ; affiche sombre au liseré orange, rideaux de velours orange foncé, filet lumineux au bord de la scène, commandes arrondies.
- **Problèmes rencontrés :**
  1. Une scène sans date de fin pouvait s'afficher « juil. 2023 — aujourd'hui » → règle : sans date de fin, c'est un seul mois, sauf si la scène a commencé l'année d'avant (poste actuel).
  2. Mois de la soutenance et de la remise des diplômes inconnus → pas de mois affiché (à compléter par Mame Bousso).
- **Prompt amélioré :**
  > Lis les règles. Page Parcours : découpe chaque année en scènes datées au mois quand c'est connu (frise des mois, étiquette sur l'écran, liste cliquable), projette aussi les scènes sans photo. Ordre 2025 : polo noir en premier, soutenance en avant-dernier, toge orange en dernier. Ajoute le poste de chargée de projet et le coaching en 2026. Design plus moderne, sans ampoules clignotantes.
- **Résultat final :** `lint` et `build` sans erreur ; aucune erreur dans la console ; pas de défilement horizontal sur mobile.
- **Commit :** `feat: parcours en scènes datées au mois et salle de cinéma épurée`

### Étape 6 (section 6) — Contact
- **Date :** 2026-12-04
- **Prompt initial :**
  > On passe à l'étape suivante, on continue dans le processus.
- **Résultat obtenu :**
  1. Section Contact (dernière de l'accueil) : titre « Parlons de *votre projet* », carte orange avec la disponibilité, l'e-mail (lien), le WhatsApp provisoire, la ville et les réseaux ; formulaire à droite (nom, e-mail, message).
  2. **Mêmes règles dans le navigateur et sur le serveur** : schéma zod partagé (`src/lib/schema-contact.ts`) ; erreurs en rouge sous chaque champ avec une icône, curseur placé sur le premier champ à corriger, saisie conservée en cas d'erreur.
  3. Envoi par une **Server Action** (`src/app/[lang]/actions.ts`, fonction exécutée sur le serveur) lue avec `useActionState` (bouton « Envoi en cours… », message de réussite).
  4. **Anti-spam** (règle de sécurité n°8) : champ piège invisible (honeypot), délai minimal de 3 secondes, 3 messages maximum par adresse IP toutes les 10 minutes ; messages d'erreur génériques (règle n°9).
  5. Champs shadcn/ui ajoutés (input, textarea, label), adaptés au design : 48 px de haut, arrondi 12 px, anneau orange au focus. Dépendance ajoutée : `zod` (déjà prévue dans REGLES_PROJET.md).
  6. Les messages ne sont **pas encore enregistrés** : ils le seront dans la table `messages` de Supabase à l'étape 9.
- **Problèmes rencontrés :**
  1. Le générateur shadcn a écrit un import incorrect (`from "cn"`) → corrigé en `@/lib/utils`.
  2. React vide le formulaire après chaque réponse du serveur : l'heure d'affichage, rangée dans un champ caché, disparaissait, et tout second envoi était refusé comme « trop rapide » → heure gardée en mémoire (ref) et ajoutée au moment de l'envoi.
  3. Sur mobile, l'adresse e-mail était coupée → retour à la ligne autorisé.
- **Prompt amélioré :**
  > Lis les règles. Crée la section Contact : carte des coordonnées (sans le numéro du CV) et formulaire nom / e-mail / message validé par le même schéma zod dans le navigateur et dans une Server Action, avec honeypot, délai minimal et limite d'envois, erreurs génériques, bilingue. Prépare l'enregistrement Supabase pour l'étape 9.
- **Résultat final :** `lint` et `build` sans erreur.
- **Vérification :** formulaire vide (3 erreurs, curseur sur « Nom »), e-mail invalide, envoi trop rapide refusé, envoi valide accepté, 4e envoi en 10 minutes refusé, champ piège rempli → faux succès ; ordinateur, mobile (375 px, pas de défilement horizontal), anglais et mode sombre.
- **Commit :** `feat: section Contact avec formulaire validé et anti-spam`

### Étape 7 — Page détail projet et page 404
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, étape 7
- **Résultat obtenu :**
  1. Page de détail `/[langue]/projets/[slug]` pour les 3 projets : fil d'Ariane, catégorie, titre, résumé, fiche « Année / Mon rôle », grande image, « Le contexte », « Ce que j'ai fait » (étapes numérotées), « Le résultat » (carte orange), colonne « Méthodes et outils » + bouton « Me contacter », galerie, lien « Tous les projets » et « Projet suivant ». FR et EN.
  2. Textes écrits **uniquement à partir des faits connus** (CADRAGE.md et parcours validé). Une information inconnue vaut `null` et son bloc n'est pas affiché (ex. résultat de l'atelier, liens démo/code).
  3. Galerie (règle n°7) : IKIGAÏ Market (sweats à la marque, présentation « Gestion de projet ») ; atelier (2 photos où Mame Bousso est seule) ; hackathon sans galerie, car toutes les autres photos montrent d'autres personnes reconnaissables.
  4. Page 404 personnalisée et bilingue (`src/app/[lang]/not-found.tsx`) : « Cette page n'est pas à l'affiche. », clin d'œil au cinéma, boutons « Retour à l'accueil » et « Voir mes projets ». Une page « attrape-tout » (`[...introuvable]`) l'affiche pour toute adresse inconnue.
  5. Projet inconnu ou adresse inconnue → vrai code 404 (important pour Google).
- **Problèmes rencontrés :**
  1. Next.js 16 signalait que la page lisait l'adresse (`params`) en dehors d'un `<Suspense>` → `export const instant = false` : les 3 projets sont préparés à l'avance de toute façon, et une adresse inconnue renvoie bien un code 404.
  2. Le titre de l'onglet de la page 404 revenait au titre général après le chargement → titre écrit directement dans la page avec une balise `<title>`.
- **Prompt amélioré :**
  > Lis les règles et la doc Next.js 16. Crée la page détail projet `/[langue]/projets/[slug]` (generateStaticParams, generateMetadata, notFound pour un slug inconnu) avec contexte, rôle, étapes, résultat, outils, galerie et liens, à partir des seuls faits de CADRAGE.md (null si inconnu, bloc masqué). Ajoute une 404 bilingue et une route attrape-tout. Photos : une seule personne visible.
- **Résultat final :** `lint`, `tsc` et `build` sans erreur.
- **Vérification :** les 3 projets en FR et EN (code 200), `/fr/projets/inconnu` et `/en/nimporte/quoi` → 404 personnalisée (code 404, bon titre d'onglet), ordinateur, mobile (375 px, pas de défilement horizontal), mode sombre.
- **Commit :** `feat: page détail projet et page 404 bilingue`

### Étape 7 (suite) — Nouvelle photo du Hero
- **Date :** 2026-12-05
- **Prompt initial :**
  > Donne-moi le lien Vercel et l'image du héro, remplace-la par celle-ci.
- **Résultat obtenu :** portrait studio (chemise blanche, cravate noire, bras croisés) converti en WebP (900 px, 37 Ko) dans `public/temporaire/portrait-studio.webp` ; texte alternatif FR/EN mis à jour. Pas encore de lien Vercel : la mise en ligne est prévue à l'étape 15.
- **Problème rencontré :** en gardant le même nom de fichier, Next.js affichait encore l'ancienne photo (gardée en cache) → nouveau nom de fichier.
- **Vérification :** accueil sur ordinateur et mobile.
- **Commit :** `feat: nouvelle photo du Hero`

### Étape 8 — Modéliser la base de données (proposition)
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, étape 8
- **Résultat obtenu :**
  1. Schéma proposé dans `docs/SCHEMA_BDD.md` : 19 tables (profil, cartes du Hero, chiffres clés, atouts, centres d'intérêt, catégories de compétences, compétences, projets + galerie, expériences, années / scènes / photos du parcours, réseaux, messages, apparence, SEO, textes des sections, administratrice), avec les liens entre tables et les écarts avec REGLES_PROJET.md.
  2. Trois scripts SQL dans `supabase/migrations/` : (1) tables avec contraintes (formats de dates, couleurs, adresses https, polices autorisées, longueurs des messages) ; (2) RLS activée partout : lecture publique, écriture réservée à l'administratrice via la fonction `est_admin()`, projets masqués invisibles (même leurs photos), messages envoyables mais jamais lisibles par le public ; (3) buckets `images` (JPG/PNG/WebP, 2 Mo) et `documents` (PDF, 5 Mo), gérés par l'administratrice seulement.
- **Problèmes rencontrés :** le modèle prévu à l'étape 3 ne couvrait pas tout ce qui est déjà affiché (cartes du Hero, atouts, parcours en scènes) → tables ajoutées pour respecter le critère « tout ce qui est visible est modifiable ».
- **Prompt amélioré :**
  > Lis les règles et le brief. Propose le schéma Supabase couvrant tout le contenu visible du site (FR/EN), avec contraintes de validation, RLS sur toutes les tables (lecture publique du publié, écriture par une fonction est_admin()), messages en insertion seule pour le public, buckets images et CV limités en type et en poids. Documente-le pour relecture avant application.
- **Résultat final :** schéma validé par Mame Bousso (« Oui, on applique »), puis appliqué : organisation gratuite « Mame Bousso » et projet « portfolio » créés (mot de passe de la base choisi et gardé par elle seule), les 3 scripts exécutés dans le SQL Editor.
- **Problèmes rencontrés pendant l'application :** (1) le navigateur intégré ne permet pas de coller, et la saisie au clavier dans l'éditeur ajoute parenthèses et espaces → fichier copié dans le presse-papiers, collé par Mame Bousso ; (2) le fichier 2 lancé deux fois → erreur « already exists » sans conséquence (la première exécution avait réussi, vérifié par requête).
- **Vérification :** requêtes en lecture seule : 19 tables, 0 sans RLS, 72 règles d'accès (15 tables × 4 + projets 4 + images 4 + messages 4), table administratrice sans règle (fermée) ; buckets images (2 Mo, JPG/PNG/WebP) et documents (5 Mo, PDF), publics, 4 règles d'écriture réservées à l'administratrice.
- **Commit :** `feat: schéma de la base de données et règles RLS`

### Étape 9 — Brancher le site public sur Supabase
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, étape 9
- **Résultat obtenu :**
  1. Clés dans `.env.local` (jamais envoyé sur GitHub) et modèle vide `.env.example` ; seule la clé publique (« publishable ») est utilisée.
  2. Couche de données `src/lib/data/contenu.ts` : une seule lecture groupée de toutes les tables, mise en cache quelques minutes (`"use cache"`, étiquette `contenu` pour l'Admin), puis mise en forme par section et par langue. Tous les composants et pages (Hero, À propos, Compétences, Projets, détail projet, Parcours, Contact, navigation, pied de page, 404, SEO) lisent la base ; plus aucun contenu fictif importé.
  3. Le formulaire de contact enregistre les messages dans la table `messages` (protections conservées : champ piège, délai, limite d'envois).
  4. Contenus actuels transférés : script `supabase/generer-donnees-initiales.cjs` → `supabase/donnees-initiales.sql`, exécuté une fois ; 17 photos envoyées dans le bucket `images`.
- **Problèmes rencontrés :** (1) le schéma n'acceptait pas le type « événement » (Hackathon) → migration `20261205000400_type_evenement.sql` ; (2) le collage est bloqué dans le navigateur intégré → SQL écrit dans l'éditeur en 4 morceaux vérifiés par longueur et somme de contrôle ; (3) dépôt de fichiers impossible depuis ce navigateur et compte admin pas encore créé (étape 10) → avec l'accord de Mame Bousso, règle d'envoi temporaire limitée aux 17 noms de fichiers, supprimée juste après (vérifié : 0 règle temporaire, 4 règles de stockage) ; (4) le serveur de développement rechargeait la page en boucle → redémarré.
- **Prompt amélioré :**
  > Lis les règles. Remplace les contenus temporaires par une lecture Supabase (clé publique en variable d'environnement, cache avec étiquette pour l'Admin), transfère les contenus actuels par un script SQL généré, envoie les photos dans le bucket images, enregistre les messages du formulaire dans la table messages. Vérifie qu'une modification dans la base change le site.
- **Vérification :** une modification du texte « Voir mes projets » dans la base apparaît sur le site sans toucher au code (puis remise à l'identique) ; un message de test arrive bien dans `messages` (non lu) ; pages FR/EN, parcours, détail projet et 404 correctes ; `tsc`, lint et build réussis.
- **Commit :** `feat: site public branché sur Supabase`

### Étape 10 — Créer l'authentification
- **Date :** 2026-12-05
- **Prompt initial :**
  > oui etape 10
- **Résultat obtenu :**
  1. `src/proxy.ts` : toute adresse `/admin` (sauf `/admin/login`) renvoie vers la connexion si personne n'est connecté ; la session est rafraîchie au passage (`src/lib/supabase/session-proxy.ts`, jeton vérifié par `getClaims()`).
  2. Double vérification côté serveur (`src/lib/auth-admin.ts`) : jeton valide **et** compte présent dans la table `administratrice` (fonction `est_admin()`), dans le layout `admin/(protege)` et dans chaque page.
  3. Page `/admin/login` : e-mail + mot de passe (afficher/masquer), validation zod navigateur + serveur, message d'erreur identique que le compte existe ou non, 5 essais ratés max par 15 min ; un compte connecté mais non administrateur est déconnecté aussitôt.
  4. Page `/admin` provisoire (« Bienvenue », adresse connectée, bouton « Se déconnecter ») ; le tableau de bord arrive à l'étape 11. Admin non indexé par Google ; textes dans `src/i18n/dictionnaires/admin.json`.
  5. Supabase : un seul compte (créé par Mame Bousso, mot de passe connu d'elle seule), relié à la table `administratrice` ; inscriptions publiques désactivées.
- **Problèmes rencontrés :** (1) l'Admin a sa propre racine (pas de langue dans l'adresse) → `langueCourante()` accepte une langue absente ; (2) risque de boucle de redirection entre le proxy et la page de connexion → c'est la page de connexion (et non le proxy) qui renvoie une administratrice déjà connectée vers `/admin`.
- **Prompt amélioré :**
  > Lis les règles. Crée l'authentification Supabase de l'unique administratrice : page /admin/login (zod navigateur + serveur, erreurs génériques, limite d'essais), protection de toutes les routes /admin par proxy.ts puis revérification serveur (session + est_admin()), déconnexion. Guide-moi pour créer le compte (je choisis le mot de passe) et fermer les inscriptions.
- **Vérification :** connexion puis déconnexion testées par Mame Bousso avec son compte (« Ça marche ») ; sans connexion, `/admin`, `/admin/messages` et toute adresse `/admin/...` renvoient vers `/admin/login` ; mauvais identifiants → « Adresse e-mail ou mot de passe incorrect. » ; tentative d'inscription publique refusée par Supabase (« Signups not allowed ») ; site public inchangé ; `tsc`, lint et build réussis.
- **Commit :** `feat: authentification de l'administratrice`

### Étape 11 — Construire le tableau de bord Admin
- **Date :** 2026-12-05
- **Prompt initial :**
  > 11
- **Résultat obtenu :**
  1. Menu latéral (`src/components/admin/MenuAdmin.tsx`) : colonne fixe sur ordinateur (fond surface douce, lien actif en pilule orange), barre en haut + panneau plein écran sur mobile ; modules regroupés (Général, Contenu du site, Réglages), pastille du nombre de messages non lus, e-mail connecté, « Voir le site », bouton clair/sombre, déconnexion.
  2. Liste unique des modules (`src/components/admin/modules.ts`) : sert au menu, aux raccourcis et aux pages « à venir ».
  3. Tableau de bord `/admin` : « Bonjour Mame Bousso. », 4 chiffres clés cliquables (messages non lus mis en avant en orange, projets publiés, compétences, expériences), 3 derniers messages, liens vers le site FR/EN, raccourcis vers chaque module. Données lues avec la session de l'administratrice (RLS), sans cache.
  4. Une seule page provisoire `admin/(protege)/[module]` pour les modules de l'étape 12 ; une adresse inconnue renvoie une 404.
  5. Règles de design appliquées à l'Admin : mêmes polices, couleurs du thème, cartes arrondies 24 px, boutons pilules, icônes Lucide, mode sombre.
- **Problèmes rencontrés :** (1) erreur Next.js 16 « Date.now() pendant le pré-rendu » (Supabase vérifie l'expiration du jeton) → `await io()` dans `clientServeur()` ; (2) `module` est un nom réservé par Next.js → renommé `fiche` ; (3) sur mobile, les 4 cartes de chiffres prenaient trop de hauteur → 2 par ligne.
- **Prompt amélioré :**
  > Lis les règles. Crée l'Admin : menu latéral (ordinateur) / panneau plein écran (mobile) avec tous les modules de REGLES_PROJET, lien actif visible, pastille des messages non lus, déconnexion, mode sombre ; tableau de bord avec chiffres clés, derniers messages et raccourcis ; page provisoire pour les modules à venir. Applique REGLES_DESIGN.md à l'Admin.
- **Vérification :** tableau de bord affiché avec les vrais chiffres (1 message non lu, 3/3 projets publiés, 37 compétences, 10 expériences) ; navigation par le menu (lien actif), pages « à venir » (200) et adresses inconnues (404) ; testé sur ordinateur, sur mobile (menu plein écran) et en mode sombre ; `tsc`, lint et build réussis.
- **Commit :** `feat: tableau de bord et menu de l'Admin`

### Étape 12 — Module Admin « Profil et Hero »
- **Date :** 2026-12-05
- **Prompt initial :**
  > 12
- **Résultat obtenu :**
  1. Page `/admin/profil` : formulaire en blocs (Identité, Titre et accroche, Disponibilité, Textes de la photo, Cartes flottantes, Boutons du Hero), chaque texte en français et en anglais côte à côte, compteur de caractères, barre « Enregistrer » toujours visible en bas.
  2. Vérification en deux temps avec les mêmes règles (`src/lib/validations/schema-profil.ts`) : dans le navigateur (message sous le champ, curseur placé sur la première erreur) puis sur le serveur (accès réservé à l'administratrice).
  3. Remplacement de la photo : contrôle du type et du poids (2 Mo max), conversion en WebP sous 300 Ko dans le navigateur (`browser-image-compression`), aperçu avant envoi, vérification du vrai format du fichier côté serveur, envoi dans Supabase Storage.
  4. Après chaque enregistrement, le cache du site public est vidé (`updateTag`) : le site est à jour immédiatement.
  5. Champs réutilisables pour les prochains modules (`src/components/admin/Champs.tsx`).
- **Problèmes rencontrés :** (1) avec React 19, un formulaire envoyé « normalement » se vide après l'envoi → envoi manuel pour garder la saisie en cas d'erreur ; (2) le vert de succès était trop clair pour un petit texte (contraste) → texte foncé, icône verte ; (3) le champ photo ne se vidait pas après l'envoi → il est recréé grâce à une « clé » React.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Profil et Hero » : modifier prénom, nom, titre, accroche, disponibilité, description de la photo, cartes flottantes et boutons du Hero en FR et EN, avec vérification navigateur + serveur et messages d'erreur clairs ; remplacer la photo (WebP < 300 Ko, aperçu). Le site public doit se mettre à jour dès l'enregistrement. Un seul module.
- **Vérification :** prénom vide → « Ce champ est obligatoire. » et curseur sur le champ ; accroche anglaise trop courte → « Trop court : 10 caractères minimum. » ; bouton « Me contacter » changé en « Écrivez-moi » → visible tout de suite sur `/fr`, puis remis à « Me contacter » ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin Profil et Hero`

### Étape 12 — Module Admin « À propos »
- **Date :** 2026-12-05
- **Prompt initial :**
  > À propos
- **Résultat obtenu :**
  1. Page `/admin/a-propos` : titres de la section, texte de présentation (paragraphes séparés par une ligne vide), puis quatre listes modifiables : chiffres clés, « Ce que j'apporte », langues parlées, centres d'intérêt. Tout en français et en anglais.
  2. Composant réutilisable `ListeEditable` : ajouter un élément, le monter ou le descendre (flèches, utilisables au clavier), le retirer avec une boîte de confirmation ; nombre minimum et maximum d'éléments.
  3. Enregistrement : les éléments retirés sont supprimés, les autres modifiés, les nouveaux créés ; leur position devient l'ordre d'affichage. Le site public se met à jour aussitôt (`updateTag`) et la page Admin est relue (`refresh`).
  4. Mêmes règles de validation dans le navigateur et sur le serveur (`src/lib/validations/schema-apropos.ts`).
- **Problèmes rencontrés :** (1) après un enregistrement, un élément ajouté restait « nouveau » dans le formulaire : un 2e clic l'aurait créé en double → `refresh()` dans l'action et la liste repart des données relues ; (2) le focus clavier se perdait après un ajout ou un retrait (il visait le champ caché, ou le bouton supprimé) → il va sur le premier champ visible de l'élément voisin ; (3) le message « Vérifiez les champs » restait affiché après le retrait de l'élément en erreur → les erreurs d'un élément retiré sont effacées.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « À propos » : titres de la section, présentation FR/EN, et listes chiffres clés / atouts / langues / centres d'intérêt où l'on peut ajouter, réordonner (accessible au clavier) et retirer avec confirmation. Validation navigateur + serveur, site public mis à jour dès l'enregistrement, pas de doublon si on enregistre deux fois. Un seul module.
- **Vérification :** données actuelles bien chargées ; centre d'intérêt « Cinéma » ajouté, monté en 1re position et enregistré → visible tout de suite sur `/fr`, sans doublon au 2e enregistrement, puis retiré (boîte de confirmation) → disparu du site ; langue ajoutée vide → « Ce champ est obligatoire. » et curseur sur le champ ; retrait au clavier (Tab + Entrée) ; contenu remis exactement comme avant ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin À propos`

### Étape 12 — Module Admin « Compétences »
- **Date :** 2026-12-05
- **Prompt initial :**
  > allons y
- **Résultat obtenu :**
  1. Page `/admin/competences` : titres et introduction de la section ; catégories (icône, titre, description) avec, **dans** chaque catégorie, sa liste de compétences ; outils du bandeau qui défile. Tout en FR/EN, ajout, réordonnancement et retrait avec confirmation.
  2. Enregistrement en deux temps : les catégories d'abord (une nouvelle catégorie reçoit son identifiant), puis les compétences et outils (même table `competences`, un outil = compétence sans catégorie). Retirer une catégorie retire aussi ses compétences.
  3. `ListeEditable` adapté aux listes imbriquées : présentation compacte, clés uniques dans toute la page (`nouvelleCle`), focus limité aux éléments de la liste concernée. Une nouvelle catégorie commence avec une compétence vide (il en faut au moins une).
  4. Règles de validation partagées navigateur/serveur : `src/lib/validations/schema-competences.ts`.
- **Problèmes rencontrés :** dans une liste rangée dans une autre, deux éléments pouvaient avoir le même repère (`data-cle`) et deux nouveaux éléments la même clé « n1 » → recherche limitée à la liste concernée (`:scope > ol >`) et compteur commun à la page.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Compétences » : titres de la section, catégories (icône parmi celles du site, titre, phrase) contenant chacune sa liste de compétences, et liste des outils du bandeau. Ajouter / réordonner / retirer avec confirmation, FR/EN, validation navigateur + serveur, site public à jour dès l'enregistrement. Réutilise ListeEditable. Un seul module.
- **Vérification :** enregistrement sans changement → site identique ; compétence « Kanban » ajoutée et montée en tête de la catégorie 2, outil « Notion » et nouvelle catégorie ajoutés → visibles aussitôt sur `/fr`, sans doublon au 2e enregistrement ; tout retiré (boîte de confirmation) → site public identique à l'état de départ ; compétence vide → « Ce champ est obligatoire. » ; module « À propos » toujours fonctionnel ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin Compétences`

### Étape 12 — Module Admin « Projets » (avec envoi d'images)
- **Date :** 2026-12-05
- **Prompt initial :**
  > oui projet
- **Résultat obtenu :**
  1. Page liste `/admin/projets` : tous les projets (publiés et masqués) avec vignette, état, et actions immédiates : publier/masquer, monter/descendre, supprimer (confirmation qui propose plutôt « Masquer »), modifier, voir sur le site. Titres de la section modifiables.
  2. Fiche `/admin/projets/nouveau` et `/admin/projets/[id]` : publication, titre, catégorie, description courte, adresse de la page (bouton « Proposer depuis le titre », adresse unique vérifiée), année, rôle, contexte, étapes, résultat, technologies, liens (https obligatoire), image de couverture et galerie de photos avec descriptions. Après une création, la fiche du nouveau projet s'ouvre (« Projet créé »).
  3. Images : chaque image est convertie en WebP < 300 Ko dans le navigateur puis envoyée **seule** dès qu'elle est choisie (un projet complet dépasserait la limite de 1 Mo d'un envoi) ; le serveur vérifie son vrai format (`src/lib/images-serveur.ts`) et lui donne un nom unique.
  4. Site public à jour à chaque action (`updateTag`) ; un projet masqué renvoie une 404.
- **Problèmes rencontrés :** (1) le focus clavier se perdait pendant une action de la liste (bouton désactivé) → boutons laissés actifs, 2e clic ignoré, focus rendu après la mise à jour ; (2) vignette vide trop grande sur mobile → cachée sur petit écran ; (3) le formatage automatique avait modifié la mise en page de code existant → remis à l'identique.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Projets » : liste (publier/masquer, réordonner, supprimer avec confirmation, ajouter) et fiche projet complète FR/EN (adresse unique, liens https, étapes, technologies), image de couverture + galerie avec descriptions, images converties en WebP < 300 Ko et vérifiées côté serveur. Un projet masqué ne doit jamais être visible. Un seul module.
- **Vérification :** projet 3 masqué → absent du site et page 404, puis republié ; projet 3 monté puis redescendu → ordre du site suivi ; nouveau projet : champs vides refusés, lien `http://` refusé, adresse déjà prise refusée, couverture + photo envoyées en WebP, créé masqué (404) puis publié (page complète avec images, étape et lien), puis supprimé (confirmation) → disparu ; les 3 vrais projets réenregistrés sans changement → pages identiques ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin Projets`

### Étape 12 — Module Admin « Expériences et parcours »
- **Date :** 2026-12-05
- **Prompt initial :**
  > OUI expérience et parcours
- **Résultat obtenu :**
  1. Page `/admin/experiences` : liste des chapitres de la salle de cinéma (année, titre, nombre de scènes et de photos, modifier, supprimer avec confirmation, ajouter) ; expériences, formations et événements (type, intitulé FR/EN, organisation, lieu, dates AAAA-MM ou AAAA, fin vide = en cours, description) ; titres de la section Parcours.
  2. Fiche `/admin/experiences/chapitres/[id]` (et `/nouveau`) : année (unique), titre FR/EN, scènes dans l'ordre de projection (titre, dates, récit) et, dans chaque scène, ses photos avec description.
  3. Photos envoyées une par une dans `parcours/` (WebP < 300 Ko, format vérifié côté serveur) ; le champ image du module Projets accepte maintenant une autre action d'envoi.
  4. `ListeEditable` : option `deplacable={false}` (pas de flèches) pour les expériences, que le site range lui-même par date.
  5. Règles : dates au bon format, fin jamais avant le début, une fin de scène demande un début.
- **Problèmes rencontrés :** (1) la règle « fin sans début » écrasait le message « format de date » → elle ne s'applique plus si le début est déjà signalé ; (2) « 1 scènes · 1 photos » → singulier quand il n'y en a qu'une ; (3) apostrophes des textes mal comprises par la ligne de commande → textes écrits dans un fichier puis insérés sans reformater le dictionnaire.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Expériences et parcours » : expériences/formations/événements (dates AAAA-MM, fin vide = en cours), titres de la section, et chapitres de la salle de cinéma (une année, ses scènes ordonnées, les photos de chaque scène avec description). Suppression confirmée, validation navigateur + serveur, site à jour aussitôt. Un seul module.
- **Vérification :** les 10 expériences et les 4 chapitres réels réenregistrés sans changement → page Parcours identique ; chapitre 2030 créé (année 2023 refusée car déjà prise, mois 13 et fin avant début refusés) avec une scène et une photo → visible sur `/fr/parcours` ; expérience 2030 ajoutée (date « 30-01 » refusée) → visible ; tout supprimé (confirmations) → page Parcours identique à l'état de départ ; module Projets toujours fonctionnel ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin Expériences et parcours`

### Étape 12 — Module Admin « Contact et réseaux »
- **Date :** 2026-12-05
- **Prompt initial :**
  > Contact et réseaux
- **Résultat obtenu :**
  1. Page `/admin/contact` : e-mail (obligatoire, format vérifié) et numéro WhatsApp (facultatif, indicatif du pays, exemple « +221 77 000 00 00 ») ; réseaux sociaux (nom + adresse en https://, dans l'ordre voulu, 8 au maximum, retrait confirmé) ; textes de la section Contact en FR/EN (titres, introduction, mots devant l'e-mail, le WhatsApp et la ville, ville et pays).
  2. Validation partagée navigateur + serveur (`schema-coordonnees.ts`), mêmes règles que la base de données (e-mail, liens en `https://`).
  3. Après l'enregistrement, la section Contact et le pied de page du site public sont à jour tout de suite.
  4. Les textes du formulaire de contact (champs, bouton, messages d'erreur) sont laissés au module « Textes des sections ».
- **Problèmes rencontrés :** pendant le test, mon script a cliqué sur le premier bouton « envoyer » de la page, qui était « Se déconnecter » (en-tête) au lieu d'« Enregistrer » → session fermée, aucune donnée modifiée ; reconnexion faite par la propriétaire, puis tests en ciblant le bouton à l'intérieur du formulaire.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Contact et réseaux » : e-mail, WhatsApp (facultatif, jamais le vrai numéro du CV), réseaux sociaux ordonnables (https obligatoire, retrait confirmé) et textes FR/EN de la section Contact. Validation navigateur + serveur, site à jour aussitôt. Un seul module.
- **Vérification :** contenu réel réenregistré sans changement → section Contact et pied de page identiques ; e-mail « pas-un-email », WhatsApp « 77 abc », lien en http:// et nom de réseau vide → 4 erreurs claires, curseur sur le premier champ ; réseau de test ajouté et monté en 1re position → visible en premier sur `/fr` (Contact et pied de page) ; retiré (confirmation) et ville modifiée → à jour aussitôt ; tout remis → `/fr` identique à l'état de départ, `/en` correct ; affichage mobile sans débordement ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin Contact et réseaux`

### Étape 12 — Module Admin « CV »
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, module CV
- **Décision de design (validée par la propriétaire) :** le site n'avait pas encore de bouton de téléchargement → un lien discret « Télécharger mon CV » dans le Hero (à côté des deux boutons) **et** une ligne « CV — Télécharger en PDF » dans la carte des coordonnées de la section Contact. Les deux n'apparaissent que si un CV est en ligne.
- **Résultat obtenu :**
  1. Page `/admin/cv` : rappel de confidentialité (retirer la date de naissance et le téléphone avant l'envoi), CV en ligne avec sa date d'envoi et un lien pour l'ouvrir, envoi d'un PDF (5 Mo maximum), retrait avec confirmation ; textes FR/EN des liens (bouton du Hero, petit titre et lien de la section Contact).
  2. Envoi direct du navigateur vers Supabase Storage avec une **autorisation d'envoi à usage unique** donnée par le serveur (une Server Action est limitée à 1 Mo). Au clic sur « Enregistrer », le serveur revérifie que le fichier est un vrai PDF (il commence par « %PDF- ») ; sinon il l'efface et le refuse.
  3. L'ancien CV (remplacé ou retiré) est effacé de Storage ; copie du CDN gardée 5 minutes au lieu d'1 heure.
  4. Téléchargement sous un nom lisible : `CV-Mame-Bousso-THIOUNE.pdf`.
- **Problèmes rencontrés :** (1) après le refus d'un faux PDF par le serveur, le champ affichait encore « CV en ligne » → il revient au CV enregistré ; (2) un CV retiré restait accessible environ 1 h par sa copie en cache (CDN) → durée ramenée à 5 min.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « CV » : envoi d'un PDF (5 Mo, type vérifié sur le serveur), retrait confirmé, ancien fichier effacé, rappel de retirer date de naissance et téléphone. Ajoute le bouton de téléchargement public (Hero + Contact, seulement si un CV existe), textes FR/EN modifiables. Un seul module.
- **Vérification :** fichier .txt refusé dans le navigateur ; faux PDF (texte renommé) refusé par le serveur et effacé de Storage ; PDF de test envoyé → lien visible dans le Hero et la section Contact (FR et EN), téléchargement `attachment; filename=CV-Mame-Bousso-THIOUNE.pdf` ; remplacement → ancien fichier effacé ; retrait (confirmation) → liens cachés, fichier effacé ; aucun fichier de test restant ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin CV et bouton de téléchargement`

### Étape 12 — Module Admin « Textes des sections »
- **Date :** 2026-12-05
- **Prompt initial :**
  > Yes, Textes
- **Décision (validée par la propriétaire) :** rendre modifiables **aussi** les textes de l'interface écrits dans le code (menu, pied de page, pages projet, page 404). Les fichiers `fr.json` / `en.json` restent la valeur par défaut ; une version modifiée dans l'Admin est enregistrée en base (clé `interface.<groupe>.<nom>`) et la remplace. Ainsi, tout ce qui est visible sur le site se modifie depuis l'Admin.
- **Résultat obtenu :**
  1. Page `/admin/textes` : 89 textes en FR/EN, rangés en 7 groupes avec un sommaire (formulaire de contact, ses messages d'erreur, salle de cinéma, menu, pied de page, projets, page 404), chacun avec un libellé clair et une aide.
  2. `obtenirDictionnaire()` applique les textes modifiés sur le site (un seul changement, pas un par composant).
  3. Un texte de l'interface remis à sa valeur d'origine est retiré de la base : le site reprend celle du code (aucune perte, et une future correction dans le code s'appliquera).
- **Problèmes rencontrés :** la page 404 s'affiche pendant le chargement (streaming) : on ne peut pas la vérifier en lisant le HTML brut → vérification dans un vrai onglet.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Textes des sections » : tous les petits textes FR/EN non modifiables ailleurs (formulaire de contact et ses erreurs, salle de cinéma), plus les textes de l'interface du code (menu, pied de page, projets, 404) avec le code comme valeur par défaut. Libellés clairs, groupes avec sommaire, validation navigateur + serveur, site à jour aussitôt. Un seul module.
- **Vérification :** les 178 champs (89 textes × 2 langues) sont remplis ; réenregistrement sans changement → accueil, Parcours (FR/EN) et 404 identiques ; champ vide → erreur claire et curseur dessus ; menu « Projets » → « Réalisations » (menu et pied de page), bouton du formulaire, bouton du billet de cinéma et titre de la 404 modifiés → visibles aussitôt en français, anglais inchangé ; valeurs d'origine remises → site identique ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin Textes des sections`

### Étape 12 — Module Admin « Apparence »
- **Date :** 2026-12-05
- **Prompt initial :**
  > Yes, Apparence
- **Résultat obtenu :**
  1. Page `/admin/apparence` :
     - **Couleurs** : principale, secondaire (encre) et liens, avec pipette et code `#RRGGBB`, bouton « Remettre les couleurs d'origine », aperçu en direct, et vérification en direct de la lisibilité (4 contrôles WCAG AA, 4,5:1 minimum : texte des boutons, couleur principale en mode sombre, texte et pied de page, liens sur fond clair). Une couleur pas assez lisible est refusée (navigateur + serveur).
     - **Polices** : Bricolage Grotesque ou Sora (titres), DM Sans ou Inter (texte), avec un aperçu de chacune.
     - **Mode sombre** : case pour proposer ou non le bouton clair / sombre ; décochée, le bouton disparaît et le site reste clair (même pour un visiteur qui avait choisi le sombre).
     - **Logo** : image (fond transparent conservé, convertie en WebP) qui remplace le logo en texte dans la barre du haut et le pied de page.
  2. Les couleurs remplacent les variables de base du thème (`--orange`, `--encre`, `--orange-fonce`) dans une balise `<style>` : tout le site et l'Admin suivent, sans toucher aux composants.
  3. Les 4 polices sont déclarées une seule fois (`src/lib/polices.ts`, méthode officielle next/font) ; seules les polices par défaut sont préchargées.
- **Problèmes rencontrés :** aucun bloquant. Les pages Admin affichent désormais une durée de cache dans le build (elles lisent les couleurs) mais restent calculées à chaque visite ; les pages publiques restent préparées à l'avance.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Apparence » : 3 couleurs avec contraste WCAG AA vérifié en direct et sur le serveur, polices autorisées seulement (avec aperçu), activation du bouton mode sombre, logo en image (sinon logo texte). Applique-les via les variables du thème, sans couleur en dur dans les composants. Un seul module.
- **Vérification :** réenregistrement sans changement → site identique ; code couleur mal écrit et couleurs illisibles (#1E293B, #FDBA74) refusés avec message clair et rapports affichés ; palette ambre + Sora + Inter + mode sombre désactivé → appliqués sur le site (couleurs et polices relevées dans la page, bouton clair/sombre absent, site clair même avec « sombre » mémorisé) ; logo de test envoyé → visible en haut et dans le pied de page ; tout remis à l'état d'origine → site identique ; `tsc`, lint et build réussis. Image de test laissée dans Storage : `images/logo/1796500812014-6b4f28cd.webp`.
- **Commit :** `feat: module Admin Apparence`

### Étape 12 — Module Admin « SEO »
- **Date :** 2026-12-05
- **Prompt initial :**
  > Yes, SEO
- **Résultat obtenu :**
  1. Page `/admin/seo` : titre du site et description en FR/EN (avec compteur, conseil de longueur non bloquant au-delà de ce que Google affiche : 60 et 155 caractères), image de partage (convertie en JPG, lue par tous les réseaux, format conseillé 1200 × 630), et **aperçu en direct** du résultat Google et du lien partagé, en français et en anglais.
  2. Sur le site : avec une image de partage, les réseaux reçoivent une grande carte (`twitter:card = summary_large_image`) en plus des balises Open Graph.
  3. Champ image partagé (`ChampImage`) : options facultatives `format` (JPEG), `aide` et `onChemin` (nouveau chemin transmis pour l'aperçu) ; les autres modules ne changent pas.
- **Problèmes rencontrés :** l'aperçu ne montrait pas la nouvelle image : il relisait le champ caché au « prochain affichage » (`requestAnimationFrame`), que le navigateur met en pause dans un onglet caché → le champ image transmet directement le nouveau chemin.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « SEO » : titre et description FR/EN avec conseils de longueur Google, image de partage 1200 × 630 en JPG, aperçu en direct Google + lien partagé. Validation navigateur + serveur, balises du site à jour aussitôt. Un seul module.
- **Vérification :** réenregistrement sans changement → balises `title`, `description`, `og:*`, `twitter:*` identiques (FR et EN) ; titre de 3 caractères et description vide refusés, conseil affiché au-delà de 155 caractères, aperçu mis à jour en direct ; titre modifié + image de partage → balises du site mises à jour (titre en français seulement, `og:image` en .jpg, grande carte) ; tout remis → balises identiques à l'état de départ ; `tsc`, lint et build réussis. Images de test laissées dans Storage : `images/partage/1796501269130-fbd0a29f.jpg`, `images/partage/1796501362211-237c8bdb.jpg`.
- **Commit :** `feat: module Admin SEO`

### Étape 12 — Module Admin « Messages »
- **Date :** 2026-12-05
- **Prompt initial :**
  > Yes, Messages
- **Résultat obtenu :**
  1. Page `/admin/messages` : les messages du formulaire de contact, du plus récent au plus ancien, avec nom, e-mail, date (heure de Dakar) et texte complet (retours à la ligne gardés, contenu affiché comme du texte, jamais interprété).
  2. Filtres « Tous (n) » / « Non lus (n) », pastille « Nouveau », bouton « Tout marquer comme lu », bascule lu / non lu par message : le compteur du menu se met à jour aussitôt.
  3. « Répondre par e-mail » ouvre la messagerie avec l'adresse et l'objet déjà remplis ; « Supprimer » demande toujours une confirmation (le focus démarre sur « Annuler »).
  4. Pagination par 20 messages ; une page qui n'existe plus affiche la dernière page au lieu d'une erreur.
- **Problèmes rencontrés :** une adresse avec un numéro de page trop grand (`?page=99`, ou après avoir supprimé le dernier message de la dernière page) faisait planter la page → on compte d'abord les messages, puis on ramène la page demandée à la dernière page existante.
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Messages » : liste des messages du formulaire de contact (récents en premier), filtre tous / non lus, lu / non lu, tout marquer comme lu, répondre par e-mail, suppression avec confirmation, pagination robuste. Chaque action revérifie l'administratrice. Un seul module.
- **Vérification :** 2 messages de test envoyés par le formulaire public → visibles dans l'Admin (dates, retours à la ligne, compteurs, pastille du menu « 3 non lus ») ; marquer lu → compteurs et pastille mis à jour ; filtre « Non lus » ; suppression annulée → rien supprimé ; suppression confirmée → message retiré, focus sur le suivant ; « Tout marquer comme lu » → « vous êtes à jour » ; `?page=99` → dernière page ; aucun débordement sur mobile ; messages de test supprimés et ancien message remis en « non lu » (état de départ) ; `tsc`, lint et build réussis.
- **Commit :** `feat: module Admin Messages`

### Étape 12 — Module Admin « Sécurité »
- **Date :** 2026-12-05
- **Prompt initial :**
  > Étape suivante (contenu choisi : changer le mot de passe, déconnecter partout, infos du compte, bilan de sécurité)
- **Résultat obtenu :**
  1. Page `/admin/securite`, dernier module de l'Admin : adresse de connexion, date de dernière connexion et de création du compte (heure de Dakar).
  2. **Changer le mot de passe** : l'ancien est redemandé (vérifié par Supabase, 5 essais ratés maximum par quart d'heure), nouveau mot de passe de 12 à 72 caractères tapé deux fois, différent de l'ancien, indicateur de solidité, case « Déconnecter mes autres appareils » cochée par défaut. Champs compatibles avec les gestionnaires de mots de passe, vidés après un changement réussi.
  3. **Déconnecter tous les appareils**, toujours avec confirmation (focus sur « Annuler »).
  4. **Bilan de sécurité** automatique, vu « comme un visiteur » : inscriptions publiques fermées, messages illisibles pour le public, clé secrète absente du site ; plus 4 rappels à vérifier soi-même.
- **Problèmes rencontrés :** aucun dans le code. La session Admin avait expiré avant les tests : l'administratrice s'est reconnectée elle-même (Claude ne tape jamais son mot de passe).
- **Prompt amélioré :**
  > Lis les règles. Crée le module Admin « Sécurité » : infos du compte, changement de mot de passe (ancien redemandé, 12 caractères minimum, confirmation, solidité, option déconnecter les autres appareils), déconnexion de tous les appareils avec confirmation, bilan de sécurité automatique. Chaque action revérifie l'administratrice. Ne tape jamais mon mot de passe. Un seul module.
- **Vérification :** bilan « Conforme » sur les 3 points ; refus dans le navigateur (champs vides, trop court, différent de l'actuel, confirmation différente, focus sur le premier champ en erreur) ; solidité « Faible » pour `aaaaaaaaaaaa1` et `motdepasse12345`, « Excellente » pour une phrase variée ; un faux mot de passe actuel refusé par le serveur sans rien changer ; confirmation « Déconnecter tous les appareils » annulée → toujours connectée ; aucun débordement sur mobile ; `tsc`, lint et build réussis. Le vrai changement de mot de passe et la vraie déconnexion globale sont à tester par l'administratrice elle-même.
- **Commit :** `feat: module Admin Sécurité`

### Étape 13 — Tester la sécurité
- **Date :** 2026-12-05
- **Prompt initial :**
  > oui commite les et passe à l'étape 13 14 15
- **Résultat obtenu :** une seule étape traitée (règle « un prompt, une tâche ») : 23 tests de sécurité sur ce projet uniquement, rapport dans `docs/RAPPORT_SECURITE.md`.
  1. **Accès Admin sans connexion** : 14 adresses de l'Admin, adresses détournées, faux cookie de connexion, appel direct des actions de l'Admin → tout renvoie vers la page de connexion ; les 27 actions et 16 lectures de l'Admin revérifient l'administratrice.
  2. **Base de données avec la clé publique** : ajout, modification, lecture des messages, suppression, envoi de fichiers dans le stockage → tout refusé par les règles RLS.
  3. **Code dans les champs** (`<script>`, `<img onerror>`, `DROP TABLE`…) dans le formulaire de contact et dans un champ de l'Admin → affiché comme simple texte, jamais exécuté.
  4. **Fichiers interdits** envoyés directement au serveur (HTML, SVG avec script, `.exe` renommé, PDF, fichiers trop lourds) → tous refusés, photo inchangée.
  5. **Clés secrètes** : aucune dans le code, dans tout l'historique Git ni dans les fichiers envoyés au navigateur.
- **Problème rencontré :** le serveur n'envoyait **aucun en-tête de sécurité** (un autre site pouvait afficher l'Admin dans un cadre invisible : « clickjacking ») et annonçait « Next.js » → ajout des en-têtes dans `next.config.ts` (cadres interdits, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HTTPS obligatoire) et suppression de `X-Powered-By`.
- **Prompt amélioré :**
  > Lis les règles. Étape 13 : teste la sécurité de ce projet uniquement : accès direct aux adresses Admin sans connexion (et avec un faux cookie), écriture dans chaque table et dans le stockage avec la clé publique, code dans les champs de texte (public et Admin), fichiers interdits envoyés directement au serveur, recherche de clés secrètes dans le code, l'historique Git et le navigateur. Corrige ce qui échoue, remets les données de test dans leur état de départ et écris un mini rapport (test, résultat, correction).
- **Vérification :** en-têtes présents sur toutes les pages (y compris les redirections et la 404), affichage dans un cadre bloqué, enregistrement Admin et site public toujours fonctionnels ; messages et texte de test supprimés ou remis ; `tsc`, lint et build réussis. 3 risques restants notés dans le rapport (messages envoyés directement à Supabase, limites d'essais en mémoire, pas de `script-src`).
- **Commit :** `feat: tests de sécurité et en-têtes de protection`

### Étape 14 — Tester la qualité
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, commit + étape 14
- **Résultat obtenu :** rapport dans `docs/RAPPORT_QUALITE.md`.
  1. **Lighthouse** (version de production, mobile et ordinateur) : 100 en accessibilité et en bonnes pratiques sur toutes les pages (objectif du brief : 90), 100 en SEO sur le site public ; performance 98-100, sauf la page Parcours (≈ 84).
  2. **Téléphone, tablette, ordinateur** (375, 768, 1280 px) sur 19 pages : aucun débordement, zones cliquables conformes ; **axe** (WCAG 2.2 AA) : 14 pages Admin sur 14 sans erreur.
  3. **5 anomalies corrigées** : page 404 de l'Admin (page anglaise brute de Next.js → page en français avec le menu) ; rouge d'erreur illisible en mode sombre (#F87171, décision validée) ; texte des boutons rouges en sombre (blanc pur) ; aperçu Apparence noir en mode sombre ; textes sous 14 px (nouvelle taille « étiquette » 12 px, décision validée, ajoutée dans REGLES_DESIGN.md).
- **Problèmes rencontrés :** Lighthouse refuse de noter une page qui renvoie le code 404 → page 404 vérifiée avec axe. Le score de performance variait de 98 à 71 pour la même page quand l'ordinateur était occupé → il sera remesuré sur Vercel. Lighthouse ne teste que le mode clair → contrastes du mode sombre vérifiés à part avec axe, ce qui a révélé 3 problèmes.
- **Prompt amélioré :**
  > Lis les règles. Étape 14 : lance Lighthouse sur la version de production (accueil FR/EN, détail projet, parcours, connexion) en mobile et ordinateur ; teste toutes les pages publiques et Admin en 375, 768 et 1280 px (débordement, taille des zones cliquables) ; vérifie l'accessibilité de l'Admin et les contrastes du mode sombre avec axe. Corrige ce qui est sous 90 ou non conforme, demande-moi avant tout choix de design, et écris un rapport.
- **Vérification :** après corrections, contrastes du mode sombre conformes, Lighthouse toujours à 100 (accessibilité, bonnes pratiques, SEO public), page 404 Admin vérifiée sur trois adresses ; outils de test retirés (fichier axe temporaire, variables du navigateur) ; `tsc`, lint et build réussis. Relecture par un camarade : à faire par Mame Bousso.
- **Commit :** `fix: corrections qualité (404 Admin, contrastes mode sombre, taille étiquette)`

### Étape 15 — Mettre en ligne sur Vercel
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, étape 15
- **Résultat obtenu :** site en ligne à l'adresse **https://mamebousso.vercel.app**.
  1. Vérifications avant l'envoi : compilation de production réussie, aucune clé, aucun fichier de `ref/` ni donnée personnelle (date de naissance, téléphone) dans ce qui part sur GitHub (dépôt public), images servies par Supabase et non par le dossier local ignoré.
  2. 17 commits (étapes 9 à 14) envoyés sur GitHub avec l'accord de Mame Bousso.
  3. Projet importé dans Vercel (plan gratuit Hobby, réglages Next.js par défaut), avec les deux variables d'environnement publiques (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). Intégration Supabase de Vercel volontairement refusée : elle aurait ajouté la clé secrète `service_role`.
  4. Adresse renommée de `portfolio-alpha-rose-…vercel.app` en `mamebousso.vercel.app` (l'ancienne redirige vers la nouvelle).
  5. Supabase (Authentication › URL Configuration) : « Site URL » passée de `http://localhost:3000` à l'adresse Vercel.
- **Problèmes rencontrés :** l'IA n'a pas le droit de saisir une clé dans un site → valeurs copiées dans le presse-papiers sans être affichées, collées par Mame Bousso, puis presse-papiers vidé. Vercel a demandé une vérification d'identité par code e-mail, faite par Mame Bousso, comme les connexions à Vercel, GitHub et Supabase.
- **Prompt amélioré :**
  > Lis les règles. Étape 15 : vérifie que la compilation réussit et que rien de secret ou personnel ne part sur GitHub, puis guide-moi pour envoyer le code, importer le projet dans Vercel avec les seules variables publiques de Supabase, donner une adresse lisible au site et mettre à jour l'adresse du site dans Supabase Auth. Je fais moi-même les connexions et la saisie des clés. Vérifie ensuite le site en ligne.
- **Vérification :** en ligne, pages FR, EN, Parcours, 404 et redirection de l'Admin correctes ; 6 en-têtes de sécurité présents ; aucune erreur dans la console ; connexion à l'Admin réussie par Mame Bousso ; bilan de sécurité de l'Admin entièrement « Conforme » en production.
- **Commit :** `docs: journal étape 15 (mise en ligne Vercel)`

### Étape 16 — Tester en production
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, étape 16
- **Résultat obtenu :** sur https://mamebousso.vercel.app :
  1. **Modifier un contenu depuis l'Admin** : texte du pied de page changé dans Admin › Textes → visible aussitôt sur le site public, puis texte d'origine remis.
  2. **Formulaire de contact** : message de test envoyé depuis le site en ligne → reçu dans Admin › Messages (marqué « Nouveau »).
  3. **Partage du lien** : titre et description présents, mais **aucune image de partage** (champ vide dans Admin › SEO). Le portrait seul, recadré en rectangle, coupait le visage → image 1200 × 630 créée avec l'accord de Mame Bousso (fond bleu nuit, nom avec « Thioune. » sur l'orange comme dans le Hero, métier, adresse du site, portrait entier) et enregistrée depuis l'Admin. Toutes les pages l'annoncent maintenant (grande carte).
  4. **Sécurité refaite en ligne** : Admin inaccessible sans connexion (même avec un faux cookie), 19 tables sur 19 protégées par RLS, 6 en-têtes de sécurité, dépôt GitHub sans `.env.local` ni `ref/` (`docs/RAPPORT_SECURITE.md`, section 8).
  5. **Lighthouse en ligne** : 100 en accessibilité et bonnes pratiques partout, SEO 100 sur le site public, performance 96-100 sauf Parcours sur mobile (83) ; rapports de l'accueil gardés dans `docs/lighthouse/` (`docs/RAPPORT_QUALITE.md`, section 5).
- **Problèmes rencontrés :** image de partage manquante (contenu non rempli, pas un bug) ; recadrage du portrait vertical qui coupait le visage → image horizontale dédiée, montrée avant l'envoi ; page Parcours sous 90 sur mobile à cause des animations de la salle de cinéma.
- **Prompt amélioré :**
  > Lis les règles. Étape 16 sur l'adresse Vercel : modifie un texte depuis l'Admin et vérifie le site public (puis remets-le), envoie un message de test et lis-le dans l'Admin, vérifie les balises de partage (titre, description, image) et l'aperçu réel de l'image. Refais les tests de sécurité principaux et Lighthouse en ligne, mets à jour les rapports. Demande-moi avant tout choix de contenu.
- **Vérification :** chaque test refait par une lecture réelle du site en ligne ; image de partage vérifiée (1200 × 630, 104 Ko, visage entier) ; texte du pied de page revenu à l'original.
- **Commit :** `test: tests en production (contenu, contact, partage, sécurité, Lighthouse)`

### Étape 16 bis — Performance mobile de la page Parcours
- **Date :** 2026-12-05
- **Prompt initial :**
  > Améliorer la performance mobile de la page Parcours (83 sur mobile, Total Blocking Time 640 ms), sans changer l'apparence ni le contenu.
- **Résultat obtenu :** la cause n'était pas les animations mais **le son**. À l'arrivée sur la page, le navigateur préparait toute l'ambiance sonore (sa « table de mixage » audio et ses bruits de pellicule), alors qu'il n'a pas le droit de jouer du son avant un clic du visiteur. Sur un téléphone, cela bloquait la page plusieurs centaines de millisecondes. Désormais, le code du son est téléchargé à part (import dynamique) et l'ambiance n'est créée qu'au premier clic ou à la première touche, ou tout de suite si le visiteur vient de cliquer (sur le billet « Entrer dans la salle », par exemple). Un seul fichier modifié : `src/components/public/cinema/SalleCinema.tsx`.
  - Lighthouse mobile en production locale : **performance 83-87 → 99-100**, temps de blocage (TBT) **≈ 600 ms → ≈ 50 ms**, accessibilité toujours 100, affichage toujours en 1,1 s.
- **Problèmes rencontrés :** la piste annoncée (bibliothèque `motion`) était fausse : la page n'utilise pas `motion`, ses animations sont en CSS. La mesure pas à pas (chronométrage dans le navigateur) a montré que la création du son coûtait à elle seule ≈ 30 ms sur ordinateur, soit ≈ 120 ms sur un téléphone simulé 4 fois plus lent, en plus du blocage du lecteur audio.
- **Prompt amélioré :**
  > Lis les règles. Page Parcours : Lighthouse mobile à 83 à cause du Total Blocking Time. Mesure d'abord ce qui bloque vraiment (Lighthouse en production, détail des tâches longues), puis corrige seulement la cause, sans changer l'apparence, le contenu ni le son. Vérifie que le son démarre toujours (arrivée par le billet et premier clic), et donne les scores avant / après.
- **Vérification :** 3 passages Lighthouse mobile (99, 100, 100) ; dans le navigateur, le son démarre au premier clic et aussitôt quand on arrive par le billet ; « Couper le son » et « réduire les animations » inchangés ; `tsc --noEmit`, `npm run lint` et `npm run build` réussis.
- **Commit :** `perf: son de la salle de cinéma chargé seulement quand il peut jouer`

### Étape 17 (1/2) — Finaliser : README et contenus provisoires
- **Date :** 2026-12-05
- **Prompt initial :**
  > Oui, étape 17
- **Résultat obtenu :**
  1. **README.md** écrit : présentation du projet et liens, contenu du site, stack, organisation du code, installation locale (Supabase, compte administratrice, variables d'environnement, commandes), mise en ligne, guide des 13 modules de l'Admin, sécurité, liste de la documentation.
  2. **Contenus provisoires repérés** sur le site en ligne : faux numéro WhatsApp « +221 77 000 00 00 » visible (Contact et pied de page) ; chiffre clé « 2 — prix au Hackathon » qui se lit « deux prix » au lieu de « 2e prix » ; CV pas encore en ligne ; projet IKIGAÏ Market sans image de couverture. Corrections de contenu faites par Mame Bousso depuis l'Admin.
  3. **WhatsApp facultatif** (choix de Mame Bousso : pas de numéro public) : un champ vide laissait « WhatsApp : » sans numéro → la ligne disparaît dans la section Contact, et la colonne Contact du pied de page renvoie alors vers le formulaire (texte « Me contacter », modifiable dans Admin › Textes).
- **Problèmes rencontrés :** l'Admin acceptait déjà un WhatsApp vide, mais le site public ne le prévoyait pas → correction de 2 composants (`Contact.tsx`, `PiedDePage.tsx`). Une autre session travaillait en même temps sur la page Parcours → aucun fichier commun modifié, commits séparés.
- **Prompt amélioré :**
  > Lis les règles. Étape 17 : repère tous les contenus encore provisoires du site en ligne (faux numéros, textes d'exemple, images ou fichiers manquants) et donne-moi la liste à corriger moi-même dans l'Admin. Écris le README (projet, stack, installation locale, utilisation de l'Admin) sans aucun secret. Demande-moi avant tout changement de contenu.
- **Vérification :** `tsc --noEmit` et lint réussis ; page d'accueil inchangée tant que le numéro est rempli ; le cas « champ vide » est vérifié en ligne après publication.
- **Commit :** `docs: README et WhatsApp facultatif (étape 17)`

### Étape 17 bis — Repenser le design : badge suspendu dans le Hero
- **Date :** 2026-12-07
- **Prompt initial :**
  > Maintenant j'aimerais repenser le design […] ma photo en forme de badge qui descend, qui se charge et qui monte du haut vers le bas et descend. C'est ça que je veux remettre ici.
- **Résultat obtenu :** le badge de mon ancien portfolio recréé à la place de la photo du Hero (choix validés : badge blanc à bandeau orange, cordon orange). Au chargement, il tombe, se balance puis fait un tour ; au clic, il se retourne et montre au dos mon e-mail et mes réseaux. Halo, cercle orange et cartes flottantes conservés. Textes du badge modifiables dans Admin › Textes (groupe « Badge du Hero »). Exception aux 600 ms notée dans `REGLES_DESIGN.md`.
- **Problèmes rencontrés :** les cartes flottantes cachaient mon nom, puis les liens au dos du badge → cartes replacées et effacées quand le badge est retourné ; l'e-mail était coupé au dos → passage à la ligne ; sur mobile, le badge débordait sur la marge du bas → hauteur pleine réservée à l'ordinateur.
- **Prompt amélioré :**
  > Lis les règles. Retouche ciblée du Hero : remplace la photo par un badge suspendu (lien vers l'ancien portfolio en exemple) : badge blanc à bandeau orange, cordon orange, photo au recto, e-mail et réseaux au verso. Animation à l'arrivée (chute, balancement, un tour), désactivée avec « réduire les animations ». Garde le halo et les cartes, sans qu'elles cachent le visage ou le texte. Vérifie sur mobile, ordinateur et en mode sombre.
- **Vérification :** `tsc --noEmit`, lint et build réussis ; testé sur ordinateur et mobile, en mode clair et sombre, en FR et EN ; retournement au clic et au clavier, face cachée inaccessible au clavier (`inert`).
- **Commit :** `feat: badge suspendu dans le Hero (chute, balancement, retournement)`

### Étape 17 ter — Hero centré et badge dans « À propos »
- **Date :** 2026-12-07
- **Prompt initial :**
  > Je veux que tu centres les informations […] comme sur le portfolio de Montana […] avec le même design, ne change rien au fond. Et dans une deuxième section, peut-être à propos, tu mets la photo de la carte […] les badges autour, qu'ils viennent avec des animations en tombant. […] Pour le badge, quand tu mets le curseur dessus, ça s'incline un peu sans pour autant perturber le lecteur.
- **Résultat obtenu :** analyse du portfolio de Montana (Hero centré, apparitions mot par mot, encre qui suit la souris, badge suspendu dans « À propos »). Hero passé en une colonne centrée, mêmes styles, blocs qui apparaissent l'un après l'autre. Badge déplacé dans « À propos » (au-dessus des chiffres clés) : animations lancées quand la section arrive à l'écran, cartes qui tombent l'une après l'autre en rebondissant, inclinaison légère (6° max) sous la souris. Avant, j'avais aussi demandé des cartes plus petites (retouche commitée à part).
- **Problèmes rencontrés :** l'animation du badge, une fois sous le Hero, se serait jouée sans être vue → déclenchement au défilement (IntersectionObserver). Le lint refusait un changement d'état direct dans `useEffect` → vérification de « réduire les animations » déplacée au moment où la section devient visible. Pour les cartes, j'ai dû préciser « mêmes positions, juste plus petites » après un premier essai qui les éloignait du badge.
- **Prompt amélioré :**
  > Lis les règles. Hero : centre tous les éléments sur une colonne comme portfolio-montana-pxl.vercel.app, sans changer couleurs, polices ni fond. Déplace le badge et ses cartes dans « À propos » : animations lancées à l'arrivée de la section, cartes qui tombent l'une après l'autre, inclinaison légère sous la souris (lecture non gênée). Respecte « réduire les animations ». Vérifie mobile et ordinateur.
- **Vérification :** `tsc --noEmit`, lint et build réussis ; testé sur ordinateur et mobile (aucun débordement horizontal), inclinaison mesurée (environ 3° au survol), retournement toujours fonctionnel.
- **Commit :** `feat: Hero centré et badge déplacé dans À propos (inclinaison, cartes animées)`

### Étape 17 quater — « À propos » aéré, nouveaux blocs de compétences, animations
- **Date :** 2026-12-07
- **Prompts initiaux (résumés) :**
  > La partie à propos doit être sur la même ligne que le badge […] « Ce que j'apporte » dans une autre section […] le badge et ses cartes, c'est un ensemble : si tu diminues le badge, tu diminues les cartes et tu gardes leur place.
  > Montage vidéo doit être un bloc à part, « Audiovisuel », et un bloc social media / community manager. Regarde mon CV.
  > Ne mentionne plus jamais le montant du prix du hackathon, seulement « 2e prix ». Supprime-le dans tout le site.
  > Fais plus d'animations, dont un effet qui suit la souris.
- **Résultat obtenu :**
  1. « À propos » sur une ligne : titre et texte (colonne étroite) à gauche, badge à droite, réduit à 88 % avec ses cartes ; « Ce que j'apporte » et les chiffres clés deviennent une section à part.
  2. 6 blocs de compétences : ajout de « Social media & community management » et « Audiovisuel » (contenus tirés du CV), 2 nouvelles icônes autorisées dans la base (migration), « Montage vidéo » déplacé (pas supprimé).
  3. Montant du prix retiré partout : 8 textes dans Supabase (projet, expérience, scène du Parcours, FR/EN) et 3 fichiers du projet ; vérifié en ligne (0 mention).
  4. Animations inspirées du portfolio Montana mais adaptées à la DA : encre orange qui suit la souris dans le Hero, nom qui apparaît mot par mot, apparitions douces au défilement.
- **Problèmes rencontrés :** réduire seulement le badge déformait l'ensemble → réduction d'un seul bloc (badge + cartes). Ajouter des blocs avec de nouvelles icônes aurait fait planter la section en ligne si la base changeait avant le code → code mis en ligne d'abord, script SQL ensuite. Supabase a signalé à tort une « table sans RLS » → option qui garde la protection, puis vérification qu'un visiteur ne peut rien écrire. Sur mobile, le halo du badge créait un défilement horizontal → corrigé.
- **Prompt amélioré :**
  > Lis les règles. Ajoute un effet qui suit la souris dans le Hero, inspiré de portfolio-montana-pxl.vercel.app mais dans ma couleur principale, léger (rien quand la souris est immobile, coupé sur mobile et avec « réduire les animations »), plus des apparitions au défilement et un titre mot par mot. Vérifie en clair et en sombre.
- **Vérification :** `tsc --noEmit`, lint et build réussis ; testé en local (ordinateur, mobile, clair/sombre) ; blocs et retrait du montant vérifiés sur le site en ligne en FR et EN.
- **Commits :** `feat: À propos sur une ligne avec le badge, « Ce que j'apporte » en section à part` · `docs: retrait du montant du prix du hackathon (seul « 2e prix » est mentionné)` · `feat: blocs de compétences Audiovisuel et Social media & community management` · `feat: encre orange qui suit la souris, nom mot par mot et apparitions au défilement`

### Étape 17 quinquies — Effet souris : de l'encre à la constellation
- **Date :** 2026-12-07
- **Prompts initiaux (résumés) :**
  > C'est trop sombre, le truc noir qui ressemble à de la fumée : fais quelque chose de plus digital, plus clair.
  > C'est trop foncé, je veux quelque chose de discret mais remarquable.
  > C'est trop basique, juste des bulles : je veux stylisé, simple, comme de la fumée. Propose autre chose.
- **Résultat obtenu :** après une traînée claire avec des pixels (« juste des bulles ») et des volutes de fumée, Claude a présenté 4 démos interactives à essayer avec la souris (fil d'encre, grille lumineuse, fumée vaporeuse, constellation). Choix : la **constellation**, des points orange semés autour du curseur, reliés par des fils fins, qui s'effacent en 1,5 s. Puis changement d'avis pour la **grille de points lumineuse** : une grille invisible au repos, dont les points s'allument en orange autour du curseur et s'éteignent en 0,8 s (premier essai trop pâle et trop court → plus lumineux, traînée plus longue).
- **Problèmes rencontrés :** les dégradés « vers transparent » donnaient un bord noir → couleur convertie et fondue vers elle-même. Les retours « plus clair », « plus discret » corrigeaient l'intensité mais pas le style.
- **Prompt amélioré :**
  > Propose-moi 3 ou 4 effets de souris très différents, en démos à essayer, dans ma couleur principale et discrets. Je choisirai, puis tu l'intègres dans le Hero et tu vérifies en clair et en sombre.
- **Leçon :** quand on n'arrive pas à décrire ce qu'on veut, demander plusieurs pistes à essayer va plus vite que corriger une seule version ; et avec les démos sous la main, essayer une autre piste ne coûte presque rien.
- **Vérification :** prettier, `tsc --noEmit` et lint réussis ; testé dans l'aperçu en clair et en sombre.
- **Commits :** `style: traînée de la souris claire, digitale et discrète` · `style: effet souris en constellation (points reliés par des fils fins)` · `style: effet souris en grille de points lumineuse`

### Étape 17 sexies — Projet IKIGAÏ Market complet et refonte de la salle de cinéma
- **Date :** 2026-12-08
- **Prompts initiaux (résumés) :**
  > IKIGAÏ Market, ce n'est pas que Scrumban et Trello : c'est tout le Référent Digital. Tout ce que j'ai appris à Sonatel Academy, je l'ai appliqué sur ce projet, et j'ai tout réalisé moi-même.
  > Je veux qu'on repense carrément la page Parcours : quelque chose de wow, très moderne, qu'on sache tout de suite que c'est une salle de ciné, avec la projection.
- **Résultat obtenu :**
  1. IKIGAÏ Market (dans Supabase, FR/EN) : catégorie « Référent Digital », description « tout réalisé moi-même », 8 étapes tirées du CV (gestion de projet, étude de marché, identité visuelle, affiches, maquettes Figma, site web et SEO, vidéo, communication) et 8 étiquettes.
  2. Salle de cinéma : Claude a proposé 3 maquettes animées (vue depuis les fauteuils, billet et portes, bande-annonce). Choix : billet + portes, puis vue depuis les fauteuils. Le talon du billet se déchire, les portes de velours s'ouvrent, puis l'écran en perspective, le faisceau plein de poussière, les rangées de fauteuils et la lumière de l'écran qui déborde dans la salle.
- **Problèmes rencontrés :** les portes restent sous la barre de menu (la salle forme son propre « calque ») → gardé, la barre sert de cadre au site. Dans l'éditeur SQL de Supabase, les crochets se ferment tout seuls → requête tapée sur une seule ligne, puis vérifiée caractère par caractère avant de l'exécuter. Il fallait cliquer deux fois (billet de l'accueil, puis un second billet dans la salle) → retour : « un seul clic, que le billet se coupe carrément et lentement, puis les rideaux s'ouvrent » ; le billet de l'accueil se coupe désormais en 1,4 s et les rideaux s'ouvrent tout seuls.
- **Prompt amélioré :**
  > Lis les règles. Propose-moi 3 maquettes animées pour refaire la page Parcours en vraie salle de cinéma (entrée, écran, projection, fauteuils), en gardant mes contenus modifiables dans l'Admin, le son et « réduire les animations ». Je choisis, puis tu codes et tu vérifies sur ordinateur et mobile.
- **Leçon :** voir les pistes en maquette avant de coder évite de refaire le travail ; et on peut combiner deux pistes.
- **Vérification :** prettier, `tsc --noEmit` et lint réussis ; testé dans l'aperçu sur ordinateur et mobile (entrée, bouton « Passer », lecture, pas de défilement horizontal, aucune erreur) ; IKIGAÏ Market vérifié sur le site en ligne.
- **Commits :** `feat: salle de cinéma avec billet d'entrée, portes et vue depuis les fauteuils` · `fix: un seul billet coupé sur l'accueil, puis les rideaux s'ouvrent dans la salle`


### Étape 17 septies — Créations, Publicités, écran de chargement et transitions
- **Date :** 2026-12-08
- **Prompts initiaux (résumés) :**
  > Dans ref, il y a « Affiches & Logo » : prends-les. Inspire-toi du site de Bachir pour montrer mes affiches, sans faire exactement pareil : une section avec « Tout », « Affiches », « Logos », « Brochures ». Le dossier « ikigaï » (3 maquettes) va dans le projet IKIGAÏ.
  > Il y a aussi deux vidéos publicitaires : mets une section « Publicités ». Pas de lien YouTube, mets-les directement dans le site.
  > Fais-moi des pages de chargement comme dans le site de Bachir.
  > (Après la première version) Les affiches éparpillées prennent trop de place : range-les dans un classeur par type ; au clic, elles sortent comme des cartes qu'on distribue, et on les regarde.
  > Ajoute ça dans le classeur logo (4 images collées dans la conversation : IKIGAÏ Market, Roots & Co, Panda Pack, Drepa'Help).
- **Résultat obtenu :**
  1. Claude a étudié le site de Bachir (filtres en pastilles, écran de chargement avec pourcentage, panneau entre les pages), puis proposé une maquette interactive, validée.
  2. Images converties en WebP de 32 à 182 Ko ; vidéos allégées avec ffmpeg (IKIGAÏ : 463 Mo → 16 Mo ; Jumia : 59 Mo → 14 Mo) et une image d'aperçu pour chacune.
  3. Base : tables `creations` et `publicites`, espace de stockage « videos » (50 Mo par fichier), règles RLS, 13 créations, 2 publicités, 3 maquettes ajoutées à la galerie d'IKIGAÏ, textes FR/EN. Puis 4 logos de plus (IKIGAÏ Market, Roots & Co, Panda Pack, Drepa'Help) : le classeur Logos passe à 5 visuels.
  4. Site : section Créations (d'abord filtres + mosaïque, puis, à la demande de Mame Bousso, **un classeur par type** : les visuels dépassent du haut ; au clic, le classeur s'ouvre et ses cartes se distribuent une à une sur une « table » ; clic sur une carte = grande image), section Publicités (vidéo lancée au clic), écran de chargement 0 → 100 %, transition entre les pages.
  5. Admin : nouveau module « Créations et publicités » (ajouter, réordonner, retirer avec confirmation ; images allégées automatiquement ; vidéos envoyées directement dans Supabase grâce à une autorisation d'envoi à usage unique) ; titres et boutons dans « Textes des sections ».
- **Problèmes rencontrés :** les vidéos étaient trop lourdes pour le stockage (limite de 50 Mo) → allégées, et rangées avec les images de départ dans le dossier `public/` du site. Une vidéo de 50 Mo ne peut pas passer par le serveur du site (limite d'envoi) → le navigateur l'envoie directement à Supabase. Les nouveaux textes n'apparaissaient pas en local → le serveur de test gardait une ancienne copie en mémoire ; redémarré. Le logo African Skin & Hair porte le filigrane « baay art » → laissé de côté en attendant la réponse de Mame Bousso.
- **Prompt amélioré :**
  > Lis les règles. Dans ref/« Affiches & Logo » et ref/ikigaï, il y a mes visuels, et deux vidéos dans ref/. Inspire-toi de <site> (filtres, chargement, transitions) sans le copier : montre-moi d'abord une maquette. Allège images et vidéos, rends tout modifiable dans l'Admin, et vérifie sur ordinateur et mobile.
- **Leçon :** une vidéo se prépare comme une image : on l'allège avant de la mettre en ligne ; et on montre une maquette avant de coder. Une galerie doit rester compacte : on range d'abord, on déploie au clic.
- **Vérification :** prettier, `tsc --noEmit` et lint réussis ; testé dans l'aperçu sur ordinateur et mobile (classeurs et distribution des cartes, 3 classeurs côte à côte sur mobile, grande image et flèches, lecture des deux vidéos, chargement 0 → 100 %, transition vers une page projet, galerie IKIGAÏ, enregistrement du module Admin).
- **Commit :** `feat: sections Créations et Publicités, écran de chargement et transitions entre les pages`

---

### Étape 17 decies — Animations inspirées de Blackbuur et menu du bas sur mobile
- **Date :** 2026-12-15
- **Prompts initiaux (résumés) :**
  > Ajoute un peu d'animation, ça en manque. Le portfolio de Blackbuur a beaucoup d'animations, j'adore.
  > Et pour la partie mobile, j'aime bien son menu en bas, avec les icônes.
  > (Ensuite) Il a animé son menu quand on défile ; et tu as recopié son design, change un peu. Fais-moi ça.
  > (Ensuite) Quand je clique sur une rubrique, la pastille orange doit s'y déplacer et on doit voir son nom en gros, comme pour Accueil.
- **Résultat obtenu :**
  1. Claude a étudié le site de Blackbuur (parallaxe, texte qui s'allume, boutons, cartes, chapitres épinglés, menu du bas), puis montré une démo de 5 animations à essayer ; Mame Bousso les a toutes validées.
  2. « À propos » : les paragraphes s'allument mot à mot pendant le défilement (en CSS, sans JavaScript).
  3. Boutons principal et secondaire : cercle de couleur qui part de la souris et libellé qui glisse.
  4. Cartes de projets : légère inclinaison vers la souris.
  5. Accueil : le contenu monte et s'efface en descendant, un halo orange grossit derrière.
  6. Apparitions en cascade dans les grilles (projets, compétences, chiffres, classeurs, publicités).
  7. Mobile : menu du bas flottant avec 5 raccourcis à icônes (Accueil, À propos, Projets, Parcours, Contact). Dessin propre au portfolio (différent de Blackbuur) : une seule pastille orange qui glisse sous la rubrique à l'écran, seule rubrique à afficher son nom ; le menu monte à l'arrivée, se resserre en descendant, montre l'avancée dans la page par un fin trait orange et s'efface quand le clavier est ouvert. Le petit lecteur vidéo flottant remonte au-dessus de ce menu.
- **Problèmes rencontrés :** l'outil de mise en forme du code (Prettier) n'était plus disponible sur l'ordinateur → vérification faite avec TypeScript, le lint et la construction du site. La pastille orange restait sur « Accueil » : sa place était mesurée par rapport au mauvais repère → mesurée depuis le début de la liste, et la rubrique cliquée est gardée pendant que la page défile vers elle.
- **Prompt amélioré :**
  > Inspire-toi des animations de <site> sans le copier : montre-moi d'abord une démo à essayer, puis applique celles que je choisis. Respecte « réduire les animations » et vérifie sur mobile.
- **Leçon :** une démo qu'on peut toucher vaut mieux qu'une description : on choisit une animation en la voyant bouger.
- **Vérification :** `tsc --noEmit`, lint et `next build` réussis ; testé dans l'aperçu à 1280 px (texte qui s'allume, boutons, inclinaison, profondeur de l'accueil) et à 375 px en mode clair et sombre (menu du bas, rubrique active, pas de défilement horizontal).
- **Commit :** `feat: animations inspirées de Blackbuur et menu du bas sur mobile`

---

### Étape 17 nonies — Petit lecteur flottant pour les publicités
- **Date :** 2026-12-08
- **Prompt initial (résumé) :**
  > C'est parfait que la vidéo s'ouvre en grand. Mais si on continue de faire défiler la page, il faut une lecture flottante, avec la possibilité de la fermer ou de la mettre en pause.
- **Résultat obtenu :** quand on fait défiler la page pendant une vidéo agrandie, elle se réduit en petit lecteur dans le coin en bas à droite et continue de jouer sans repartir à zéro. Boutons : pause / reprendre, agrandir (retour en grand au même moment de la vidéo), fermer. Une seule vidéo à la fois. 3 nouveaux textes (migration 11), modifiables dans Textes des sections.
- **Problèmes rencontrés :** sur mobile, le titre ne tenait pas dans le petit lecteur d'une vidéo verticale → masqué à l'écran (toujours lu par les lecteurs d'écran).
- **Prompt amélioré :**
  > Quand on fait défiler la page pendant une vidéo agrandie, réduis-la en petit lecteur flottant (pause, agrandir, fermer) qui continue la lecture ; vérifie sur mobile avec la vidéo verticale.
- **Leçon :** pour que la vidéo ne recommence pas, on garde le même lecteur et on change seulement sa taille et sa place.
- **Vérification :** prettier, `tsc --noEmit`, lint et `next build` réussis ; testé à 1280 px (Jumia) et 375 px (IKIGAÏ) : réduction au défilement, pause, reprise au même moment (9,8 s), Échap.
- **Commit :** `feat: petit lecteur flottant pour les publicités pendant le défilement`

---

### Étape 17 octies — Logo African Skin & Hair, étiquettes du badge sur mobile et vidéos agrandies
- **Date :** 2026-12-08
- **Prompt initial (résumé) :**
  > Les personnes filmées dans les vidéos sont d'accord. Le logo African Skin & Hair (signature « baay art ») est mon ancien logo. Sur mobile, les étiquettes « Actuellement » et « Certifiée » ne sont pas au même endroit que sur la version web : je les veux sur le badge, comme sur ordinateur (capture jointe).
  > (Ensuite) Pour la section vidéo : quand on lance une vidéo, elle doit s'ouvrir, s'agrandir, et on la regarde.
- **Résultat obtenu :**
  1. Logo African Skin & Hair converti en WebP (18 Ko) et ajouté au classeur « Logos » (6 visuels), migration 9.
  2. Badge de l'« À propos » : sur mobile, les 3 étiquettes sont maintenant sur les bords du badge, aux mêmes hauteurs que sur ordinateur (avant : une près du cordon, une sous le badge, la troisième masquée). Elles sont un peu plus petites sur mobile pour ne pas sortir de l'écran.
  3. Publicités : au clic sur « Lire », la vidéo s'ouvre en grand par-dessus la page (fond sombre, effet d'agrandissement) et démarre ; ✕, Échap ou clic à côté la referment. Nouveau texte « Fermer la vidéo » (migration 10, modifiable dans Textes des sections).
- **Problèmes rencontrés :** à la première hauteur, « Certifiée » cachait le début du nom sur mobile → remontée un peu (55 % au lieu de 60 %).
- **Prompt amélioré :**
  > Sur mobile, place les étiquettes du badge aux mêmes endroits que sur ordinateur (capture jointe), sans cacher le visage ni le nom ; vérifie sur un écran de 375 px.
- **Leçon :** une capture d'écran vaut mieux qu'une longue description : elle montre exactement le résultat attendu.
- **Vérification :** prettier, `tsc --noEmit`, lint et `next build` réussis ; vérifié dans l'aperçu à 390 px (étiquettes sur le badge) classeur Logos à 6 visuels, vidéos agrandies testées à 390 px et 1280 px (lecture automatique, fermeture par ✕ et Échap).
- **Commit :** `feat: logo African Skin & Hair, badge mobile comme sur ordinateur et vidéos agrandies au clic`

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
