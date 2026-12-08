import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « Projets », partagées par les formulaires (navigateur) et les Server Actions (serveur).
// Chaque champ texte : [longueur minimale, longueur maximale] ; minimale 0 = facultatif.

/** Titres de la section Projets (table `textes_sections`, clés « projets.<nom> »). */
export const CHAMPS_TITRES = {
  sur_titre: [1, 40],
  titre_debut: [2, 60],
  titre_mot_cle: [1, 40],
  introduction: [10, 240],
} as const;

/** Textes FR/EN d'un projet (table `projets`). */
export const CHAMPS_PROJET = {
  titre: [2, 80],
  categorie: [0, 40],
  description_courte: [10, 220],
  role: [0, 120],
  contexte: [0, 1500],
  resultat: [0, 600],
  alt_couverture: [0, 200],
} as const;

export const LIMITES_ETAPE = [5, 300] as const;
export const LIMITES_TECHNOLOGIE = [1, 40] as const;
export const LIMITES_ALT_IMAGE = [5, 200] as const;
export const LIMITES_SLUG = [3, 60] as const;
export const LIMITE_LIEN = 300;

export const NOMBRES = {
  etape: { min: 0, max: 10 },
  technologie: { min: 0, max: 12 },
  image: { min: 0, max: 8 },
} as const;

/** Adresse de la page : lettres minuscules sans accent, chiffres et tirets (ex. ikigai-market). */
export const MOTIF_SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Chemin d'une image du projet dans le bucket « images » (ex. projets/1733412345-ab12.webp),
 *  ou image de départ rangée dans le dossier public/creations du site (ex. /creations/ikigai-maquette-panneau.webp). */
export const MOTIF_CHEMIN_IMAGE =
  /^(projets\/[a-z0-9][a-z0-9_-]*(\/[a-z0-9][a-z0-9_-]*)*|\/creations\/[a-z0-9][a-z0-9-]*)\.(webp|jpe?g|png)$/i;

/** Propose une adresse à partir d'un titre : « Ikigai Market ! » → « ikigai-market ». */
export function slugDepuis(titre: string) {
  return titre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // retire les accents
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITES_SLUG[1])
    .replace(/-+$/, "");
}

// Champ vide → « obligatoire » ; rempli mais trop court → « tropCourt »
const texte = ([min, max]: readonly [number, number]) =>
  min === 0
    ? z.string().trim().max(max, `tropLong:${max}`)
    : z.string().trim().min(1, "obligatoire").min(min, `tropCourt:${min}`).max(max, `tropLong:${max}`);

const lien = z
  .string()
  .trim()
  .max(LIMITE_LIEN, `tropLong:${LIMITE_LIEN}`)
  .refine((v) => v === "" || /^https:\/\/[^\s/$.?#][^\s]*$/i.test(v), "lienHttps");

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");
const CLE_LIGNE = /^n?\d{1,12}$/;

/** Outil commun : vérifie une valeur et range le code d'erreur sous le nom du champ. */
function verificateur(erreurs: Erreurs) {
  return <T>(nom: string, regle: z.ZodType<T>, valeur: unknown): T | undefined => {
    const r = regle.safeParse(valeur);
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return undefined;
  };
}

/** Titres de la section (page liste des projets). */
export function validerTitresProjets(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = verificateur(erreurs);
  const titres = Object.entries(CHAMPS_TITRES).map(([nom, limites]) => ({
    cle: `projets.${nom}`,
    texte_fr: verifier(`${nom}_fr`, texte(limites), lire(f, `${nom}_fr`)) ?? "",
    texte_en: verifier(`${nom}_en`, texte(limites), lire(f, `${nom}_en`)) ?? "",
  }));
  return Object.keys(erreurs).length > 0 ? { donnees: null, erreurs } : { donnees: titres, erreurs: null };
}

/**
 * Fiche d'un projet. Les listes (étapes, technologies, galerie) suivent l'ordre des champs cachés
 * « <liste>_cle » ; leurs champs sont nommés <liste>_<cle>_<champ>_<fr|en>.
 */
export function validerProjet(f: FormData) {
  const erreurs: Erreurs = {};
  const verifier = verificateur(erreurs);
  const bilingue = (nom: string, limites: readonly [number, number]) => ({
    fr: verifier(`${nom}_fr`, texte(limites), lire(f, `${nom}_fr`)) ?? "",
    en: verifier(`${nom}_en`, texte(limites), lire(f, `${nom}_en`)) ?? "",
  });
  const cles = (liste: keyof typeof NOMBRES) => {
    const valeurs = f.getAll(`${liste}_cle`).map(String);
    const { min, max } = NOMBRES[liste];
    if (
      valeurs.length < min ||
      valeurs.length > max ||
      valeurs.some((c) => !CLE_LIGNE.test(c)) ||
      new Set(valeurs).size !== valeurs.length
    ) {
      erreurs[`${liste}_liste`] = "invalide";
      return [];
    }
    return valeurs;
  };

  // Textes
  const textes = Object.fromEntries(Object.entries(CHAMPS_PROJET).map(([nom, limites]) => [nom, bilingue(nom, limites)])) as Record<
    keyof typeof CHAMPS_PROJET,
    { fr: string; en: string }
  >;

  // Adresse, année, liens
  const slug = verifier(
    "slug",
    z
      .string()
      .trim()
      .min(1, "obligatoire")
      .min(LIMITES_SLUG[0], `tropCourt:${LIMITES_SLUG[0]}`)
      .max(LIMITES_SLUG[1], `tropLong:${LIMITES_SLUG[1]}`)
      .regex(MOTIF_SLUG, "slug"),
    lire(f, "slug"),
  );
  const annee = verifier(
    "annee",
    z
      .string()
      .trim()
      .refine((v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1990 && Number(v) <= 2100), "annee"),
    lire(f, "annee"),
  );
  const lienDemo = verifier("lien_demo", lien, lire(f, "lien_demo"));
  const lienCode = verifier("lien_code", lien, lire(f, "lien_code"));

  // Image de couverture : chemin envoyé par le champ image (vide = pas d'image) ; sa description devient obligatoire
  const couverture = verifier(
    "image_couverture",
    z.string().refine((v) => v === "" || MOTIF_CHEMIN_IMAGE.test(v), "invalide"),
    lire(f, "image_couverture"),
  );
  if (couverture) {
    for (const l of ["fr", "en"] as const) {
      const nom = `alt_couverture_${l}`;
      if (!erreurs[nom] && textes.alt_couverture[l].length < LIMITES_ALT_IMAGE[0])
        erreurs[nom] = textes.alt_couverture[l] ? `tropCourt:${LIMITES_ALT_IMAGE[0]}` : "obligatoire";
    }
  }

  // Listes
  const etapes = cles("etape").map((c) => bilingue(`etape_${c}_texte`, LIMITES_ETAPE));
  const technologies = cles("technologie").map((c) => bilingue(`technologie_${c}_nom`, LIMITES_TECHNOLOGIE));
  const images = cles("image").map((c) => ({
    id: c.startsWith("n") ? null : Number(c),
    url: verifier(`image_${c}_url`, z.string().regex(MOTIF_CHEMIN_IMAGE, "imageVide"), lire(f, `image_${c}_url`)) ?? "",
    alt: bilingue(`image_${c}_alt`, LIMITES_ALT_IMAGE),
  }));

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };

  const facultatif = (v: string) => (v === "" ? null : v);
  return {
    donnees: {
      projet: {
        slug: slug as string,
        publie: f.get("publie") === "on",
        titre_fr: textes.titre.fr,
        titre_en: textes.titre.en,
        categorie_fr: textes.categorie.fr,
        categorie_en: textes.categorie.en,
        description_courte_fr: textes.description_courte.fr,
        description_courte_en: textes.description_courte.en,
        role_fr: facultatif(textes.role.fr),
        role_en: facultatif(textes.role.en),
        contexte_fr: textes.contexte.fr,
        contexte_en: textes.contexte.en,
        resultat_fr: facultatif(textes.resultat.fr),
        resultat_en: facultatif(textes.resultat.en),
        annee: facultatif(annee ?? ""),
        lien_demo: facultatif(lienDemo ?? ""),
        lien_code: facultatif(lienCode ?? ""),
        image_couverture_url: facultatif(couverture ?? ""),
        alt_couverture_fr: textes.alt_couverture.fr,
        alt_couverture_en: textes.alt_couverture.en,
        etapes_fr: etapes.map((e) => e.fr),
        etapes_en: etapes.map((e) => e.en),
        technologies_fr: technologies.map((t) => t.fr),
        technologies_en: technologies.map((t) => t.en),
      },
      images,
    },
    erreurs: null,
  };
}

export type DonneesProjet = NonNullable<ReturnType<typeof validerProjet>["donnees"]>;
