# Rapport de sécurité — Étape 13

- **Date :** 2026-12-05
- **Périmètre :** uniquement ce projet (site en local `http://localhost:3000`, puis en ligne `https://mamebousso.vercel.app` à l'étape 16, et sa base Supabase). Aucun autre site testé (REGLES_PROJET.md, règle n°11).
- **Méthode :** tests réels « comme un visiteur » (sans connexion, avec la seule clé publique que tout le monde peut voir dans le navigateur), puis relecture du code.
- **Résultat :** 22 tests réussis, 1 faiblesse corrigée (en-têtes de sécurité absents), 3 risques restants connus et acceptés pour l'instant.

## 1. Accès à l'Admin sans être connectée

| # | Test | Résultat | Correction |
|---|------|----------|------------|
| 1 | Ouvrir directement les 14 adresses de l'Admin (`/admin`, `/admin/messages`, `/admin/securite`, `/admin/projets/1`…) sans connexion | Toutes renvoient vers `/admin/login` (307), aucune donnée dans la réponse | — |
| 2 | Adresses détournées : `/admin/../admin/messages`, `/admin//messages`, `/ADMIN/messages`, adresse inconnue `/admin/inexistant` | Connexion demandée ou page publique 404 ; rien de l'Admin n'est affiché | — |
| 3 | Fausse session : cookie de connexion fabriqué (jeton à la fausse signature) | Refusé : retour à `/admin/login` (la signature du jeton est vérifiée) | — |
| 4 | Appeler directement les « Server Actions » de l'Admin (le code des boutons), sans session ou avec le faux cookie | Refusé : retour à `/admin/login`, l'action ne s'exécute pas | — |
| 5 | Relecture : chaque action et chaque lecture de l'Admin revérifie l'administratrice | 27 actions sur 27, 16 lectures sur 16, et le layout de l'Admin appellent `exigerAdministratrice()` | — |

## 2. Modifier la base sans être connectée (clé publique uniquement)

| # | Test | Résultat | Correction |
|---|------|----------|------------|
| 6 | Ajouter une ligne dans chacune des 19 tables | Refusé partout (erreur `42501` : règle RLS) | — |
| 7 | Modifier une ligne de chaque table lisible (avec la même valeur, pour ne rien abîmer) | Refusé partout (`42501`) | — |
| 8 | Lire la table `administratrice` et la table `messages` | Refusé (`42501`) | — |
| 9 | Voir les projets masqués | 0 projet masqué visible | — |
| 10 | Messages : marquer comme lu, supprimer, envoyer un message « déjà lu » ou antidaté, un message de 2 001 caractères | Tout refusé (RLS et contraintes de la table) | — |
| 11 | Se faire passer pour l'administratrice (`est_admin()`) | Renvoie `false` | — |
| 12 | Stockage : envoyer un fichier, lister ou supprimer les fichiers des buckets `images` et `documents` | Tout refusé ; liste vide | — |
| 13 | Inscriptions publiques (création d'un compte) | Fermées (réglage Supabase vérifié par le bilan du module Sécurité) | — |

## 3. Envoyer du code dans les champs de texte

| # | Test | Résultat | Correction |
|---|------|----------|------------|
| 14 | Formulaire de contact : `<script>`, `<img onerror=…>`, `<b>` dans le nom, `'; DROP TABLE messages; --`, `{{7*7}}`, `${7*7}` | Enregistré comme simple texte ; affiché tel quel dans l'Admin, rien n'est exécuté ; la table `messages` est intacte | — |
| 15 | Champ de l'Admin (texte du bouton de la page 404) : `<img src=x onerror=…>` | Affiché comme texte sur le site public, rien n'est exécuté ; texte d'origine remis | — |
| 16 | Liens : `javascript:alert(1)` dans un lien de réseau social ou de projet | Impossible : seuls les liens `https://` sont acceptés (validation zod navigateur + serveur) | — |
| 17 | Relecture : aucun contenu n'est inséré comme HTML (`dangerouslySetInnerHTML` sert seulement au petit script fixe du mode sombre) | React affiche tout le contenu comme du texte | — |

## 4. Envoyer un fichier interdit

Fichiers envoyés **directement au serveur** (en contournant les vérifications du navigateur, comme le ferait un pirate), à la place de la photo du Hero :

| # | Test | Résultat | Correction |
|---|------|----------|------------|
| 18 | Page HTML avec script renommée `photo.png` ; SVG avec script (annoncé SVG, puis déguisé en PNG) ; programme `.exe` renommé `photo.jpg` ; PDF | Tous refusés (`typePhoto`) : le serveur lit les premiers octets du fichier et ne croit pas son nom ; la photo n'a pas changé | — |
| 19 | Faux PNG de 1,5 Mo et de 2,5 Mo | Refusés avant même d'arriver au code (limite de 1 Mo de Next.js pour les envois) ; message d'erreur sans détail technique | — |
| 20 | CV : faux PDF (testé à l'étape 12, module CV) | Refusé et supprimé du stockage (le serveur vérifie la signature `%PDF-`) | — |

## 5. Clés secrètes

| # | Test | Résultat | Correction |
|---|------|----------|------------|
| 21 | Chercher des clés dans le code (143 fichiers suivis par Git) et dans **tout l'historique Git** (ce qui part sur GitHub) : `sb_secret_`, `service_role`, jetons `eyJ…`, mots de passe | Aucune clé, même publique, écrite dans le code ; `.env.local` et `ref/` n'ont jamais été commités ; aucun numéro de téléphone réel | — |
| 22 | Fichiers envoyés au navigateur (build de production) | Seule la clé **publique** y figure (normal). Les mots `sb_secret_` / `service_role` trouvés sont un test de format dans la bibliothèque Supabase et le texte du bilan de sécurité : pas de clé | — |

## 6. En-têtes de sécurité (faiblesse trouvée et corrigée)

| # | Test | Résultat | Correction |
|---|------|----------|------------|
| 23 | Consignes de sécurité envoyées par le serveur au navigateur | **Aucune**, et `X-Powered-By: Next.js` annonçait la technologie. Risque : un autre site pouvait afficher l'Admin dans un cadre invisible pour faire cliquer l'administratrice à son insu (« clickjacking ») | Ajout dans `next.config.ts` : `frame-ancestors 'none'` + `X-Frame-Options: DENY` (affichage dans un cadre interdit), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, et suppression de `X-Powered-By`. Vérifié : en-têtes présents sur toutes les pages, affichage dans un cadre bloqué, site et Admin fonctionnent normalement |

## 7. Risques restants (connus, à revoir)

1. **Messages envoyés sans passer par le formulaire.** Un robot peut envoyer un message directement à Supabase avec la clé publique, sans le champ piège, le délai ni la limite de 3 envois. Limité par la base (message « non lu », daté de maintenant, longueurs contrôlées), mais pas en nombre. *Correction possible :* une règle dans la base qui limite le nombre de messages par heure (migration SQL à appliquer dans Supabase).
2. **Limites d'essais gardées en mémoire** (connexion, mot de passe, contact) : elles se vident au redémarrage du serveur et, sur Vercel, chaque serveur a sa propre mémoire. Supabase Auth applique en plus ses propres limites sur les connexions.
3. **Pas de règle stricte sur les scripts** (`script-src` de la Content-Security-Policy) : elle demanderait un « nonce » (code unique par visite), incompatible avec les pages mises en cache. Le risque principal (code injecté dans le contenu) est déjà couvert par React, qui affiche tout comme du texte (tests 14 à 17).

## 8. Tests refaits sur le site en ligne (étape 16)

Adresse testée : **https://mamebousso.vercel.app** — 2026-12-05.

| Test | Résultat |
|------|----------|
| 1 — Adresses de l'Admin sans connexion (`/admin`, `/admin/profil`, `/admin/messages`, `/admin/securite`, `/admin/textes`, `/admin/projets`) | Toutes renvoient vers `/admin/login` (307) |
| 3 — Faux cookie de connexion | Refusé : retour à `/admin/login` |
| 6 — Ajouter une ligne dans les 19 tables avec la clé publique | 19 refus sur 19 (`42501`, règle RLS) ; lecture des messages refusée ; 0 projet masqué visible |
| 23 — En-têtes de sécurité (accueil, connexion, page 404) | 6 en-têtes sur 6 partout, `X-Powered-By` absent |
| Dépôt GitHub (public) | `.env.local`, `.env`, `ref/`, `Ref/` et `public/temporaire/` absents ; seul le modèle vide `.env.example` est présent |
| Variables Vercel | Seulement `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ; intégration Supabase de Vercel refusée (elle aurait ajouté la clé `service_role`) |
| Supabase Auth (URL Configuration) | « Site URL » = adresse du site en ligne ; aucune autre adresse autorisée |
| Bilan de sécurité de l'Admin en ligne | 3 vérifications « Conforme » (inscriptions fermées, messages invisibles, clé secrète absente) |
