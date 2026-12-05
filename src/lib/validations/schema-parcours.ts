import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « Expériences et parcours », partagées par les formulaires (navigateur) et les Server Actions (serveur).
// Chaque champ texte : [longueur minimale, longueur maximale] ; minimale 0 = facultatif.

/** Titres de la section Parcours de la page d'accueil (table `textes_sections`, clés « parcours.<nom> »). */
export const CHAMPS_TITRES = {
  sur_titre: [1, 40],
  titre_debut: [2, 60],
  titre_mot_cle: [1, 40],
  introduction: [10, 300],
} as const;

export const TYPES_EXPERIENCE = ["experience", "formation", "evenement"] as const;

export const CHAMPS_EXPERIENCE = {
  intitule: [2, 120],
  description: [0, 600],
} as const;
export const LIMITES_ORGANISATION = [2, 120] as const;
export const LIMITES_LIEU = [0, 80] as const;

export const CHAMPS_CHAPITRE = { titre: [2, 80] } as const;
export const CHAMPS_SCENE = { titre: [2, 100], recit: [10, 1200] } as const;
export const LIMITES_ALT_IMAGE = [5, 200] as const;

export const NOMBRES = {
  experience: { min: 0, max: 30 },
  scene: { min: 1, max: 12 }, // par chapitre
  image: { min: 0, max: 6 }, // par scène
} as const;

/** Date « AAAA-MM » (mois connu) ou « AAAA » (année seule). */
export const MOTIF_DATE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
/** Chemin d'une photo du parcours dans le bucket « images » (ex. parcours/1733412345-ab12.webp). */
export const MOTIF_CHEMIN_IMAGE = /^parcours\/[a-z0-9][a-z0-9_-]*(\/[a-z0-9][a-z0-9_-]*)*\.(webp|jpe?g|png)$/i;

// Champ vide → « obligatoire » ; rempli mais trop court → « tropCourt »
const texte = ([min, max]: readonly [number, number]) =>
  min === 0
    ? z.string().trim().max(max, `tropLong:${max}`)
    : z.string().trim().min(1, "obligatoire").min(min, `tropCourt:${min}`).max(max, `tropLong:${max}`);
const date = (obligatoire: boolean) =>
  z
    .string()
    .trim()
    .refine((v) => !obligatoire || v !== "", "obligatoire")
    .refine((v) => v === "" || MOTIF_DATE.test(v), "date");

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");
const CLE_LIGNE = /^n?\d{1,12}$/;
const idDe = (cle: string) => (cle.startsWith("n") ? null : Number(cle));

/** Outils communs à toutes les vérifications du module. */
function outils(f: FormData) {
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
  const cles = (champ: string, { min, max }: { min: number; max: number }, nomErreur: string) => {
    const valeurs = f.getAll(champ).map(String);
    if (
      valeurs.length < min ||
      valeurs.length > max ||
      valeurs.some((c) => !CLE_LIGNE.test(c)) ||
      new Set(valeurs).size !== valeurs.length
    ) {
      erreurs[nomErreur] = "invalide";
      return [];
    }
    return valeurs;
  };
  // La fin ne peut pas être avant le début (comparaison sur « AAAA-MM » : l'ordre alphabétique suffit)
  const verifierPeriode = (prefixe: string, debut?: string, fin?: string) => {
    if (debut && fin && fin.slice(0, debut.length) < debut.slice(0, fin.length)) erreurs[`${prefixe}date_fin`] = "finAvantDebut";
  };
  return { erreurs, verifier, bilingue, cles, verifierPeriode };
}

/** Titres de la section + liste des expériences et formations. */
export function validerExperiences(f: FormData) {
  const { erreurs, verifier, bilingue, cles, verifierPeriode } = outils(f);

  const titres = Object.entries(CHAMPS_TITRES).map(([nom, limites]) => {
    const t = bilingue(nom, limites);
    return { cle: `parcours.${nom}`, texte_fr: t.fr, texte_en: t.en };
  });

  const experiences = cles("experience_cle", NOMBRES.experience, "experience_liste").map((c) => {
    const p = `experience_${c}_`;
    const debut = verifier(`${p}date_debut`, date(true), lire(f, `${p}date_debut`));
    const fin = verifier(`${p}date_fin`, date(false), lire(f, `${p}date_fin`));
    verifierPeriode(p, debut, fin);
    const intitule = bilingue(`${p}intitule`, CHAMPS_EXPERIENCE.intitule);
    const description = bilingue(`${p}description`, CHAMPS_EXPERIENCE.description);
    return {
      id: idDe(c),
      valeurs: {
        type: verifier(`${p}type`, z.enum(TYPES_EXPERIENCE, "invalide"), lire(f, `${p}type`)) ?? "experience",
        intitule_fr: intitule.fr,
        intitule_en: intitule.en,
        organisation: verifier(`${p}organisation`, texte(LIMITES_ORGANISATION), lire(f, `${p}organisation`)) ?? "",
        lieu: verifier(`${p}lieu`, texte(LIMITES_LIEU), lire(f, `${p}lieu`)) ?? "",
        date_debut: debut ?? "",
        date_fin: fin ? fin : null,
        description_fr: description.fr,
        description_en: description.en,
      },
    };
  });

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { titres, experiences }, erreurs: null };
}

/** Un chapitre de la salle de cinéma : année, titre, scènes et leurs photos. */
export function validerChapitre(f: FormData) {
  const { erreurs, verifier, bilingue, cles, verifierPeriode } = outils(f);

  const annee = verifier(
    "annee",
    z
      .string()
      .trim()
      .min(1, "obligatoire")
      .refine((v) => /^\d{4}$/.test(v) && Number(v) >= 1990 && Number(v) <= 2100, "annee"),
    lire(f, "annee"),
  );
  const titre = bilingue("titre", CHAMPS_CHAPITRE.titre);

  const vues = new Set<string>(); // une photo ne peut pas être dans deux scènes
  const scenes = cles("scene_cle", NOMBRES.scene, "scene_liste").map((c) => {
    const p = `scene_${c}_`;
    const debut = verifier(`${p}date_debut`, date(false), lire(f, `${p}date_debut`));
    const fin = verifier(`${p}date_fin`, date(false), lire(f, `${p}date_fin`));
    // Une fin sans début n'a pas de sens (sauf si le début est déjà signalé comme mal écrit)
    if (!debut && fin && !erreurs[`${p}date_debut`]) erreurs[`${p}date_debut`] = "obligatoire";
    verifierPeriode(p, debut, fin);
    const t = bilingue(`${p}titre`, CHAMPS_SCENE.titre);
    const recit = bilingue(`${p}recit`, CHAMPS_SCENE.recit);
    const images = cles(`scene_${c}_image_cle`, NOMBRES.image, `scene_${c}_image_liste`).map((k) => {
      if (vues.has(k)) erreurs.scene_liste = "invalide";
      vues.add(k);
      const alt = bilingue(`image_${k}_alt`, LIMITES_ALT_IMAGE);
      return {
        id: idDe(k),
        url: verifier(`image_${k}_url`, z.string().regex(MOTIF_CHEMIN_IMAGE, "imageVide"), lire(f, `image_${k}_url`)) ?? "",
        alt_fr: alt.fr,
        alt_en: alt.en,
      };
    });
    return {
      id: idDe(c),
      valeurs: {
        date_debut: debut ? debut : null,
        date_fin: fin ? fin : null,
        titre_fr: t.fr,
        titre_en: t.en,
        recit_fr: recit.fr,
        recit_en: recit.en,
      },
      images,
    };
  });

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { chapitre: { annee: annee as string, titre_fr: titre.fr, titre_en: titre.en }, scenes }, erreurs: null };
}
