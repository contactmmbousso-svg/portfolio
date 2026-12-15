# REGLES_DESIGN.md

> Étape 2. Règle : aucune case ne doit rester vide. L'IA doit lire ce fichier avant de produire la moindre interface.
> Statut : **validé par Mame Bousso le 2026-12-04** (version 1). Toute modification doit être validée par elle et notée dans le journal de prompts.

## 1. Identité et ambiance
- Nom du portfolio : Mame Bousso THIOUNE — Portfolio
- Logo : provisoire = texte « Mame Bousso » en Bricolage Grotesque 800, couleur encre, avec un point final orange (« Mame Bousso. ») ; sera remplacé par le logo orange (image envoyée depuis l'Admin)
- Public visé : recruteurs (priorité) et clients en freelance
- 3 mots qui décrivent l'ambiance : **lumineux, structuré, chaleureux**
- Inspirations :
  1. *Hawra Graphics* (image) : la composition du Hero — portrait mis en valeur par une **lumière orange derrière la personne**, éléments superposés autour. (Couleurs sombres et rouges **rejetées**.)
  2. *Randy Fahmi* (image) : la couleur vive qui **ressort en aplats** (formes pleines derrière la photo, soulignements), sur fond clair. Repris en **orange** au lieu du jaune.
  3. *bachirjeeng.netlify.app* : les **animations** au défilement (apparitions, compteurs, bandeau de logos qui défile) et les **cartes superposées** sur la photo du Hero (« Actuellement… », « Formé à… »).
  4. *blackbuur.pro* : la **propreté**, beaucoup d'air, boutons en forme de pilule, une seule couleur vive qui guide l'œil, process en étapes numérotées. (Son fond noir n'est utilisé que pour **notre mode sombre**.)
- Ce que je ne veux surtout pas : fond sombre par défaut, rouge, ambiance lourde, surcharge, plus d'une couleur vive.

## 2. Couleurs (codes hexadécimaux)
- Couleur principale : **Orange #F97316** (provisoire : sera ajustée au code exact du futur logo, depuis le module Apparence de l'Admin)
- Couleur secondaire : Encre #0F172A (titres, bouton secondaire, pied de page)
- Couleur d'accent (boutons, liens) : boutons = fond #F97316 + texte #0F172A ; liens et petits textes orange = **#C2410C** (lisible sur blanc)
- Fond clair / Fond sombre : #FFFFFF (surface douce #FFF7ED) / #0B0B0C (surface #161616)
- Texte principal / Texte secondaire : clair → #0F172A / #475569 ; sombre → #F5F5F4 / #A8A29E
- Couleurs d'état (succès, erreur, avertissement) : #16A34A / #DC2626 / #D97706
  - **Mode sombre (ajout du 2026-12-05, étape 14, validé par Mame Bousso)** : les textes d'erreur passent en rouge clair **#F87171** (le #DC2626 n'atteint pas le contraste 4,5 sur fond noir) ; les boutons rouges gardent #DC2626 avec un texte blanc #FFFFFF.
- **Règle d'usage des couleurs (ajout du 2026-12-04, demandé par Mame Bousso)** — esprit de blackbuur.pro, transposé en **orange + blanc** :
  - **Seules l'orange et le blanc dominent.** Les fonds de section sont **blancs** ; l'orange sert d'accent fort : boutons principaux, mots clés des titres, grands cercles et formes derrière la photo, numéros, soulignements, et parfois **une bande pleine orange** (texte encre dessus).
  - **L'encre (bleu nuit) en aplat est réservée au pied de page.** Ailleurs, elle sert uniquement de couleur de texte (lisibilité) ; pas de boutons ni de blocs bleu nuit sur le site public.
  - **La surface douce #FFF7ED n'est plus un fond de section.** Elle reste possible, très ponctuellement, pour un petit détail (survol, emplacement d'image vide).
  - Bouton secondaire : contour orange, texte orange foncé (#C2410C), rempli d'orange au survol.
  - Mode sombre : noir + orange + blanc (exactement l'esprit blackbuur.pro).
- Règle de contraste : le texte doit rester lisible sur chaque fond. **Jamais de texte blanc sur l'orange #F97316** (contraste insuffisant) ; jamais de petit texte en #F97316 sur fond blanc.

## 3. Typographie
- Police des titres : **Bricolage Grotesque** (Google Fonts) ; police alternative autorisée dans l'Admin : Sora
- Police du texte : **DM Sans** (Google Fonts) ; police alternative autorisée dans l'Admin : Inter
- Tailles (mobile → ordinateur) : H1 40 → 72 px ; H2 32 → 48 px ; H3 22 → 28 px ; texte 16 → 18 px ; petit texte 14 px ; **étiquette 12 px** (ajout du 2026-12-05, étape 14, validé par Mame Bousso : uniquement pour les pastilles courtes en gras — « Nouveau », « Conforme », compteurs, dates de la salle de cinéma, initiales des mois — jamais pour une phrase)
- Graisses autorisées : titres 600 et 800 ; texte 400, 500 et 700
- Hauteur de ligne et longueur maximale d'une ligne de texte : titres 1,1 ; texte 1,6 ; 70 caractères maximum par ligne

## 4. Espacements et grille
- Unité d'espacement de base : 8 px (toutes les marges sont des multiples de 8)
- Largeur maximale du contenu : 1200 px
- Marges et espaces entre sections : 64 px sur mobile, 96 px sur ordinateur ; marges latérales 16 / 24 / 32 px
- Grille : 4 colonnes (mobile), 8 (tablette), 12 (ordinateur)
- Points de rupture réactifs : 640 px, 768 px, 1024 px, 1280 px (ceux de Tailwind)

## 5. Composants
- Boutons :
  - principal : pilule (arrondi complet), hauteur 48 px, fond orange, texte encre, flèche →
  - secondaire : pilule, contour 2 px orange, texte orange foncé, fond transparent (rempli d'orange au survol)
  - texte : souligné orange foncé, flèche →
  - états : survol = légère montée (−2 px) + orange plus foncé ; clic = rétrécit à 98 % ; désactivé = opacité 50 %, curseur interdit ; focus clavier = anneau orange 2 px
  - **boutons vivants (principal et secondaire, validés le 2026-12-15, inspiration Blackbuur)** : au survol, un cercle se remplit depuis l'endroit où la souris est entrée (orange plus foncé pour le principal, orange pour le secondaire), et le libellé sort par le haut puis revient par le bas (0,55 s)
- Cartes de projet : image 16:10 en haut, étiquette catégorie, titre, description courte, technologies en pastilles, liens ; arrondi 24 px ; bordure 1 px #E5E7EB ; ombre douce uniquement au survol
- Formulaires : étiquette au-dessus du champ, champs de 48 px, arrondi 12 px, anneau orange au focus, message d'erreur rouge sous le champ avec une icône
- Navigation : barre fixe en haut, fond blanc légèrement transparent et flouté ; sur mobile, bouton menu qui ouvre un panneau plein écran ; sélecteur FR/EN et bouton clair/sombre toujours visibles
- **Menu du bas sur mobile (validé le 2026-12-15, inspiré de Blackbuur avec son propre dessin)** : sous 1024 px, une barre arrondie flotte en bas de l'écran (fond blanc légèrement transparent et flouté, ombre douce), avec 5 raccourcis à icônes : Accueil, À propos, Projets, Parcours, Contact. **Une seule pastille orange glisse** sous la rubrique à l'écran (0,5 s), qui est la seule à afficher son nom (texte encre, gras) ; les autres montrent leur icône seule (gris). Au clic, la pastille va directement à la rubrique choisie. Animations : le menu monte depuis le bas à l'arrivée ; il se resserre un peu en descendant et reprend sa taille en remontant ; un **fin trait orange** en haut du menu montre l'avancée dans la page ; il s'efface quand on écrit dans un champ (clavier du téléphone). Le menu du haut reste (toutes les rubriques, langue, thème). Masqué dans la salle de cinéma du Parcours. Le pied de page laisse la place nécessaire en dessous ; le petit lecteur vidéo flottant se place au-dessus.
- Pied de page : fond encre #0F172A, texte clair, logo, liens rapides, réseaux sociaux, copyright

## 6. Images et icônes
- Style des images : vraies photos uniquement (pas d'illustrations génériques) ; portrait du Hero **détouré** sur une forme orange avec halo lumineux derrière ; cartes d'information superposées sur la photo
- **Mise en page du Hero (validée le 2026-12-07, remplace la version « textes à gauche, photo à droite » du 2026-12-04)** : **une seule colonne centrée** (inspiration portfolio Montana, portfolio-montana-pxl.vercel.app) — disponibilité, ville, nom, titre, accroche et boutons au milieu de l'écran, avec les mêmes styles et le même fond. Les blocs apparaissent l'un après l'autre (100 ms d'écart)
- **Badge suspendu (validé le 2026-12-07 ; d'abord dans le Hero, déplacé le même jour dans la section « À propos », colonne de droite)** : la photo est présentée sur un **badge blanc à bandeau orange** (carte de la couleur « carte » : blanche en mode clair, sombre en mode sombre), accroché à un **cordon orange** avec une attache. Recto : photo (4:5), nom, titre, ville. Verso (bouton « Retourner le badge », ou clic sur le recto) : e-mail et réseaux. Le halo et le grand cercle orange restent derrière le badge ; les cartes d'information flottent sur les bords du badge, **aux mêmes endroits sur mobile et sur ordinateur** (demandé le 2026-12-08 ; sur mobile elles sont un peu plus petites et débordent moins de l'écran) et s'effacent quand le badge est retourné. Sous la souris, le badge **s'incline légèrement** (6° au maximum, souris uniquement). **Le badge et ses cartes forment un tout** : pour changer la taille, on réduit l'ensemble d'un coup (actuellement 88 %), pour que les cartes gardent leurs proportions et leur place (exception assumée : le texte des cartes descend alors sous 14 px). Inspiré de l'ancien portfolio de la propriétaire
- **Section « À propos » (validée le 2026-12-07)** : mise en page aérée, sur une même ligne — à gauche, sur-titre, titre, présentation dans une colonne étroite (34rem maximum), langues et centres d'intérêt ; à droite, le badge et ses cartes. **« Ce que j'apporte » devient une section à part**, juste après, avec les atouts numérotés à gauche et les chiffres clés à droite
- Rapport largeur/hauteur des images de projet : 16:10
- Bibliothèque d'icônes unique : Lucide (celle de shadcn/ui). Lucide ne fournit pas les logos des marques : les réseaux sociaux s'affichent avec leur **nom en texte + flèche ↗** (ajout du 2026-12-04, étape 5)
- Textes alternatifs obligatoires sur toutes les images (FR et EN)

- **Page Parcours « salle de cinéma » (ajout du 2026-12-04, demandé par Mame Bousso)** : sur l'accueil, le Parcours est une **bande orange** avec une petite pellicule décorative et un bouton « Entrer dans la salle ». Il mène à la page `/[langue]/parcours`, où le parcours est raconté comme un film, du bac jusqu'à aujourd'hui : marquise lumineuse (titre du chapitre), écran entre deux rideaux orange, faisceau du projecteur au-dessus des fauteuils, projecteur à bobines (avec les commandes lecture / pause / précédent / suivant), pellicule cliquable (un cadre par chapitre), compte à rebours 3-2-1 à l'ouverture. Un chapitre sans photo s'affiche comme un carton de cinéma muet (année + titre).
  - **Exception validée** : cette page est **toujours sombre** (noir + orange + blanc, les couleurs du mode sombre), même en mode clair, car c'est une salle de cinéma.
  - Animations continues autorisées sur cette page uniquement : bobines qui tournent et scintillement du projecteur pendant la lecture. La lecture automatique peut être mise en pause ; avec « réduire les animations », rien ne bouge et le film ne démarre pas tout seul.
  - Photos : une seule personne visible par photo (règle n°7), images projetées dans leur format d'origine.
  - Un chapitre = une année (photos de `ref/Parcours/<année>` par numéro croissant) ; sous la pellicule, le détail de toutes les étapes de l'année choisie.
  - Décor moderne et propre : affiche sombre aux bords orange lumineux (pas d'ampoules blanches clignotantes, refusées : « on dirait Noël »), rideaux de velours orange foncé, filet de lumière au bord de la scène, fauteuils en arc, deux projecteurs qui balaient le haut de la page (animations continues autorisées ici seulement, coupées avec « réduire les animations »).
  - Chaque année est découpée en scènes (moments) avec leur mois quand il est connu : frise des 12 mois dans l'affiche, étiquette du mois sur l'écran, liste cliquable des moments. Une scène sans photo est projetée sous forme de carton (mois + titre).
  - **Refonte du 2026-12-08 (pistes A + B choisies par Mame Bousso)** :
    - **Entrée : un seul billet, puis les rideaux (corrigé le 2026-12-08).** Le billet est celui de l'accueil (section Parcours) : **un seul clic**, le billet tressaille et son talon se coupe lentement le long des pointillés puis tombe (1,4 s, exception à la limite de 600 ms : on doit bien voir qu'on coupe un ticket de cinéma). On arrive alors dans la salle cachée derrière deux grands rideaux de velours orange, qui **s'ouvrent tout seuls** (≈ 2 s, le bandeau du haut remonte), puis le compte à rebours 3-2-1 et le film. Pas de second billet sur la page Parcours. Avec « réduire les animations » (ou Ctrl + clic), on entre directement, sans coupure ni rideaux. La barre de navigation du site reste visible au-dessus des rideaux.
    - **Salle vue depuis les fauteuils.** Écran légèrement en perspective (vu d'en bas), lumière de la photo projetée qui déborde dans la salle (reflet flou), 4 rangées de fauteuils en arc de plus en plus grandes vers le spectateur (le premier rang coupé en bas), éclairées par l'écran ; faisceau du projecteur qui part de l'objectif et s'élargit vers l'écran, avec des grains de poussière qui flottent dedans (animation continue autorisée ici).
  - 2025 : la première photo est celle du polo noir (début à l'ODC), l'avant-dernière la soutenance, la dernière toujours la toge orange.
  - Son (validé par Mame Bousso, sur cette page uniquement) : ambiance cinéma joyeuse et rétro (fanfare de cuivres à l'ouverture, piano ragtime façon cinéma muet, crépitement de pellicule, cliquetis du projecteur pendant la lecture), fabriquée par le navigateur, sans fichier extérieur. Bouton « Couper le son » visible dès le haut de la page et sur le projecteur. Pas de voix off.

- **Sections « Créations » et « Publicités » (ajout du 2026-12-08, demandé par Mame Bousso, inspiration : portfolio de Bachir, sans le copier)** : sur l'accueil, après les Projets, lien « Créations » dans le menu.
  - **Créations** (classeurs, demandés le 2026-12-08 car la mosaïque prenait trop de place) : **un classeur orange par type** (Affiches / Logos / Brochures et supports ; un type vide n'apparaît pas), 3 côte à côte même sur mobile. Trois visuels dépassent du haut du classeur et s'écartent au survol ; la poche avant porte le nom et « N visuels ». Clic = le classeur s'ouvre (la poche s'incline) et ses cartes **se distribuent une à une** sur une « table » gris clair (0,55 s par carte, 80 ms d'écart, chacune légèrement penchée, elle se redresse au survol). Clic sur une carte = image en grand sur fond encre, avec précédente / suivante (flèches du clavier) et Échap pour fermer. Re-cliquer le classeur le referme.
  - **Publicités** : une carte par vidéo, toutes dans un cadre 16:9 ; une vidéo verticale (réseaux sociaux) est centrée dans un cadre 9:16 sur son aperçu flouté. Image d'aperçu + gros bouton orange « Lire » ; la vidéo ne se télécharge qu'au clic. **Au clic, elle s'ouvre en grand** par-dessus la page (demandé le 2026-12-08) : fond encre en fondu (0,3 s), la vidéo s'agrandit depuis le centre (0,45 s) et démarre, titre dessous ; Échap, ✕ ou clic à côté pour fermer (la vidéo s'arrête). **Si l'on fait défiler la page, la vidéo se réduit en petit lecteur flottant** en bas à droite (0,35 s) et continue de jouer : boutons pause / lecture, agrandir et fermer (titre masqué pour une vidéo verticale, trop étroite). Une seule vidéo à la fois. Vidéos allégées avant envoi (720p, 50 Mo maximum).
  - Tout se modifie dans l'Admin (module « Créations et publicités » ; titres et boutons dans « Textes des sections »).

## 7. Animations et interactions
- Animations autorisées : apparition douce vers le haut au défilement, cartes du Hero qui flottent légèrement, compteurs chiffrés, bandeau de logos qui défile, défilement fluide
- Durée maximale : 600 ms par animation (hors bandeau continu)
- **Animations ajoutées le 2026-12-07 (inspiration portfolio Montana, adaptées à la DA orange)** : (1) **grille de points lumineuse qui suit la souris** dans le Hero — une grille invisible de petits points (tous les 22 px) : autour du curseur (110 px), les points s'allument en orange (couleur principale, jamais de noir) et grossissent un peu, puis s'éteignent doucement derrière lui ; au repos, le fond ne change pas ; rendu digital et discret, choisi le 2026-12-07 parmi 4 pistes (après des essais jugés trop sombres, « juste des bulles », des volutes de fumée puis une constellation) ; sous les textes, s'efface en 0,8 s environ (exception à la limite de 600 ms : effet continu tant que la souris bouge) ; souris uniquement, rien ne tourne quand la souris est immobile ; (2) **nom du Hero qui apparaît mot par mot**, de flou à net (600 ms par mot, 90 ms d'écart) ; (3) **apparition douce vers le haut au défilement** des en-têtes de section, cartes de compétences, atouts, chiffres clés, projets, blocs Contact et de l'« À propos » (animation liée au défilement, sans JavaScript ; contenu simplement affiché sur les navigateurs qui ne la gèrent pas). Tout est désactivé avec « réduire les animations »
- **Exception validée le 2026-12-07 : badge de l'« À propos ».** Quand la section arrive à l'écran, une seule fois : chute (1,2 s), balancement au bout du cordon (3 s), un tour complet sur lui-même (1,4 s) ; puis les cartes d'information tombent l'une après l'autre en rebondissant (0,8 s chacune, 250 ms d'écart). Retournement du badge au clic : 500 ms. Désactivé avec « réduire les animations »
- **Écran de chargement et transition entre les pages (ajout du 2026-12-08, inspiration portfolio de Bachir)** : (1) à la **première page vue pendant une visite**, écran blanc : « Mame Bousso. » s'écrit de gauche à droite, un grand compteur monte de 0 à 100 % en bas à droite avec une fine barre orange, petite ligne « Mame Bousso · Portfolio » en bas à gauche ; il attend aussi que la page soit chargée (au moins 1,5 s), puis glisse vers le haut (700 ms) ; (2) **en changeant de page**, un panneau encre couvre la nouvelle page avec « Mame Bousso. » et le nom de la page en orange, puis s'envole vers le haut (1,1 s). Exceptions à la limite de 600 ms. Pas de panneau vers la page Parcours (elle a ses rideaux). Les deux sont désactivés avec « réduire les animations ».
- **Animations ajoutées le 2026-12-15 (inspiration portfolio Blackbuur, adaptées à la DA orange)** : (1) **texte qui s'allume** : les paragraphes de l'« À propos » passent de pâles à nets mot à mot pendant le défilement ; (2) **boutons vivants** (section 5) ; (3) **cartes de projets qui s'inclinent** vers la souris (6° au maximum, souris uniquement) ; (4) **profondeur de l'accueil** : en descendant, le contenu de l'accueil monte et s'efface pendant qu'un halo orange derrière grossit ; (5) **apparitions en cascade** : dans une grille, les cartes d'une même ligne apparaissent l'une après l'autre. (1), (4) et (5) suivent le défilement (pas de durée fixe) ; sans cette fonction dans le navigateur, le contenu s'affiche normalement.
- Respect de la préférence « réduire les animations » : si elle est activée, toutes les animations sont désactivées

## 8. Accessibilité et performance
- Contraste minimal à respecter : WCAG AA (4,5:1 pour le texte, 3:1 pour les gros titres)
- Navigation au clavier et focus visible sur tous les éléments cliquables
  - Exception validée le 2026-12-08 : le logo n'a ni carré ni trait au focus, il reste tel quel (« Mame Bousso. »)
- Poids maximal d'une image : 300 Ko, au format WebP
- Score Lighthouse minimal visé : 90 en performance, accessibilité, bonnes pratiques et SEO

## 9. Ton éditorial
- Langue(s) du site : français (par défaut) et anglais
- Ton des textes : professionnel et chaleureux, phrases courtes, orienté résultats
- Personne utilisée : « je »

## 10. Interdits
L'IA n'a PAS le droit de :
- ajouter une couleur hors de cette palette (y compris rouge, violet, dégradés multicolores) ;
- utiliser une autre police que Bricolage Grotesque et DM Sans (ou leurs alternatives Sora et Inter, uniquement si choisies dans l'Admin) ;
- mettre du texte blanc sur l'orange ;
- utiliser une autre bibliothèque d'icônes que Lucide ;
- créer un composant sans respecter les règles ci-dessus (arrondis, tailles, états) ;
- mettre un fond sombre par défaut (le sombre n'existe qu'en mode sombre) ;
- utiliser le bleu nuit (encre) ou la surface crème comme fond de section ou de bouton sur le site public (encre en aplat = pied de page uniquement) ;
- écrire une couleur en dur dans un composant : toujours passer par les variables du thème (pour que l'Admin puisse les changer) ;
- ajouter une animation de plus de 600 ms ou qui ignore « réduire les animations » ;
- afficher une image sans texte alternatif.
