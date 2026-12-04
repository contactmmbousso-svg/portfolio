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
    src: "/temporaire/portrait.webp", // provisoire : sera remplacée par la photo détourée (Admin)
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
    altPhoto: "Portrait de Mame Bousso Thioune, souriante, bras croisés",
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
    altPhoto: "Portrait of Mame Bousso Thioune, smiling, arms crossed",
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
// à part celui de Mame Bousso (règle n°7). IKIGAÏ Market : pas encore d'image.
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
      fr: {
        titre: "IKIGAÏ Market",
        categorie: "Gestion de projet",
        descriptionCourte:
          "Projet fil rouge à Sonatel Academy, mené en Scrumban : des besoins et de l'étude de marché jusqu'au site web et à la communication.",
        technologies: ["Scrumban", "Trello", "Business Model Canvas", "Figma"],
        altImage: "",
      },
      en: {
        titre: "IKIGAÏ Market",
        categorie: "Project management",
        descriptionCourte:
          "Capstone project at Sonatel Academy, run with Scrumban: from needs and market research to the website and communication.",
        technologies: ["Scrumban", "Trello", "Business Model Canvas", "Figma"],
        altImage: "",
      },
    },
    {
      slug: "hackathon-adepme",
      image: "/temporaire/projets/hackathon-adepme.webp",
      fr: {
        titre: "Hackathon Challenge ADEPME",
        categorie: "Travail d'équipe · 2e prix",
        descriptionCourte:
          "2e prix (1 000 000 F CFA) avec Belladone, une équipe de 6 femmes devenue depuis une agence de communication digitale.",
        technologies: ["Charte graphique", "Brand guidelines", "Landing page", "Pitch"],
        altImage: "Écran présentant la charte graphique proposée pour l'ADEPME : logo, couleurs et police",
      },
      en: {
        titre: "ADEPME Hackathon Challenge",
        categorie: "Teamwork · 2nd prize",
        descriptionCourte:
          "2nd prize (1,000,000 F CFA) with Belladone, a team of 6 women that has since become a digital communication agency.",
        technologies: ["Visual identity", "Brand guidelines", "Landing page", "Pitch"],
        altImage: "Screen showing the visual identity proposed for ADEPME: logo, colours and font",
      },
    },
    {
      slug: "atelier-branding",
      image: "/temporaire/projets/atelier-branding.webp",
      fr: {
        titre: "Atelier « Branding et identité de marque »",
        categorie: "Formation",
        descriptionCourte:
          "Une journée de formation pour des entrepreneurs et des PME/PMI, dont le module « Connaître sa cible ».",
        technologies: ["Branding", "Pédagogie", "Prise de parole"],
        altImage: "Mame Bousso Thioune animant l'atelier, devant la diapositive « Connaître sa cible »",
      },
      en: {
        titre: "“Branding and brand identity” workshop",
        categorie: "Training",
        descriptionCourte:
          "A one-day training for entrepreneurs and SMEs, including the “Know your target audience” module.",
        technologies: ["Branding", "Teaching", "Public speaking"],
        altImage: "Mame Bousso Thioune leading the workshop, in front of the “Know your target audience” slide",
      },
    },
  ],
} as const;

// Parcours (section 5) — expériences, formations et moments forts du CV, racontés comme un film
// (page /[langue]/parcours, « salle de cinéma »). Future table `experiences`
// (intitulé, organisation, lieu, date_debut, date_fin vide = en cours, description, récit, images, type).
// Dates au format « AAAA-MM » (ou « AAAA » si le mois n'est pas connu). Les chapitres sont triés par date.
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
    voixOff: "Voix off",
    activerVoix: "Activer la voix off",
    couperVoix: "Couper la voix off",
    titrePage: "Mon parcours",
    sousTitrePage: "Un film en plusieurs chapitres",
    presente: "Mame Bousso présente",
    chapitre: "Chapitre",
    lecture: "Lecture",
    pause: "Pause",
    precedent: "Chapitre précédent",
    suivant: "Chapitre suivant",
    pellicule: "Pellicule : choisir un chapitre",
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
    voixOff: "Voice-over",
    activerVoix: "Turn on voice-over",
    couperVoix: "Turn off voice-over",
    titrePage: "My journey",
    sousTitrePage: "A film in several chapters",
    presente: "Mame Bousso presents",
    chapitre: "Chapter",
    lecture: "Play",
    pause: "Pause",
    precedent: "Previous chapter",
    suivant: "Next chapter",
    pellicule: "Film strip: choose a chapter",
    passerIntro: "Skip intro",
    enCours: "Ongoing",
    aujourdhui: "present",
    fin: "To be continued…",
    finTexte: "Maybe the next chapter will be written with you.",
    boutonContact: "Contact me",
    boutonRetour: "Back to home",
  },
  elements: [
    {
      type: "experience",
      organisation: "Delivery Unit – Made In Senegal Center (Ministère de l'Industrie et du Commerce)",
      lieu: "Dakar",
      debut: "2025-12",
      fin: null,
      images: ["/temporaire/parcours/aujourdhui.webp"],
      fr: {
        recit: "Aujourd'hui, je coordonne des projets au Made In Senegal Center. Et l'histoire continue…",
        altImages: ["Portrait de Mame Bousso Thioune, souriante, bras croisés"],
        intitule: "Chargée de projet & coordination",
        description: "Coordination et suivi opérationnel des projets, planification des activités, gestion des livrables, comptes rendus de réunion, coordination interservices et amélioration des processus.",
      },
      en: {
        recit: "Today, I coordinate projects at the Made In Senegal Center. And the story goes on…",
        altImages: ["Portrait of Mame Bousso Thioune, smiling, arms crossed"],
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
      images: [],
      fr: {
        recit: "Le web de A à Z : je conçois des interfaces, je monte des sites et je les fais trouver sur Google.",
        altImages: [],
        intitule: "UI/UX Designer · Sites web CMS · SEO & SEA",
        description: "Interfaces sur Figma, sites et portfolios sur WordPress et Webflow, hébergement, référencement naturel et payant, analyse de trafic avec Google Analytics.",
      },
      en: {
        recit: "The web from A to Z: I design interfaces, build websites and help them get found on Google.",
        altImages: [],
        intitule: "UI/UX Designer · CMS websites · SEO & SEA",
        description: "Interfaces in Figma, websites and portfolios on WordPress and Webflow, hosting, organic and paid search, traffic analysis with Google Analytics.",
      },
    },
    {
      type: "evenement",
      organisation: "ADEPME · équipe Belladone",
      lieu: "Dakar",
      debut: "2025-09",
      fin: "2025-09",
      images: ["/temporaire/parcours/hackathon-adepme.webp"],
      fr: {
        recit: "Hackathon ADEPME avec Belladone, une équipe de 6 femmes : 2e prix et 1 000 000 F CFA.",
        altImages: ["Écran présentant la charte graphique proposée pour l'ADEPME : logo, couleurs et police"],
        intitule: "Hackathon Challenge ADEPME · 2e prix",
        description: "",
      },
      en: {
        recit: "ADEPME Hackathon with Belladone, a team of 6 women: 2nd prize and 1,000,000 F CFA.",
        altImages: ["Screen showing the visual identity proposed for ADEPME: logo, colours and font"],
        intitule: "ADEPME Hackathon Challenge · 2nd prize",
        description: "",
      },
    },
    {
      type: "experience",
      organisation: "Sonatel Academy (Orange Digital Center)",
      lieu: "Dakar",
      debut: "2025-07",
      fin: "2025-08",
      images: [],
      fr: {
        recit: "Community manager : stratégie, contenus, campagnes publicitaires… je fais parler les marques.",
        altImages: [],
        intitule: "Community Manager / Social Media Manager",
        description: "Stratégie de communication digitale, ligne et calendrier éditoriaux, création de contenu, campagnes Facebook, LinkedIn et Twitter Ads, modération et reporting.",
      },
      en: {
        recit: "Community manager: strategy, content, ad campaigns… I give brands a voice.",
        altImages: [],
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
      images: [],
      fr: {
        recit: "Je donne une image à un projet : logo, charte graphique, supports imprimés et vidéos.",
        altImages: [],
        intitule: "Designer graphique et monteuse vidéo",
        description: "Logo, charte graphique et identité visuelle ; supports de communication (cartes de visite, flyers, affiches, brochures) ; montage et sous-titrage vidéo.",
      },
      en: {
        recit: "I give a project its image: logo, brand guidelines, printed materials and videos.",
        altImages: [],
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
      images: [],
      fr: {
        recit: "Mon premier rôle de cheffe de projet digital : je découvre le plaisir de coordonner une équipe.",
        altImages: [],
        intitule: "Cheffe de projet digital",
        description: "Projet digital mené dans le cadre de la formation à Sonatel Academy.",
      },
      en: {
        recit: "My first role as a digital project manager: I discover how much I enjoy coordinating a team.",
        altImages: [],
        intitule: "Digital Project Manager",
        description: "Digital project led as part of the Sonatel Academy programme.",
      },
    },
    {
      type: "formation",
      organisation: "Université Numérique Cheikh Hamidou Kane (ex-UVS)",
      lieu: "Dakar",
      debut: "2025",
      fin: null,
      images: [],
      fr: {
        recit: "Je reprends aussi le chemin de l'université, en informatique, pour aller plus loin côté technique.",
        altImages: [],
        intitule: "Licence en Informatique – Développement d'applications web et mobiles",
        description: "",
      },
      en: {
        recit: "I also go back to university, in computer science, to go further on the technical side.",
        altImages: [],
        intitule: "Bachelor's in Computer Science – Web and Mobile App Development",
        description: "",
      },
    },
    {
      type: "formation",
      organisation: "Sonatel Academy (École de code)",
      lieu: "Dakar",
      debut: "2025-02",
      fin: "2025-11",
      images: [
        "/temporaire/parcours/ikigai-gestion-de-projet.webp",
        "/temporaire/parcours/ikigai-identite.webp",
        "/temporaire/parcours/sonatel-devant-academie.webp",
        "/temporaire/parcours/sonatel-certificat.webp",
        "/temporaire/parcours/sonatel-remise-diplome.webp",
      ],
      fr: {
        recit: "Sonatel Academy : des mois intenses pour devenir Référente Digital. Je pilote IKIGAÏ Market en Scrumban, du besoin jusqu'au site… et le diplôme est au bout.",
        altImages: [
          "Mame Bousso présente la gestion de projet d'IKIGAÏ Market devant un écran",
          "Présentation de l'identité visuelle d'IKIGAÏ Market : deux sweats au logo",
          "Mame Bousso, souriante, devant l'Orange Digital Center de Sonatel",
          "Mame Bousso tient son certificat devant Sonatel Academy",
          "Cérémonie de remise des diplômes, toque orange sur la tête",
        ],
        intitule: "Certification professionnelle Référent Digital",
        description: "",
      },
      en: {
        recit: "Sonatel Academy: intense months to become a Digital Lead. I run IKIGAÏ Market with Scrumban, from needs to website… and the diploma at the end.",
        altImages: [
          "Mame Bousso presents IKIGAÏ Market's project management in front of a screen",
          "IKIGAÏ Market's visual identity: two hoodies with the logo",
          "Mame Bousso, smiling, in front of Sonatel's Orange Digital Center",
          "Mame Bousso holds her certificate in front of Sonatel Academy",
          "Graduation ceremony, wearing an orange cap",
        ],
        intitule: "Professional certification – Digital Lead",
        description: "",
      },
    },
    {
      type: "formation",
      organisation: "École 221",
      lieu: "Dakar",
      debut: "2024-01",
      fin: null,
      images: [],
      fr: {
        recit: "Je choisis le marketing et la communication digitale : comprendre les publics, les marques et les messages.",
        altImages: [],
        intitule: "Licence en Marketing Communication Digitale",
        description: "",
      },
      en: {
        recit: "I choose digital marketing and communication: understanding audiences, brands and messages.",
        altImages: [],
        intitule: "Bachelor's in Digital Marketing & Communication",
        description: "",
      },
    },
    {
      type: "formation",
      organisation: "Lycée Seydina Limamoulaye",
      lieu: "Guédiawaye",
      debut: "2022-10",
      fin: "2023-07",
      images: ["/temporaire/parcours/bac-2023.webp"],
      fr: {
        recit: "Tout commence à Guédiawaye, avec un bac scientifique : la rigueur et la logique comme point de départ.",
        altImages: ["Mame Bousso souriante, un foulard orange sur la tête, dans la cour du lycée en 2023"],
        intitule: "Baccalauréat scientifique (série S)",
        description: "",
      },
      en: {
        recit: "It all starts in Guédiawaye, with a science baccalaureate: rigour and logic as a starting point.",
        altImages: ["Mame Bousso smiling, an orange scarf over her head, in the high school courtyard in 2023"],
        intitule: "Scientific Baccalaureate (Series S)",
        description: "",
      },
    },
  ],
} as const;

export const reseauxTemporaires = [
  { reseau: "LinkedIn", url: "https://www.linkedin.com/in/mame-bousso-thioune-519413352" },
  { reseau: "Instagram", url: "https://www.instagram.com/maame_boousso" },
  { reseau: "TikTok", url: "https://www.tiktok.com/@soo_baaly" },
];
