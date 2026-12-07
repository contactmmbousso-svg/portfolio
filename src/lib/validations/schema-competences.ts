import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « Compétences », partagées par le formulaire (navigateur) et la Server Action (serveur).
// Chaque champ texte : [longueur minimale, longueur maximale].

/** Titres de la section (table `textes_sections`, clés « competences.<nom> »). */
export const CHAMPS_TITRES = {
  sur_titre: [1, 40],
  titre_debut: [2, 60],
  titre_mot_cle: [1, 30],
  introduction: [10, 240],
  outils_titre: [2, 60],
} as const;

export const CHAMPS_CATEGORIE = { titre: [2, 40], texte: [5, 120] } as const;
export const LIMITES_NOM_COMPETENCE = [2, 40] as const;
export const LIMITES_NOM_OUTIL = [1, 30] as const;

/** Nombre d'éléments autorisés dans chaque liste. */
export const NOMBRES = {
  categorie: { min: 1, max: 6 },
  competence: { min: 1, max: 12 }, // par catégorie
  outil: { min: 0, max: 20 },
} as const;

export const ICONES_CATEGORIE = ["projet", "coordination", "communication", "social", "design", "video"] as const;

// Champ vide → « obligatoire » ; rempli mais trop court → « tropCourt »
const texte = ([min, max]: readonly [number, number]) =>
  z
    .string()
    .trim()
    .min(1, "obligatoire")
    .min(min, `tropCourt:${min}`)
    .max(max, `tropLong:${max}`);

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");

/** Clé d'une ligne de liste : identifiant en base (« 12 ») ou repère d'une nouvelle ligne (« n3 »). */
const CLE_LIGNE = /^n?\d{1,12}$/;
const idDe = (cle: string) => (cle.startsWith("n") ? null : Number(cle));

/**
 * Lit et vérifie tout le formulaire. Noms des champs :
 * - catégories : ordre donné par « categorie_cle », champs categorie_<cle>_<champ>_<fr|en> et categorie_<cle>_icone ;
 * - compétences d'une catégorie : ordre donné par « categorie_<cle>_competence_cle », champs competence_<cle>_nom_<fr|en> ;
 * - outils : ordre donné par « outil_cle », champs outil_<cle>_nom_<fr|en>.
 */
export function validerCompetences(f: FormData) {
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
  // Clés d'une liste, dans l'ordre ; null si la liste a été trafiquée (trop d'éléments, clés en double…)
  const cles = (champ: string, { min, max }: { min: number; max: number }, nomErreur: string) => {
    const liste = f.getAll(champ).map(String);
    if (liste.length < min || liste.length > max || liste.some((c) => !CLE_LIGNE.test(c)) || new Set(liste).size !== liste.length) {
      erreurs[nomErreur] = "invalide";
      return [];
    }
    return liste;
  };

  // 1. Titres de la section
  const titres = Object.fromEntries(
    Object.entries(CHAMPS_TITRES).map(([nom, limites]) => [nom, bilingue(nom, limites)])
  ) as Record<keyof typeof CHAMPS_TITRES, { fr: string; en: string }>;

  // 2. Catégories et leurs compétences
  const vues = new Set<string>(); // une compétence ne peut pas apparaître dans deux catégories
  const categories = cles("categorie_cle", NOMBRES.categorie, "categorie_liste").map((cle) => {
    const competences = cles(`categorie_${cle}_competence_cle`, NOMBRES.competence, `categorie_${cle}_competence_liste`).map((k) => {
      if (vues.has(k)) erreurs.categorie_liste = "invalide";
      vues.add(k);
      return { id: idDe(k), cle: k, nom: bilingue(`competence_${k}_nom`, LIMITES_NOM_COMPETENCE) };
    });
    return {
      id: idDe(cle),
      cle,
      icone: verifier(`categorie_${cle}_icone`, z.enum(ICONES_CATEGORIE, "invalide"), lire(f, `categorie_${cle}_icone`)),
      titre: bilingue(`categorie_${cle}_titre`, CHAMPS_CATEGORIE.titre),
      texte: bilingue(`categorie_${cle}_texte`, CHAMPS_CATEGORIE.texte),
      competences,
    };
  });

  // 3. Outils (compétences sans catégorie)
  const outils = cles("outil_cle", NOMBRES.outil, "outil_liste").map((k) => {
    if (vues.has(k)) erreurs.outil_liste = "invalide";
    vues.add(k);
    return { id: idDe(k), cle: k, nom: bilingue(`outil_${k}_nom`, LIMITES_NOM_OUTIL) };
  });

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { titres, categories, outils }, erreurs: null };
}
