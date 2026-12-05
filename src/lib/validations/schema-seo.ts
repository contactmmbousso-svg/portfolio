import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « SEO », partagées par le formulaire (navigateur) et la Server Action (serveur).
// SEO (« Search Engine Optimization ») : ce que Google et les réseaux sociaux affichent du site.

/** Titre : Google en affiche environ 60 caractères ; description : environ 155. */
export const CHAMPS_SEO = {
  titre_site: [10, 70],
  description: [20, 170],
} as const;
export const CONSEILS_SEO = { titre_site: 60, description: 155 } as const;

/** Chemin de l'image de partage dans le bucket « images » (ex. partage/1733412345-ab12.jpg). */
export const MOTIF_CHEMIN_PARTAGE = /^partage\/[a-z0-9][a-z0-9_-]*\.(webp|jpe?g|png)$/i;

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");

export function validerSeo(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = <T>(nom: string, regle: z.ZodType<T>, valeur: unknown): T | undefined => {
    const r = regle.safeParse(valeur);
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return undefined;
  };

  const texte = ([min, max]: readonly [number, number]) =>
    z.string().trim().min(1, "obligatoire").min(min, `tropCourt:${min}`).max(max, `tropLong:${max}`);
  const bilingue = (nom: keyof typeof CHAMPS_SEO) => ({
    [`${nom}_fr`]: verifier(`${nom}_fr`, texte(CHAMPS_SEO[nom]), lire(f, `${nom}_fr`)) ?? "",
    [`${nom}_en`]: verifier(`${nom}_en`, texte(CHAMPS_SEO[nom]), lire(f, `${nom}_en`)) ?? "",
  });

  const textes = { ...bilingue("titre_site"), ...bilingue("description") };
  const image = verifier(
    "image_partage_url",
    z.string().refine((v) => v === "" || MOTIF_CHEMIN_PARTAGE.test(v), "invalide"),
    lire(f, "image_partage_url"),
  );

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return {
    donnees: {
      titre_site_fr: textes.titre_site_fr,
      titre_site_en: textes.titre_site_en,
      description_fr: textes.description_fr,
      description_en: textes.description_en,
      image_partage_url: image ? image : null,
    },
    erreurs: null,
  };
}
