import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « Contact et réseaux », partagées par le formulaire (navigateur) et la Server Action (serveur).
// (Le formulaire de contact des visiteurs a ses propres règles : src/lib/schema-contact.ts.)

/** Titres et petits textes de la section Contact (table `textes_sections`, clés « contact.<nom> »). */
export const CHAMPS_TITRES = {
  sur_titre: [1, 40],
  titre_debut: [2, 60],
  titre_mot_cle: [1, 40],
  introduction: [10, 240],
  titre_coordonnees: [2, 60],
  libelle_email: [2, 30],
  libelle_whatsapp: [2, 30],
  libelle_lieu: [2, 30],
  lieu: [2, 80],
  titre_reseaux: [2, 40],
} as const;

export const LIMITE_EMAIL = 254;
export const LIMITE_WHATSAPP = 25;
export const LIMITES_RESEAU = [2, 30] as const;
export const LIMITE_LIEN = 300;
export const NOMBRE_RESEAUX = { min: 0, max: 8 } as const;

// Champ vide → « obligatoire » ; rempli mais trop court → « tropCourt »
const texte = ([min, max]: readonly [number, number]) =>
  z.string().trim().min(1, "obligatoire").min(min, `tropCourt:${min}`).max(max, `tropLong:${max}`);

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");
const CLE_LIGNE = /^n?\d{1,12}$/;

export function validerCoordonnees(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = <T>(nom: string, regle: z.ZodType<T>, valeur: unknown): T | undefined => {
    const r = regle.safeParse(valeur);
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return undefined;
  };

  // 1. Coordonnées (table `profil`)
  const email = verifier(
    "email",
    z
      .string()
      .trim()
      .min(1, "obligatoire")
      .max(LIMITE_EMAIL, `tropLong:${LIMITE_EMAIL}`)
      .regex(/^[^@\s]+@[^@\s]+\.[^@\s]+$/, "email"),
    lire(f, "email"),
  );
  // WhatsApp : facultatif ; chiffres, espaces, +, tirets, points et parenthèses (ex. +221 77 000 00 00)
  const whatsapp = verifier(
    "whatsapp",
    z
      .string()
      .trim()
      .max(LIMITE_WHATSAPP, `tropLong:${LIMITE_WHATSAPP}`)
      .refine((v) => v === "" || (/^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8), "telephone"),
    lire(f, "whatsapp"),
  );

  // 2. Titres de la section
  const titres = Object.entries(CHAMPS_TITRES).map(([nom, limites]) => ({
    cle: `contact.${nom}`,
    texte_fr: verifier(`${nom}_fr`, texte(limites), lire(f, `${nom}_fr`)) ?? "",
    texte_en: verifier(`${nom}_en`, texte(limites), lire(f, `${nom}_en`)) ?? "",
  }));

  // 3. Réseaux sociaux (table `liens_sociaux`), dans l'ordre affiché
  const cles = f.getAll("reseau_cle").map(String);
  if (
    cles.length < NOMBRE_RESEAUX.min ||
    cles.length > NOMBRE_RESEAUX.max ||
    cles.some((c) => !CLE_LIGNE.test(c)) ||
    new Set(cles).size !== cles.length
  ) {
    erreurs.reseau_liste = "invalide";
  }
  const reseaux = erreurs.reseau_liste
    ? []
    : cles.map((c) => ({
        id: c.startsWith("n") ? null : Number(c),
        reseau: verifier(`reseau_${c}_nom`, texte(LIMITES_RESEAU), lire(f, `reseau_${c}_nom`)) ?? "",
        url:
          verifier(
            `reseau_${c}_url`,
            z
              .string()
              .trim()
              .min(1, "obligatoire")
              .max(LIMITE_LIEN, `tropLong:${LIMITE_LIEN}`)
              .regex(/^https:\/\/[^\s/$.?#][^\s]*$/, "lienHttps"),
            lire(f, `reseau_${c}_url`),
          ) ?? "",
      }));

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { profil: { email: email as string, whatsapp: whatsapp ?? "" }, titres, reseaux }, erreurs: null };
}
