import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « Apparence », partagées par le formulaire (navigateur) et la Server Action (serveur).

/** Polices autorisées (REGLES_DESIGN.md, section 3 ; mêmes listes que la table `apparence`). */
export const POLICES_TITRES = ["Bricolage Grotesque", "Sora"] as const;
export const POLICES_TEXTE = ["DM Sans", "Inter"] as const;

export const COULEURS_PAR_DEFAUT = {
  couleur_principale: "#F97316",
  couleur_secondaire: "#0F172A",
  couleur_accent: "#C2410C",
} as const;

/** Chemin du logo dans le bucket « images » (ex. logo/1733412345-ab12.webp). */
export const MOTIF_CHEMIN_LOGO = /^logo\/[a-z0-9][a-z0-9_-]*\.(webp|jpe?g|png)$/i;
const MOTIF_COULEUR = /^#[0-9A-Fa-f]{6}$/;

/** Fonds fixes du thème (src/app/globals.css) sur lesquels les couleurs choisies doivent rester lisibles. */
const FONDS = { blanc: "#FFFFFF", surfaceDouce: "#FFF7ED", texteClair: "#F5F5F4", surfaceSombre: "#161616" } as const;
/** WCAG AA : 4,5:1 pour le texte (REGLES_DESIGN.md, section 8). */
export const CONTRASTE_MIN = 4.5;

// ---------- Contraste (formule officielle WCAG 2) ----------
function luminance(hex: string) {
  const canal = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(1) + 0.7152 * canal(3) + 0.0722 * canal(5);
}

/** Rapport de contraste entre deux couleurs « #RRGGBB » (de 1:1 à 21:1). */
export function contraste(a: string, b: string) {
  const [clair, fonce] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (fonce + 0.05);
}

type Couleurs = { couleur_principale: string; couleur_secondaire: string; couleur_accent: string };

/** Les 4 vérifications de lisibilité : où la couleur est utilisée, et son contraste le plus faible. */
export function verificationsContraste(c: Couleurs) {
  return [
    // Boutons : texte encre sur fond de la couleur principale
    { champ: "couleur_principale", code: "contrasteBouton", valeur: contraste(c.couleur_principale, c.couleur_secondaire) },
    // Mode sombre : liens et détails de la couleur principale sur fond noir
    { champ: "couleur_principale", code: "contrasteSombre", valeur: contraste(c.couleur_principale, FONDS.surfaceSombre) },
    // Texte et pied de page : encre sur blanc, texte clair sur fond encre
    { champ: "couleur_secondaire", code: "contrasteTexte", valeur: contraste(c.couleur_secondaire, FONDS.texteClair) },
    // Liens et petits textes colorés sur fond blanc ou crème
    {
      champ: "couleur_accent",
      code: "contrasteLien",
      valeur: Math.min(contraste(c.couleur_accent, FONDS.blanc), contraste(c.couleur_accent, FONDS.surfaceDouce)),
    },
  ].map((v) => ({ ...v, valeur: Math.floor(v.valeur * 10) / 10, ok: v.valeur >= CONTRASTE_MIN }));
}

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");

export function validerApparence(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = <T>(nom: string, regle: z.ZodType<T>, valeur: unknown): T | undefined => {
    const r = regle.safeParse(valeur);
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return undefined;
  };

  const couleur = (nom: keyof Couleurs) =>
    verifier(nom, z.string().trim().min(1, "obligatoire").regex(MOTIF_COULEUR, "couleur"), lire(f, nom))?.toUpperCase();
  const couleurs = {
    couleur_principale: couleur("couleur_principale"),
    couleur_secondaire: couleur("couleur_secondaire"),
    couleur_accent: couleur("couleur_accent"),
  };
  if (couleurs.couleur_principale && couleurs.couleur_secondaire && couleurs.couleur_accent) {
    for (const v of verificationsContraste(couleurs as Couleurs)) {
      if (!v.ok && !erreurs[v.champ]) erreurs[v.champ] = v.code;
    }
  }

  const police_titres = verifier("police_titres", z.enum(POLICES_TITRES, "invalide"), lire(f, "police_titres"));
  const police_texte = verifier("police_texte", z.enum(POLICES_TEXTE, "invalide"), lire(f, "police_texte"));
  const logo = verifier(
    "logo_url",
    z.string().refine((v) => v === "" || MOTIF_CHEMIN_LOGO.test(v), "invalide"),
    lire(f, "logo_url"),
  );

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return {
    donnees: {
      apparence: {
        ...(couleurs as Couleurs),
        police_titres: police_titres as (typeof POLICES_TITRES)[number],
        police_texte: police_texte as (typeof POLICES_TEXTE)[number],
        mode_sombre_actif: f.get("mode_sombre_actif") === "on",
      },
      logo: logo ? logo : null,
    },
    erreurs: null,
  };
}
