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

export const reseauxTemporaires = [
  { reseau: "LinkedIn", url: "https://www.linkedin.com/in/mame-bousso-thioune-519413352" },
  { reseau: "Instagram", url: "https://www.instagram.com/maame_boousso" },
  { reseau: "TikTok", url: "https://www.tiktok.com/@soo_baaly" },
];
