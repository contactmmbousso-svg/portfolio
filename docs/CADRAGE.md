# CADRAGE.md — Note de cadrage du portfolio

> Étape 1 (Phase A, Jour 1 matin). Vérification attendue : ce document tient sur une page et ne contient aucune réponse vide.
> Statut : **validé le 2026-12-04** — complet.

## 1. Qui suis-je ?
- Nom affiché : Mame Bousso THIOUNE
- Logo : **provisoire = le nom « Mame Bousso » écrit en texte** (le logo orange sera refait plus tard et remplacé depuis l'Admin)
- Titre professionnel (validé) : Chargée de projet & coordination · Référente Digital
- Phrase d'accroche : « Je coordonne vos projets de l'idée à la livraison, avec méthode, rigueur et une vraie culture digitale. »
- Ville / pays : Dakar, Sénégal
- Langues : wolof (courant), français (courant), anglais (intermédiaire)

## 2. Mon public
- Qui visite : recruteurs (priorité) et clients en freelance
- Positionnement : **gestion de projet** en axe principal ; profil **référente digital** présent, mais en filigrane (preuves : design, communication, web)
- Ce qu'ils doivent voir en 30 secondes : mes compétences en gestion de projet, ce que j'apporte de plus (méthode agile + polyvalence digitale), des résultats concrets (2e prix du hackathon, projets livrés)
- Action attendue : me contacter (formulaire / WhatsApp) ou télécharger mon CV

## 3. Mes 3 projets à mettre en avant (proposition)
| # | Projet | Pourquoi celui-là | Méthodes / outils | Démo | Code |
|---|--------|-------------------|-------------------|------|------|
| 1 | **IKIGAÏ Market** — projet fil rouge, Sonatel Academy | Preuve directe de gestion de projet : Scrumban, backlog, user stories, sprints (besoins → étude de marché/BMC → identité visuelle → UX/UI → site web → communication) | Scrumban, Trello, Business Model Canva, Figma | ❓ | ❓ |
| 2 | **Hackathon Challenge ADEPME** — 11 septembre 2025, **2e prix (1 000 000 F CFA)** avec **Belladone** | Résultat mesurable, travail en équipe sous contrainte de temps. Belladone = équipe de 6 femmes, membre de l'équipe ; après le hackathon, Belladone est devenue une **agence de communication digitale** formalisée | Travail d'équipe, charte graphique, brand guidelines, landing page, présentation | — | — |
| 3 | **Coach formatrice** — atelier « Branding et identité de marque » (dont le module « Connaître sa cible ») | Montre la transmission, la prise de parole et la pédagogie | Public : entrepreneurs, PME/PMI · Durée : 1 journée | — | — |

Autres pistes : Delivery Unit – Made In Senegal Center (outils d'amélioration des processus), GreenFuture (cheffe de projet digital, 2024), ALMEMO (identité visuelle).

## 4. Sections du site
- [x] Hero (photo, nom, titre, accroche, boutons « Voir mes projets » / « Me contacter »)
- [x] À propos (présentation, parcours, centres d'intérêt : lecture, voyage, sport)
- [x] Compétences (par catégories : Gestion de projet, Coordination & organisation, Digital & communication, Design, Outils)
- [x] Projets (cartes + page de détail)
- [x] Expériences et formations (frise chronologique)
- [x] Contact (formulaire, e-mail, WhatsApp, réseaux sociaux)
- [x] CV (bouton de téléchargement)
- [x] Pied de page + navigation fixe mobile
- [x] Page 404 personnalisée
- Bonus retenus : **bilingue FR-EN**, **mode clair + mode sombre**, animations discrètes

## 5. Inventaire des contenus (dossier `ref/`)
| Contenu | Disponible ? | Remarque |
|---------|--------------|----------|
| Photo professionnelle | ✅ | `ref/Orange Digital Center/DSC08174.jpg` (portrait polo Sonatel, fond clair) — **provisoire**, une version retouchée sera fournie et remplacée depuis l'Admin |
| Texte « à propos » | 🟡 | À rédiger à partir du profil du CV |
| Compétences | ✅ | CV page 2 |
| Projets (textes + images) | 🟡 | Photos IKIGAÏ Market, Hackathon, Coach ; textes à écrire |
| Expériences | ✅ | CV (5 expériences) |
| Formations | ✅ | CV (2 licences en cours, certification Référent Digital, bac S) |
| CV en PDF | ✅ | `CV_Mame_Bousso_THIOUNE.pdf` |
| E-mail public | ✅ | celui du CV — **affichage autorisé** |
| WhatsApp public | 🟡 | **ne pas utiliser le numéro du CV** ; valeur provisoire `+221 77 000 00 00`, modifiable depuis l'Admin |
| Réseaux sociaux | ✅ | LinkedIn : https://www.linkedin.com/in/mame-bousso-thioune-519413352 · Instagram : https://www.instagram.com/maame_boousso · TikTok : https://www.tiktok.com/@soo_baaly (liens nettoyés des paramètres de suivi) |
| Logo (orange) | ❌ | à refaire ; en attendant, logo texte « Mame Bousso » |

## 6. Points d'attention
- **Date de naissance** : ne pas l'afficher sur le site public (donnée personnelle inutile pour un recruteur).
- **Photos de groupe** (hackathon, ODC) : règle n°7, pas de personnes reconnaissables sans leur accord → choisir des photos où l'on te voit seule, ou flouter / recadrer.
- **Fichiers HEIC et JPG très lourds** (jusqu'à 11 Mo) : à convertir en **WebP < 300 Ko** avant envoi dans Supabase Storage.
- Orthographe du nom : « Thione » sur la diapositive du hackathon, « Thioune » sur le CV → on garde **THIOUNE**.
