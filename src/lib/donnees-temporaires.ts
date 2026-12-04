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

export const reseauxTemporaires = [
  { reseau: "LinkedIn", url: "https://www.linkedin.com/in/mame-bousso-thioune-519413352" },
  { reseau: "Instagram", url: "https://www.instagram.com/maame_boousso" },
  { reseau: "TikTok", url: "https://www.tiktok.com/@soo_baaly" },
];
