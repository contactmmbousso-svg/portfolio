import { z } from "zod";

// Règles du module « Profil et Hero », partagées par le formulaire (navigateur) et la Server Action (serveur).
// Chaque champ : [longueur minimale, longueur maximale]. Le maximum sert aussi d'attribut maxLength au formulaire.

export const CHAMPS_PROFIL = {
  prenom: [1, 60],
  nom: [1, 60],
  nom_logo: [1, 40],
  titre_fr: [2, 120],
  titre_en: [2, 120],
  accroche_fr: [10, 300],
  accroche_en: [10, 300],
  disponibilite_fr: [0, 80],
  disponibilite_en: [0, 80],
  localisation_fr: [0, 80],
  localisation_en: [0, 80],
  alt_photo_fr: [5, 200],
  alt_photo_en: [5, 200],
} as const;

export const CHAMPS_CARTE = {
  sur_titre_fr: [1, 40],
  sur_titre_en: [1, 40],
  texte_fr: [2, 80],
  texte_en: [2, 80],
} as const;

export const CHAMPS_BOUTONS = {
  bouton_projets_fr: [2, 40],
  bouton_projets_en: [2, 40],
  bouton_contact_fr: [2, 40],
  bouton_contact_en: [2, 40],
} as const;

export const ICONES_CARTE = ["briefcase", "trophy", "badge"] as const;

// Photo : JPG, PNG ou WebP, 2 Mo maximum (REGLES_PROJET.md, règle de sécurité n°7)
export const TYPES_PHOTO = ["image/jpeg", "image/png", "image/webp"] as const;
export const POIDS_MAX_PHOTO = 2 * 1024 * 1024;

/** Codes d'erreur : « obligatoire », « tropCourt:10 », « tropLong:80 », « invalide » (traduits par le formulaire). */
export type Erreurs = Record<string, string>;

const texte = ([min, max]: readonly [number, number]) =>
  z
    .string()
    .trim()
    .min(min, min <= 1 ? "obligatoire" : `tropCourt:${min}`)
    .max(max, `tropLong:${max}`);

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");

/** Lit et vérifie tout le formulaire. Renvoie soit les données prêtes pour la base, soit les erreurs par champ. */
export function validerProfil(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = <T>(nom: string, regle: z.ZodType<T>, valeur: unknown): T | undefined => {
    const r = regle.safeParse(valeur);
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return undefined;
  };

  // 1. Profil (table `profil`)
  const profil: Record<string, string | boolean> = {};
  for (const [nom, limites] of Object.entries(CHAMPS_PROFIL)) {
    const v = verifier(nom, texte(limites), lire(f, nom));
    if (v !== undefined) profil[nom] = v;
  }
  profil.disponible = f.get("disponible") === "on";
  profil.photo_detouree = f.get("photo_detouree") === "on";
  // Si « disponible » est coché, la phrase de disponibilité doit être remplie
  if (profil.disponible) {
    for (const nom of ["disponibilite_fr", "disponibilite_en"]) if (!erreurs[nom] && !profil[nom]) erreurs[nom] = "obligatoire";
  }

  // 2. Cartes du Hero (table `cartes_hero`) : champs nommés carte_<id>_<champ>
  const cartes = f.getAll("carte_id").map((brut) => {
    const id = Number(brut);
    const carte: Record<string, string | number> = { id };
    if (!Number.isInteger(id) || id <= 0) erreurs[`carte_${brut}_icone`] = "invalide";
    const icone = verifier(`carte_${id}_icone`, z.enum(ICONES_CARTE, "invalide"), lire(f, `carte_${id}_icone`));
    if (icone) carte.icone = icone;
    for (const [nom, limites] of Object.entries(CHAMPS_CARTE)) {
      const v = verifier(`carte_${id}_${nom}`, texte(limites), lire(f, `carte_${id}_${nom}`));
      if (v !== undefined) carte[nom] = v;
    }
    return carte;
  });

  // 3. Textes des deux boutons du Hero (table `textes_sections`)
  const boutons: Record<string, string> = {};
  for (const [nom, limites] of Object.entries(CHAMPS_BOUTONS)) {
    const v = verifier(nom, texte(limites), lire(f, nom));
    if (v !== undefined) boutons[nom] = v;
  }

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { profil, cartes, boutons }, erreurs: null };
}

/** Vérifie une photo envoyée (type et poids), côté navigateur comme côté serveur. */
export function verifierPhoto(fichier: { type: string; size: number }): "typePhoto" | "poidsPhoto" | null {
  if (!(TYPES_PHOTO as readonly string[]).includes(fichier.type)) return "typePhoto";
  if (fichier.size > POIDS_MAX_PHOTO) return "poidsPhoto";
  return null;
}
