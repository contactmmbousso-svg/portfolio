import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « CV », partagées par le formulaire (navigateur) et les Server Actions (serveur).

/** 5 Mo maximum (REGLES_PROJET.md, section 4, règle n°7 ; même limite que le bucket « documents »). */
export const TAILLE_MAX_CV = 5 * 1024 * 1024;
/** Chemin d'un CV dans le bucket « documents » (ex. cv/1733412345678-ab12cd34.pdf). */
export const MOTIF_CHEMIN_CV = /^cv\/\d{10,16}-[a-f0-9]{8}\.pdf$/;

/** Textes des liens de téléchargement (table `textes_sections`). */
export const CHAMPS_TEXTES = {
  bouton_cv: { cle: "hero.bouton_cv", limites: [2, 40] },
  libelle_cv: { cle: "contact.libelle_cv", limites: [2, 30] },
  lien_cv: { cle: "contact.lien_cv", limites: [2, 40] },
} as const;

/** Vérifie un fichier choisi dans le navigateur : PDF, 5 Mo maximum. Renvoie un code d'erreur, ou null. */
export function verifierPdf(fichier: File): string | null {
  if (fichier.size === 0) return "pdfVide";
  if (fichier.type !== "application/pdf" && !/\.pdf$/i.test(fichier.name)) return "typePdf";
  if (fichier.size > TAILLE_MAX_CV) return "poidsPdf";
  return null;
}

/** Un vrai PDF commence toujours par « %PDF- » (on ne croit pas seulement son nom ou son type annoncé). */
export function estUnPdf(octets: Uint8Array): boolean {
  return new TextDecoder().decode(octets.slice(0, 5)) === "%PDF-";
}

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");

export function validerCv(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = <T>(nom: string, regle: z.ZodType<T>, valeur: unknown): T | undefined => {
    const r = regle.safeParse(valeur);
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return undefined;
  };

  // Chemin du CV : vide = pas de CV sur le site
  const chemin = verifier(
    "cv_url",
    z.string().refine((v) => v === "" || MOTIF_CHEMIN_CV.test(v), "invalide"),
    lire(f, "cv_url"),
  );

  const textes = Object.entries(CHAMPS_TEXTES).map(([nom, { cle, limites }]) => {
    const [min, max] = limites;
    const regle = z.string().trim().min(1, "obligatoire").min(min, `tropCourt:${min}`).max(max, `tropLong:${max}`);
    return {
      cle,
      texte_fr: verifier(`${nom}_fr`, regle, lire(f, `${nom}_fr`)) ?? "",
      texte_en: verifier(`${nom}_en`, regle, lire(f, `${nom}_en`)) ?? "",
    };
  });

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { chemin: chemin ?? "", textes }, erreurs: null };
}
