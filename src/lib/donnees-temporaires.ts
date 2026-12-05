// CONTENUS TEMPORAIRES (étapes 5 à 8) — seront remplacés par les données lues
// dans Supabase à l'étape 9, puis modifiables depuis l'Admin.
// Ne jamais y mettre la date de naissance ni le numéro de téléphone du CV.

export const profilTemporaire = {
  nomLogo: "Mame Bousso",
  nomComplet: "Mame Bousso THIOUNE",
  email: "contact.mmbousso@gmail.com",
  whatsapp: "+221 77 000 00 00", // valeur provisoire demandée
};

// Hero (section 1) — textes provisoires tirés de docs/CADRAGE.md
export const heroTemporaire = {
  photo: {
    src: "/temporaire/portrait-studio.webp", // provisoire : sera remplacée par la photo détourée (Admin)
    detouree: false, // passer à true quand la photo détourée (PNG transparent) sera fournie
  },
  fr: {
    disponibilite: "Disponible pour de nouveaux projets",
    localisation: "Dakar, Sénégal",
    prenom: "Mame Bousso",
    nom: "Thioune",
    titre: "Chargée de projet & coordination · Référente Digital",
    accroche:
      "Je coordonne vos projets de l'idée à la livraison, avec méthode, rigueur et une vraie culture digitale.",
    boutonProjets: "Voir mes projets",
    boutonContact: "Me contacter",
    altPhoto: "Portrait de Mame Bousso Thioune, souriante, en chemise blanche et cravate noire, bras croisés",
    cartes: [
      { icone: "briefcase", surTitre: "Actuellement", texte: "Delivery Unit · Made In Senegal Center" },
      { icone: "trophy", surTitre: "2e prix", texte: "Hackathon ADEPME 2025" },
      { icone: "badge", surTitre: "Certifiée", texte: "Référente Digital · Sonatel Academy" },
    ],
  },
  en: {
    disponibilite: "Available for new projects",
    localisation: "Dakar, Senegal",
    prenom: "Mame Bousso",
    nom: "Thioune",
    titre: "Project & Coordination Officer · Digital Lead",
    accroche:
      "I coordinate your projects from idea to delivery, with method, rigour and a strong digital culture.",
    boutonProjets: "See my projects",
    boutonContact: "Contact me",
    altPhoto: "Portrait of Mame Bousso Thioune, smiling, in a white shirt and black tie, arms crossed",
    cartes: [
      { icone: "briefcase", surTitre: "Currently", texte: "Delivery Unit · Made In Senegal Center" },
      { icone: "trophy", surTitre: "2nd prize", texte: "ADEPME Hackathon 2025" },
      { icone: "badge", surTitre: "Certified", texte: "Digital Lead · Sonatel Academy" },
    ],
  },
} as const;

// À propos (section 2) — textes provisoires tirés du CV (profil, langues, centres d'intérêt)
export const aproposTemporaire = {
  // Chiffres clés (future table `chiffres_cles`) : valeur numérique animée + texte autour
  chiffres: [
    { valeur: 5, fr: { suffixe: "", libelle: "expériences professionnelles" }, en: { suffixe: "", libelle: "professional experiences" } },
    { valeur: 2, fr: { suffixe: "e", libelle: "prix au Hackathon ADEPME 2025" }, en: { suffixe: "nd", libelle: "prize at the ADEPME Hackathon 2025" } },
    { valeur: 1, fr: { suffixe: "", libelle: "certification Référent Digital" }, en: { suffixe: "", libelle: "Digital Lead certification" } },
    { valeur: 3, fr: { suffixe: "", libelle: "langues parlées" }, en: { suffixe: "", libelle: "languages spoken" } },
  ],
  fr: {
    surTitre: "À propos",
    titreDebut: "Coordonner, structurer,",
    titreMotCle: "livrer",
    paragraphes: [
      "Je suis chargée de projet et de coordination à la Delivery Unit du Made In Senegal Center, à Dakar. Au quotidien, je planifie les activités, je suis les livrables, je rédige les comptes rendus et je fais le lien entre les services.",
      "Formée à Sonatel Academy comme Référente Digital et étudiante en marketing digital et en informatique, j'apporte en plus une vraie culture du digital : design, communication et web. Je comprends les équipes avec qui je travaille, et je parle leur langage.",
    ],
    atoutsTitre: "Ce que j'apporte",
    atouts: [
      { titre: "Méthode", texte: "Agilité (Scrum, Scrumban), planification et suivi rigoureux des livrables." },
      { titre: "Coordination", texte: "Lien entre les équipes, comptes rendus clairs, amélioration des processus." },
      { titre: "Culture digitale", texte: "Design, communication et web : je comprends chaque métier du projet." },
    ],
    languesTitre: "Langues",
    langues: ["Wolof", "Français", "Anglais (intermédiaire)"],
    interetsTitre: "En dehors du travail",
    interets: [
      { icone: "lecture", texte: "Lecture" },
      { icone: "voyage", texte: "Voyage" },
      { icone: "sport", texte: "Sport" },
    ],
  },
  en: {
    surTitre: "About",
    titreDebut: "Coordinate, structure,",
    titreMotCle: "deliver",
    paragraphes: [
      "I am a project and coordination officer at the Delivery Unit of the Made In Senegal Center in Dakar. Every day, I plan activities, track deliverables, write meeting reports and connect departments.",
      "Trained at Sonatel Academy as a Digital Lead and studying digital marketing and computer science, I also bring a strong digital culture: design, communication and web. I understand the teams I work with, and I speak their language.",
    ],
    atoutsTitre: "What I bring",
    atouts: [
      { titre: "Method", texte: "Agile (Scrum, Scrumban), careful planning and tracking of deliverables." },
      { titre: "Coordination", texte: "Linking teams, clear reports, process improvement." },
      { titre: "Digital culture", texte: "Design, communication and web: I understand every role in the project." },
    ],
    languesTitre: "Languages",
    langues: ["Wolof", "French", "English (intermediate)"],
    interetsTitre: "Outside work",
    interets: [
      { icone: "lecture", texte: "Reading" },
      { icone: "voyage", texte: "Travel" },
      { icone: "sport", texte: "Sport" },
    ],
  },
} as const;

// Compétences (section 3) — tirées du CV, regroupées selon les catégories de CADRAGE.md.
// Future table `competences` (nom, catégorie, icône, ordre). Les niveaux ne sont pas affichés.
export const competencesTemporaires = {
  fr: {
    surTitre: "Compétences",
    titreDebut: "Ce que je sais",
    titreMotCle: "faire",
    introduction:
      "La gestion de projet au centre, et tout ce qu'il faut autour pour faire avancer une équipe pluridisciplinaire.",
    outilsTitre: "Mes outils au quotidien",
    categories: [
      {
        icone: "projet",
        titre: "Gestion de projet",
        texte: "Cadrer, planifier et livrer, avec des méthodes agiles.",
        elements: ["Scrum", "Scrumban", "Backlog et user stories", "Planification", "Suivi des livrables", "Business Model Canvas"],
      },
      {
        icone: "coordination",
        titre: "Coordination & organisation",
        texte: "Faire travailler les équipes ensemble, sans perte d'information.",
        elements: ["Coordination interservices", "Comptes rendus de réunion", "Amélioration des processus", "Gestion des priorités", "Animation d'ateliers"],
      },
      {
        icone: "communication",
        titre: "Digital & communication",
        texte: "Faire connaître un projet et mesurer les résultats.",
        elements: ["Stratégie de communication", "Ligne éditoriale", "Réseaux sociaux et Ads", "SEO / SEA", "Analyse et reporting"],
      },
      {
        icone: "design",
        titre: "Design",
        texte: "Donner une image claire et cohérente à un projet.",
        elements: ["Identité visuelle", "UI/UX sur Figma", "Supports de communication", "Montage vidéo"],
      },
    ],
  },
  en: {
    surTitre: "Skills",
    titreDebut: "What I",
    titreMotCle: "do",
    introduction:
      "Project management at the core, plus everything needed around it to move a multidisciplinary team forward.",
    outilsTitre: "My everyday tools",
    categories: [
      {
        icone: "projet",
        titre: "Project management",
        texte: "Scoping, planning and delivering with agile methods.",
        elements: ["Scrum", "Scrumban", "Backlog and user stories", "Planning", "Deliverable tracking", "Business Model Canvas"],
      },
      {
        icone: "coordination",
        titre: "Coordination & organisation",
        texte: "Getting teams to work together, with no information lost.",
        elements: ["Cross-department coordination", "Meeting reports", "Process improvement", "Priority management", "Workshop facilitation"],
      },
      {
        icone: "communication",
        titre: "Digital & communication",
        texte: "Making a project known and measuring the results.",
        elements: ["Communication strategy", "Editorial line", "Social media and Ads", "SEO / SEA", "Analytics and reporting"],
      },
      {
        icone: "design",
        titre: "Design",
        texte: "Giving a project a clear, consistent image.",
        elements: ["Visual identity", "UI/UX in Figma", "Marketing materials", "Video editing"],
      },
    ],
  },
  // Catégorie « Outils » : noms de marques, identiques en FR et EN (bandeau qui défile)
  outils: [
    "Trello", "Jira", "Asana", "Slack", "Mural", "Google Workspace", "Microsoft Teams", "Excel",
    "Figma", "Canva", "Photoshop", "Illustrator", "InDesign", "Premiere Pro", "WordPress", "Webflow", "Google Analytics",
  ],
} as const;

// Projets (section 4) — les 3 projets de CADRAGE.md. Future table `projets`.
// Images provisoires (public/temporaire, jamais sur GitHub) : pas de visage reconnaissable
// à part celui de Mame Bousso (règle n°7). IKIGAÏ Market : pas encore d'image de carte.
// Page de détail (/[langue]/projets/[slug]) : année, rôle, contexte, étapes, résultat, galerie, liens.
// Une valeur à null = information pas encore connue : le bloc n'est pas affiché.
export const projetsTemporaires = {
  fr: {
    surTitre: "Projets",
    titreDebut: "Des projets menés",
    titreMotCle: "de bout en bout",
    introduction: "Trois projets qui montrent ma façon de travailler : cadrer, organiser l'équipe et livrer un résultat concret.",
  },
  en: {
    surTitre: "Projects",
    titreDebut: "Projects led",
    titreMotCle: "end to end",
    introduction: "Three projects that show how I work: scoping, organising the team and delivering a concrete result.",
  },
  liste: [
    {
      slug: "ikigai-market",
      image: undefined,
      annee: "2025",
      lienDemo: null,
      lienCode: null,
      galerie: ["/temporaire/projets/ikigai-market.webp", "/temporaire/projets/ikigai-market-2.webp"],
      fr: {
        titre: "IKIGAÏ Market",
        categorie: "Gestion de projet",
        descriptionCourte:
          "Projet fil rouge à Sonatel Academy, mené en Scrumban : des besoins et de l'étude de marché jusqu'au site web et à la communication.",
        technologies: ["Scrumban", "Trello", "Business Model Canvas", "Figma"],
        altImage: "",
        role: "Pilote du projet",
        contexte:
          "Le projet fil rouge de ma formation à Sonatel Academy (Orange Digital Center) : faire naître IKIGAÏ Market, de l'idée jusqu'au site web, en équipe et avec une méthode agile.",
        etapes: [
          "Recueillir les besoins et les transformer en user stories dans un backlog sur Trello",
          "Mener l'étude de marché et construire le Business Model Canvas",
          "Créer l'identité visuelle de la marque",
          "Concevoir le parcours et les maquettes (UX/UI) sur Figma",
          "Organiser les sprints jusqu'au site web, puis préparer la communication",
        ],
        resultat: "Un projet mené de bout en bout, présenté lors de ma soutenance finale à l'Orange Digital Center.",
        altGalerie: [
          "Écran montrant des sweats à capuche aux couleurs d'IKIGAÏ Market, avec le logo en forme de chariot",
          "Mame Bousso présente la diapositive « Gestion de projet » et le tableau Scrumban d'IKIGAÏ Market",
        ],
      },
      en: {
        titre: "IKIGAÏ Market",
        categorie: "Project management",
        descriptionCourte:
          "Capstone project at Sonatel Academy, run with Scrumban: from needs and market research to the website and communication.",
        technologies: ["Scrumban", "Trello", "Business Model Canvas", "Figma"],
        altImage: "",
        role: "Project lead",
        contexte:
          "The capstone project of my training at Sonatel Academy (Orange Digital Center): bringing IKIGAÏ Market to life, from the idea to the website, as a team and with an agile method.",
        etapes: [
          "Gather the needs and turn them into user stories in a Trello backlog",
          "Run the market research and build the Business Model Canvas",
          "Create the brand's visual identity",
          "Design the user journey and mock-ups (UX/UI) in Figma",
          "Organise the sprints up to the website, then prepare the communication",
        ],
        resultat: "A project carried through end to end, presented at my final defence at the Orange Digital Center.",
        altGalerie: [
          "Screen showing hoodies in IKIGAÏ Market colours, with the shopping-cart logo",
          "Mame Bousso presenting the “Project management” slide and IKIGAÏ Market's Scrumban board",
        ],
      },
    },
    {
      slug: "hackathon-adepme",
      image: "/temporaire/projets/hackathon-adepme.webp",
      annee: "2025",
      lienDemo: null,
      lienCode: null,
      // Pas d'autre photo : toutes montrent d'autres personnes reconnaissables (règle n°7)
      galerie: [],
      fr: {
        titre: "Hackathon Challenge ADEPME",
        categorie: "Travail d'équipe · 2e prix",
        descriptionCourte:
          "2e prix (1 000 000 F CFA) avec Belladone, une équipe de 6 femmes devenue depuis une agence de communication digitale.",
        technologies: ["Charte graphique", "Brand guidelines", "Landing page", "Pitch"],
        altImage: "Écran présentant la charte graphique proposée pour l'ADEPME : logo, couleurs et police",
        role: "Membre de l'équipe Belladone",
        contexte:
          "Le 11 septembre 2025, le Hackathon Challenge ADEPME : une compétition en temps limité où chaque équipe défend sa proposition devant un jury. Avec Belladone, une équipe de 6 femmes, nous relevons le défi.",
        etapes: [
          "Construire la charte graphique et les brand guidelines",
          "Réaliser la landing page",
          "Préparer et présenter le pitch devant le jury",
        ],
        resultat: "2e prix, soit 1 000 000 F CFA. Après le hackathon, Belladone est devenue une agence de communication digitale.",
        altGalerie: [],
      },
      en: {
        titre: "ADEPME Hackathon Challenge",
        categorie: "Teamwork · 2nd prize",
        descriptionCourte:
          "2nd prize (1,000,000 F CFA) with Belladone, a team of 6 women that has since become a digital communication agency.",
        technologies: ["Visual identity", "Brand guidelines", "Landing page", "Pitch"],
        altImage: "Screen showing the visual identity proposed for ADEPME: logo, colours and font",
        role: "Member of the Belladone team",
        contexte:
          "On 11 September 2025, the ADEPME Hackathon Challenge: a time-limited competition where each team defends its proposal in front of a jury. With Belladone, a team of 6 women, we took on the challenge.",
        etapes: ["Build the visual identity and brand guidelines", "Create the landing page", "Prepare and deliver the pitch to the jury"],
        resultat: "2nd prize, i.e. 1,000,000 F CFA. After the hackathon, Belladone became a digital communication agency.",
        altGalerie: [],
      },
    },
    {
      slug: "atelier-branding",
      image: "/temporaire/projets/atelier-branding.webp",
      annee: "2026",
      lienDemo: null,
      lienCode: null,
      galerie: ["/temporaire/projets/atelier-branding-2.webp", "/temporaire/projets/atelier-branding-3.webp"],
      fr: {
        titre: "Atelier « Branding et identité de marque »",
        categorie: "Formation",
        descriptionCourte:
          "Une journée de formation pour des entrepreneurs et des PME/PMI, dont le module « Connaître sa cible ».",
        technologies: ["Branding", "Pédagogie", "Prise de parole"],
        altImage: "Mame Bousso Thioune animant l'atelier, devant la diapositive « Connaître sa cible »",
        role: "Coach formatrice",
        contexte:
          "Une journée de formation sur le branding et l'identité de marque, pour des entrepreneurs et des PME/PMI qui veulent mieux se faire connaître.",
        etapes: [
          "Préparer le contenu et les supports de présentation de la journée",
          "Animer le module « Connaître sa cible » : ce qu'est une cible et pourquoi la définir",
          "Transmettre des repères simples, utilisables tout de suite par chaque entreprise",
        ],
        resultat: null,
        altGalerie: [
          "Mame Bousso, debout, explique un point de l'atelier aux participants",
          "Mame Bousso, assise devant l'écran, présente le module « Connaître sa cible »",
        ],
      },
      en: {
        titre: "“Branding and brand identity” workshop",
        categorie: "Training",
        descriptionCourte:
          "A one-day training for entrepreneurs and SMEs, including the “Know your target audience” module.",
        technologies: ["Branding", "Teaching", "Public speaking"],
        altImage: "Mame Bousso Thioune leading the workshop, in front of the “Know your target audience” slide",
        role: "Coach and trainer",
        contexte:
          "A one-day training on branding and brand identity, for entrepreneurs and SMEs who want to make themselves better known.",
        etapes: [
          "Prepare the content and slides for the day",
          "Lead the “Know your target audience” module: what a target is and why to define it",
          "Share simple guidelines that each business can use right away",
        ],
        resultat: null,
        altGalerie: [
          "Mame Bousso, standing, explains a point of the workshop to the participants",
          "Mame Bousso, seated in front of the screen, presents the “Know your target audience” module",
        ],
      },
    },
  ],
} as const;

// Parcours (section 5) — expériences, formations et moments forts du CV, racontés comme un film
// (page /[langue]/parcours, « salle de cinéma »). Future table `experiences`
// (intitulé, organisation, lieu, date_debut, date_fin vide = en cours, description, type) et `annees_parcours`.
// Dates au format « AAAA-MM » (ou « AAAA » si le mois n'est pas connu). Un chapitre du film = une année.
// Images provisoires (public/temporaire, jamais sur GitHub) : une seule personne visible par photo.
export const parcoursTemporaire = {
  fr: {
    surTitre: "Parcours",
    titreDebut: "Mon parcours,",
    titreMotCle: "en salle",
    introduction:
      "Du bac scientifique à la coordination de projets : installez-vous, les lumières s'éteignent, mon histoire est projetée chapitre par chapitre.",
    boutonEntrer: "Entrer dans la salle",
    billetSeance: "Séance unique",
    billetDebut: "Début",
    billetChapitres: "Chapitres",
    billetFin: "Fin",
    son: "Son",
    activerSon: "Activer le son",
    couperSon: "Couper le son",
    detailsAnnee: "Tout ce qui s'est passé en",
    etapes: "moments",
    moments: "Les moments de l'année",
    titrePage: "Mon parcours",
    sousTitrePage: "Une histoire vraie, une année par chapitre",
    presente: "Mame Bousso présente",
    alAffiche: "À l'affiche",
    chapitre: "Chapitre",
    lecture: "Lecture",
    pause: "Pause",
    precedent: "Année précédente",
    suivant: "Année suivante",
    pellicule: "Pellicule : choisir une année",
    passerIntro: "Passer l'introduction",
    enCours: "En cours",
    aujourdhui: "aujourd'hui",
    fin: "À suivre…",
    finTexte: "Le prochain chapitre s'écrit peut-être avec vous.",
    boutonContact: "Me contacter",
    boutonRetour: "Retour à l'accueil",
  },
  en: {
    surTitre: "Background",
    titreDebut: "My journey,",
    titreMotCle: "on screen",
    introduction:
      "From a science baccalaureate to project coordination: take a seat, the lights go down, and my story plays chapter by chapter.",
    boutonEntrer: "Enter the theatre",
    billetSeance: "One-time screening",
    billetDebut: "Starts",
    billetChapitres: "Chapters",
    billetFin: "Ending",
    son: "Sound",
    activerSon: "Turn sound on",
    couperSon: "Turn sound off",
    detailsAnnee: "Everything that happened in",
    etapes: "moments",
    moments: "Moments of the year",
    titrePage: "My journey",
    sousTitrePage: "A true story, one year per chapter",
    presente: "Mame Bousso presents",
    alAffiche: "Now showing",
    chapitre: "Chapter",
    lecture: "Play",
    pause: "Pause",
    precedent: "Previous year",
    suivant: "Next year",
    pellicule: "Film strip: choose a year",
    passerIntro: "Skip intro",
    enCours: "Ongoing",
    aujourdhui: "present",
    fin: "To be continued…",
    finTexte: "Maybe the next chapter will be written with you.",
    boutonContact: "Contact me",
    boutonRetour: "Back to home",
  },
  // Une année = un chapitre du film, découpé en scènes (un moment de l'année, avec son mois quand il est connu).
  // Photos : ref/Parcours/<année>, converties dans public/temporaire/parcours/<année>-<rang>.webp (rang = numéro).
  // Une scène sans photo est quand même projetée (carton avec le mois et le titre). Future table `scenes_parcours`.
  annees: [
    {
      annee: "2023",
      fr: { titre: "Là où tout commence" },
      en: { titre: "Where it all begins" },
      scenes: [
        {
          debut: "2023-07",
          fin: null,
          images: ["/temporaire/parcours/2023-1.webp"],
          fr: {
            titre: "Le bac en poche",
            recit: "Guédiawaye, 2023. Des heures de révisions, beaucoup de doutes… et ce bac scientifique enfin entre mes mains. Je ne le sais pas encore, mais c'est le premier chapitre d'une grande histoire.",
            altImages: ["Mame Bousso souriante, un foulard orange sur la tête, dans la cour du lycée"],
          },
          en: {
            titre: "Baccalaureate in hand",
            recit: "Guédiawaye, 2023. Hours of revision, plenty of doubts… and that science baccalaureate finally in my hands. I don't know it yet, but it's the first chapter of a great story.",
            altImages: ["Mame Bousso smiling, an orange scarf over her head, in the high school courtyard"],
          },
        },
      ],
    },
    {
      annee: "2024",
      fr: { titre: "Deux rêves à la fois" },
      en: { titre: "Two dreams at once" },
      scenes: [
        {
          debut: null,
          fin: null,
          images: [],
          fr: {
            titre: "Deux licences en même temps",
            recit: "Je n'ai pas voulu choisir. Le marketing pour comprendre les gens, l'informatique pour construire. Deux licences en même temps : des journées bien remplies, et une certitude — on peut tout apprendre.",
            altImages: [],
          },
          en: {
            titre: "Two degrees at the same time",
            recit: "I didn't want to choose. Marketing to understand people, computer science to build. Two degrees at the same time: very full days, and one certainty — you can learn anything.",
            altImages: [],
          },
        },
      ],
    },
    {
      annee: "2025",
      fr: { titre: "L'année où j'ai osé" },
      en: { titre: "The year I dared" },
      scenes: [
        {
          debut: "2025-02",
          fin: null,
          images: ["/temporaire/parcours/2025-1.webp"],
          fr: {
            titre: "Les portes de l'Orange Digital Center s'ouvrent",
            recit: "J'enfile pour la première fois le polo noir de Sonatel Academy. La formation Référent Digital commence : un peu intimidée… et tellement fière d'être là.",
            altImages: ["Portrait de Mame Bousso en polo Sonatel Orange Digital Center, bras croisés"],
          },
          en: {
            titre: "The Orange Digital Center opens its doors",
            recit: "For the first time, I put on the black Sonatel Academy polo shirt. The Digital Lead programme begins: a little intimidated… and so proud to be there.",
            altImages: ["Portrait of Mame Bousso in a Sonatel Orange Digital Center polo shirt, arms crossed"],
          },
        },
        {
          debut: "2025-03",
          fin: null,
          images: ["/temporaire/parcours/2025-2.webp"],
          fr: {
            titre: "Apprendre à piloter un projet",
            recit: "Ateliers, tableaux blancs, grandes feuilles à dessiner : j'apprends la gestion de projet agile, Scrum et Scrumban, et l'art de faire avancer une équipe ensemble.",
            altImages: ["Mame Bousso dessine sur une grande feuille pendant un atelier à Sonatel Academy"],
          },
          en: {
            titre: "Learning to run a project",
            recit: "Workshops, whiteboards, big sheets to draw on: I learn agile project management, Scrum and Scrumban, and the art of moving a team forward together.",
            altImages: ["Mame Bousso drawing on a large sheet during a workshop at Sonatel Academy"],
          },
        },
        {
          debut: "2025-03",
          fin: "2025-04",
          images: ["/temporaire/parcours/2025-6.webp"],
          fr: {
            titre: "GreenFuture : le trophée pour notre groupe",
            recit: "Mon premier rôle de cheffe de projet digital. Le projet est en compétition… et c'est notre groupe qui repart avec le trophée en bois. Je le garde précieusement.",
            altImages: ["Trophée en bois « Vlog Meeting » tenu à la main, dans une voiture"],
          },
          en: {
            titre: "GreenFuture: the trophy for our team",
            recit: "My first role as a digital project manager. The project is in a competition… and our team takes home the wooden trophy. I treasure it.",
            altImages: ["Wooden “Vlog Meeting” trophy held in a hand, inside a car"],
          },
        },
        {
          debut: "2025-04",
          fin: "2025-07",
          images: [],
          fr: {
            titre: "Designer graphique et monteuse vidéo",
            recit: "Projet ALMEMO : un logo, une charte graphique, des affiches, des brochures et des vidéos. J'apprends à donner une image à une idée.",
            altImages: [],
          },
          en: {
            titre: "Graphic designer and video editor",
            recit: "ALMEMO project: a logo, brand guidelines, posters, brochures and videos. I learn to give an idea its image.",
            altImages: [],
          },
        },
        {
          debut: "2025-07",
          fin: "2025-08",
          images: [],
          fr: {
            titre: "Community manager",
            recit: "Je fais parler les marques : stratégie, calendrier éditorial, contenus et campagnes sur Facebook, LinkedIn et Twitter.",
            altImages: [],
          },
          en: {
            titre: "Community manager",
            recit: "I give brands a voice: strategy, editorial calendar, content and campaigns on Facebook, LinkedIn and Twitter.",
            altImages: [],
          },
        },
        {
          debut: "2025-09",
          fin: null,
          images: [],
          fr: {
            titre: "Hackathon ADEPME : 2e prix",
            recit: "Avec Belladone, cinq autres femmes et moi relevons le défi de l'ADEPME : 2e prix et 1 000 000 F CFA.",
            altImages: [],
          },
          en: {
            titre: "ADEPME Hackathon: 2nd prize",
            recit: "With Belladone, five other women and I take on the ADEPME challenge: 2nd prize and 1,000,000 F CFA.",
            altImages: [],
          },
        },
        {
          debut: "2025-09",
          fin: "2025-12",
          images: [],
          fr: {
            titre: "UI/UX designer, sites web et SEO",
            recit: "Le web de A à Z : je dessine des interfaces sur Figma, je monte des sites sur WordPress et Webflow, et je les fais trouver sur Google.",
            altImages: [],
          },
          en: {
            titre: "UI/UX designer, websites and SEO",
            recit: "The web from A to Z: I design interfaces in Figma, build websites on WordPress and Webflow, and help them get found on Google.",
            altImages: [],
          },
        },
        {
          debut: null,
          fin: null,
          images: ["/temporaire/parcours/2025-3.webp", "/temporaire/parcours/2025-4.webp"],
          fr: {
            titre: "La soutenance",
            recit: "Le grand jour : je présente IKIGAÏ Market, le projet que j'ai piloté du besoin jusqu'au site. « Merci de votre attention »… puis le certificat entre mes mains, devant l'Orange Digital Center.",
            altImages: [
              "Mame Bousso à côté de l'écran de fin de sa présentation d'IKIGAÏ Market",
              "Mame Bousso tient son certificat devant l'Orange Digital Center de Sonatel",
            ],
          },
          en: {
            titre: "The final defence",
            recit: "The big day: I present IKIGAÏ Market, the project I led from needs to website. “Thank you for your attention”… then the certificate in my hands, in front of the Orange Digital Center.",
            altImages: [
              "Mame Bousso next to the closing slide of her IKIGAÏ Market presentation",
              "Mame Bousso holding her certificate in front of Sonatel's Orange Digital Center",
            ],
          },
        },
        {
          debut: null,
          fin: null,
          images: ["/temporaire/parcours/2025-5.webp"],
          fr: {
            titre: "La remise des diplômes",
            recit: "Toge orange, écharpe « Graduation », promo 2025. Je repense à la fille au polo noir de février… et je souris.",
            altImages: ["Mame Bousso en toge orange à la remise des diplômes de l'Orange Digital Center"],
          },
          en: {
            titre: "Graduation day",
            recit: "Orange gown, “Graduation” sash, class of 2025. I think back to the girl in the black polo shirt in February… and I smile.",
            altImages: ["Mame Bousso in an orange gown at the Orange Digital Center graduation"],
          },
        },
      ],
    },
    {
      annee: "2026",
      fr: { titre: "Et maintenant…" },
      en: { titre: "And now…" },
      scenes: [
        {
          debut: "2025-12",
          fin: null,
          images: ["/temporaire/parcours/2026-1.webp"],
          fr: {
            titre: "Chargée de projet au Made In Senegal Center",
            recit: "À la Delivery Unit du Made In Senegal Center, je coordonne des projets : planifier, suivre les livrables, faire travailler les services ensemble. Tout ce que j'ai appris, je le vis chaque jour.",
            altImages: ["Portrait de Mame Bousso en chemise blanche et cravate noire, bras croisés"],
          },
          en: {
            titre: "Project officer at the Made In Senegal Center",
            recit: "At the Made In Senegal Center's Delivery Unit, I coordinate projects: planning, tracking deliverables, getting departments to work together. Everything I learned, I live every day.",
            altImages: ["Portrait of Mame Bousso in a white shirt and black tie, arms crossed"],
          },
        },
        {
          debut: null,
          fin: null,
          images: ["/temporaire/parcours/2026-2.webp"],
          fr: {
            titre: "Licence en marketing obtenue",
            recit: "Ma licence en marketing communication digitale est obtenue. L'informatique, elle, continue : je n'ai pas fini d'apprendre.",
            altImages: ["Mame Bousso en chemise blanche et lunettes de soleil, en extérieur"],
          },
          en: {
            titre: "Marketing degree completed",
            recit: "My bachelor's in digital marketing and communication is done. Computer science goes on: I'm not done learning.",
            altImages: ["Mame Bousso in a white shirt and sunglasses, outdoors"],
          },
        },
        {
          debut: null,
          fin: null,
          images: ["/temporaire/parcours/2026-3.webp"],
          fr: {
            titre: "Les séances de coaching",
            recit: "À mon tour de transmettre : j'anime des séances de coaching pour des entrepreneurs, comme ici sur « Connaître sa cible ». L'histoire ne fait que commencer.",
            altImages: ["Mame Bousso anime une séance de coaching devant l'écran « Connaître sa cible »"],
          },
          en: {
            titre: "Coaching sessions",
            recit: "My turn to pass it on: I lead coaching sessions for entrepreneurs, like this one on “Know your target”. The story is only just beginning.",
            altImages: ["Mame Bousso leading a coaching session in front of the “Know your target” slide"],
          },
        },
      ],
    },
  ],
  // Les étapes (formations, expériences, événements), affichées sous l'écran dans le détail de chaque année
  // où elles ont eu lieu. Future table `experiences` (fin vide = en cours).
  elements: [
    {
      type: "experience",
      organisation: "Delivery Unit – Made In Senegal Center (Ministère de l'Industrie et du Commerce)",
      lieu: "Dakar",
      debut: "2025-12",
      fin: null,
      fr: {
        intitule: "Chargée de projet & coordination",
        description: "Coordination et suivi opérationnel des projets, planification des activités, gestion des livrables, comptes rendus de réunion, coordination interservices et amélioration des processus.",
      },
      en: {
        intitule: "Project & Coordination Officer",
        description: "Operational coordination and follow-up of projects, activity planning, deliverable management, meeting reports, cross-department coordination and process improvement.",
      },
    },
    {
      type: "experience",
      organisation: "Sonatel Academy",
      lieu: "Dakar",
      debut: "2025-09",
      fin: "2025-12",
      fr: {
        intitule: "UI/UX Designer · Sites web CMS · SEO & SEA",
        description: "Le web de A à Z : interfaces sur Figma, sites et portfolios sur WordPress et Webflow, hébergement, référencement naturel et payant, analyse de trafic avec Google Analytics.",
      },
      en: {
        intitule: "UI/UX Designer · CMS websites · SEO & SEA",
        description: "The web from A to Z: interfaces in Figma, websites and portfolios on WordPress and Webflow, hosting, organic and paid search, traffic analysis with Google Analytics.",
      },
    },
    {
      type: "evenement",
      organisation: "ADEPME · équipe Belladone",
      lieu: "Dakar",
      debut: "2025-09",
      fin: "2025-09",
      fr: {
        intitule: "Hackathon Challenge ADEPME · 2e prix",
        description: "Avec Belladone, une équipe de 6 femmes, nous proposons une nouvelle identité visuelle pour l'ADEPME : 2e prix et 1 000 000 F CFA.",
      },
      en: {
        intitule: "ADEPME Hackathon Challenge · 2nd prize",
        description: "With Belladone, a team of 6 women, we propose a new visual identity for ADEPME: 2nd prize and 1,000,000 F CFA.",
      },
    },
    {
      type: "experience",
      organisation: "Sonatel Academy (Orange Digital Center)",
      lieu: "Dakar",
      debut: "2025-07",
      fin: "2025-08",
      fr: {
        intitule: "Community Manager / Social Media Manager",
        description: "Stratégie de communication digitale, ligne et calendrier éditoriaux, création de contenu, campagnes Facebook, LinkedIn et Twitter Ads, modération et reporting.",
      },
      en: {
        intitule: "Community Manager / Social Media Manager",
        description: "Digital communication strategy, editorial line and calendar, content creation, Facebook, LinkedIn and Twitter Ads campaigns, moderation and reporting.",
      },
    },
    {
      type: "experience",
      organisation: "Projet ALMEMO, Sonatel Academy",
      lieu: "Dakar",
      debut: "2025-04",
      fin: "2025-07",
      fr: {
        intitule: "Designer graphique et monteuse vidéo",
        description: "Logo, charte graphique et identité visuelle ; supports de communication (cartes de visite, flyers, affiches, brochures) ; montage et sous-titrage vidéo.",
      },
      en: {
        intitule: "Graphic Designer and Video Editor",
        description: "Logo, brand guidelines and visual identity; marketing materials (business cards, flyers, posters, brochures); video editing and subtitling.",
      },
    },
    {
      type: "experience",
      organisation: "GreenFuture, Sonatel Academy",
      lieu: "Dakar",
      debut: "2025-03", // corrigé par Mame Bousso : en 2025 (le CV indiquait 2024)
      fin: "2025-04",
      fr: {
        intitule: "Cheffe de projet digital",
        description: "Mon premier rôle de cheffe de projet digital, dans le cadre de la formation à Sonatel Academy : je découvre le plaisir de coordonner une équipe.",
      },
      en: {
        intitule: "Digital Project Manager",
        description: "My first role as a digital project manager, as part of the Sonatel Academy programme: I discover how much I enjoy coordinating a team.",
      },
    },
    {
      type: "formation",
      organisation: "Sonatel Academy (Orange Digital Center)",
      lieu: "Dakar",
      debut: "2025-02",
      fin: "2025-11",
      fr: {
        intitule: "Certification professionnelle Référent Digital",
        description: "Des mois intenses à l'Orange Digital Center. Je pilote IKIGAÏ Market en Scrumban, du besoin jusqu'au site, et je termine par la remise des diplômes de la promo 2025.",
      },
      en: {
        intitule: "Professional certification – Digital Lead",
        description: "Intense months at the Orange Digital Center. I run IKIGAÏ Market with Scrumban, from needs to website, and finish with the 2025 class graduation.",
      },
    },
    {
      type: "formation",
      organisation: "Université Numérique Cheikh Hamidou Kane (ex-UVS)",
      lieu: "Dakar",
      debut: "2024", // en parallèle de la licence en marketing (précision de Mame Bousso)
      fin: null,
      fr: {
        intitule: "Licence en Informatique – Développement d'applications web et mobiles",
        description: "Menée en même temps que la licence en marketing, pour aller plus loin côté technique. Toujours en cours.",
      },
      en: {
        intitule: "Bachelor's in Computer Science – Web and Mobile App Development",
        description: "Taken alongside the marketing degree, to go further on the technical side. Still ongoing.",
      },
    },
    {
      type: "formation",
      organisation: "École 221",
      lieu: "Dakar",
      debut: "2024",
      fin: "2026", // terminée en 2026 (précision de Mame Bousso)
      fr: {
        intitule: "Licence en Marketing Communication Digitale",
        description: "Comprendre les publics, les marques et les messages : marketing digital, communication et stratégie de contenu. Licence obtenue.",
      },
      en: {
        intitule: "Bachelor's in Digital Marketing & Communication",
        description: "Understanding audiences, brands and messages: digital marketing, communication and content strategy. Degree completed.",
      },
    },
    {
      type: "formation",
      organisation: "Lycée Seydina Limamoulaye",
      lieu: "Guédiawaye",
      debut: "2022-10",
      fin: "2023-07",
      fr: {
        intitule: "Baccalauréat scientifique (série S)",
        description: "Année scolaire 2022-2023, bac obtenu en 2023 : mathématiques, sciences physiques et sciences de la vie.",
      },
      en: {
        intitule: "Scientific Baccalaureate (Series S)",
        description: "2022-2023 school year, baccalaureate earned in 2023: mathematics, physics and life sciences.",
      },
    },
  ],
} as const;

// Contact (section 6) — textes du bloc coordonnées et du formulaire. Future table `textes_sections`.
// Les codes d'erreur (nomCourt, emailInvalide…) viennent de src/lib/schema-contact.ts.
export const contactTemporaire = {
  fr: {
    surTitre: "Contact",
    titreDebut: "Parlons de",
    titreMotCle: "votre projet",
    introduction:
      "Un projet à coordonner, une collaboration, une question ? Écrivez-moi : je vous réponds avec plaisir.",
    titreCoordonnees: "Me joindre directement",
    libelleEmail: "E-mail",
    libelleWhatsapp: "WhatsApp",
    libelleLieu: "Basée à",
    lieu: "Dakar, Sénégal",
    titreReseaux: "Me suivre",
    titreFormulaire: "Envoyer un message",
    obligatoire: "obligatoire",
    nom: "Nom complet",
    email: "Adresse e-mail",
    message: "Votre message",
    exempleNom: "Ex. Awa Diop",
    exempleEmail: "vous@exemple.com",
    exempleMessage: "Parlez-moi de votre projet, de vos délais, de vos besoins…",
    piege: "Ne pas remplir ce champ",
    bouton: "Envoyer le message",
    envoi: "Envoi en cours…",
    succes: "Merci ! Votre message a bien été envoyé. Je vous réponds très vite.",
    erreurs: {
      nomCourt: "Indiquez votre nom (2 caractères minimum).",
      nomLong: "Votre nom est trop long (80 caractères maximum).",
      emailInvalide: "Indiquez une adresse e-mail valide.",
      messageCourt: "Votre message est un peu court (10 caractères minimum).",
      messageLong: "Votre message est trop long (2 000 caractères maximum).",
      invalide: "Vérifiez les champs signalés en rouge.",
      tropRapide: "Merci de patienter quelques secondes avant d'envoyer.",
      tropDEnvois: "Vous avez déjà envoyé plusieurs messages. Réessayez dans quelques minutes.",
      inconnue: "Une erreur est survenue. Réessayez plus tard.",
    },
  },
  en: {
    surTitre: "Contact",
    titreDebut: "Let's talk about",
    titreMotCle: "your project",
    introduction: "A project to coordinate, a collaboration, a question? Write to me: I'll be happy to reply.",
    titreCoordonnees: "Reach me directly",
    libelleEmail: "Email",
    libelleWhatsapp: "WhatsApp",
    libelleLieu: "Based in",
    lieu: "Dakar, Senegal",
    titreReseaux: "Follow me",
    titreFormulaire: "Send a message",
    obligatoire: "required",
    nom: "Full name",
    email: "Email address",
    message: "Your message",
    exempleNom: "e.g. Awa Diop",
    exempleEmail: "you@example.com",
    exempleMessage: "Tell me about your project, your deadlines, your needs…",
    piege: "Do not fill in this field",
    bouton: "Send message",
    envoi: "Sending…",
    succes: "Thank you! Your message has been sent. I'll get back to you very soon.",
    erreurs: {
      nomCourt: "Please enter your name (at least 2 characters).",
      nomLong: "Your name is too long (80 characters maximum).",
      emailInvalide: "Please enter a valid email address.",
      messageCourt: "Your message is a little short (at least 10 characters).",
      messageLong: "Your message is too long (2,000 characters maximum).",
      invalide: "Please check the fields marked in red.",
      tropRapide: "Please wait a few seconds before sending.",
      tropDEnvois: "You have already sent several messages. Please try again in a few minutes.",
      inconnue: "Something went wrong. Please try again later.",
    },
  },
} as const;

export const reseauxTemporaires = [
  { reseau: "LinkedIn", url: "https://www.linkedin.com/in/mame-bousso-thioune-519413352" },
  { reseau: "Instagram", url: "https://www.instagram.com/maame_boousso" },
  { reseau: "TikTok", url: "https://www.tiktok.com/@soo_baaly" },
];
