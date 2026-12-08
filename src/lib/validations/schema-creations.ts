import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « Créations et publicités », partagées par le formulaire (navigateur) et la Server Action (serveur).

export const TYPES_CREATION = ["affiche", "logo", "brochure"] as const;
export const FORMATS_VIDEO = ["paysage", "portrait"] as const;

export const CHAMPS_CREATION = { titre: [2, 80], client: [0, 80] } as const;
export const CHAMPS_PUBLICITE = { titre: [2, 80], description: [0, 240] } as const;

export const NOMBRES = {
  creation: { min: 0, max: 60 },
  publicite: { min: 0, max: 12 },
} as const;

/** Vidéos acceptées : MP4 ou WebM, 50 Mo maximum (limite du bucket « videos »). */
export const TYPES_VIDEO = ["video/mp4", "video/webm"] as const;
export const POIDS_MAX_VIDEO = 50 * 1024 * 1024;

/** Image : envoyée dans Storage (creations/…) ou image de départ du dossier public/ (/creations/…, /publicites/…). */
export const MOTIF_IMAGE = /^(creations\/[a-z0-9][a-z0-9_-]*|\/(creations|publicites)\/[a-z0-9][a-z0-9-]*)\.(webp|jpe?g|png)$/i;
/** Vidéo : envoyée dans le bucket « videos » (publicites/…) ou vidéo de départ du dossier public/publicites. */
export const MOTIF_VIDEO = /^\/?publicites\/[a-z0-9][a-z0-9_-]*\.(mp4|webm)$/i;

export function verifierVideo(fichier: { type: string; size: number }): "typeVideo" | "poidsVideo" | null {
  if (!(TYPES_VIDEO as readonly string[]).includes(fichier.type)) return "typeVideo";
  if (fichier.size > POIDS_MAX_VIDEO) return "poidsVideo";
  return null;
}

const texte = ([min, max]: readonly [number, number]) =>
  min === 0
    ? z.string().trim().max(max, `tropLong:${max}`)
    : z.string().trim().min(1, "obligatoire").min(min, `tropCourt:${min}`).max(max, `tropLong:${max}`);

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");
const CLE_LIGNE = /^n?\d{1,12}$/;
const idDe = (cle: string) => (cle.startsWith("n") ? null : Number(cle));

/**
 * Lit et vérifie tout le formulaire. Noms des champs :
 * - créations : ordre donné par « creation_cle », champs creation_<cle>_type, creation_<cle>_image,
 *   creation_<cle>_titre_<fr|en>, creation_<cle>_client_<fr|en> ;
 * - publicités : ordre donné par « publicite_cle », champs publicite_<cle>_format, _video, _apercu,
 *   publicite_<cle>_titre_<fr|en>, publicite_<cle>_description_<fr|en>.
 */
export function validerCreations(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = <T>(nom: string, regle: z.ZodType<T>, valeur: unknown): T | undefined => {
    const r = regle.safeParse(valeur);
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return undefined;
  };
  const bilingue = (nom: string, limites: readonly [number, number]) => ({
    fr: verifier(`${nom}_fr`, texte(limites), lire(f, `${nom}_fr`)) ?? "",
    en: verifier(`${nom}_en`, texte(limites), lire(f, `${nom}_en`)) ?? "",
  });
  const cles = (champ: string, { min, max }: { min: number; max: number }) => {
    const liste = f.getAll(champ).map(String);
    if (liste.length < min || liste.length > max || liste.some((c) => !CLE_LIGNE.test(c)) || new Set(liste).size !== liste.length) {
      erreurs[`${champ.replace(/_cle$/, "")}_liste`] = "invalide";
      return [];
    }
    return liste;
  };

  const creations = cles("creation_cle", NOMBRES.creation).map((cle) => {
    const base = `creation_${cle}`;
    return {
      id: idDe(cle),
      categorie: verifier(`${base}_type`, z.enum(TYPES_CREATION), lire(f, `${base}_type`)) ?? "affiche",
      image: verifier(`${base}_image`, z.string().regex(MOTIF_IMAGE, "imageVide"), lire(f, `${base}_image`)) ?? "",
      titre: bilingue(`${base}_titre`, CHAMPS_CREATION.titre),
      client: bilingue(`${base}_client`, CHAMPS_CREATION.client),
    };
  });

  const publicites = cles("publicite_cle", NOMBRES.publicite).map((cle) => {
    const base = `publicite_${cle}`;
    const apercu = lire(f, `${base}_apercu`);
    return {
      id: idDe(cle),
      format: verifier(`${base}_format`, z.enum(FORMATS_VIDEO), lire(f, `${base}_format`)) ?? "paysage",
      video: verifier(`${base}_video`, z.string().regex(MOTIF_VIDEO, "videoVide"), lire(f, `${base}_video`)) ?? "",
      apercu:
        verifier(
          `${base}_apercu`,
          z.string().refine((v) => v === "" || MOTIF_IMAGE.test(v), "invalide"),
          apercu,
        ) || null,
      titre: bilingue(`${base}_titre`, CHAMPS_PUBLICITE.titre),
      description: bilingue(`${base}_description`, CHAMPS_PUBLICITE.description),
    };
  });

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { creations, publicites }, erreurs: null };
}
