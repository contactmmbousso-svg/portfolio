import { z } from "zod";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « À propos », partagées par le formulaire (navigateur) et la Server Action (serveur).
// Chaque champ texte : [longueur minimale, longueur maximale].

/** Titres de la section (table `textes_sections`, clés « apropos.<nom> »). */
export const CHAMPS_TITRES = {
  sur_titre: [1, 40],
  titre_debut: [2, 60],
  titre_mot_cle: [1, 30],
  atouts_titre: [2, 60],
  langues_titre: [2, 40],
  interets_titre: [2, 60],
} as const;

/** Texte de présentation (table `profil`) : paragraphes séparés par une ligne vide. */
export const LIMITES_PRESENTATION = [20, 2000] as const;

/** Les quatre listes de la section. Chaque élément est une ligne de formulaire qu'on peut ajouter, retirer ou déplacer. */
export const LISTES = {
  chiffre: {
    table: "chiffres_cles",
    min: 1,
    max: 6,
    champs: { suffixe: [0, 6], libelle: [2, 60] },
  },
  atout: {
    table: "atouts",
    min: 1,
    max: 6,
    champs: { titre: [2, 40], texte: [5, 160] },
  },
  langue: {
    table: null, // stockées dans profil.langues_fr / langues_en
    min: 1,
    max: 8,
    champs: { nom: [2, 40] },
  },
  interet: {
    table: "centres_interet",
    min: 0,
    max: 6,
    champs: { texte: [2, 30] },
  },
} as const;

export type NomListe = keyof typeof LISTES;

export const VALEUR_MAX_CHIFFRE = 9999;
export const ICONES_INTERET = ["lecture", "voyage", "sport"] as const;

// Champ vide → « obligatoire » ; rempli mais trop court → « tropCourt » (le premier problème trouvé est affiché)
const texte = ([min, max]: readonly [number, number]) =>
  min === 0
    ? z.string().trim().max(max, `tropLong:${max}`)
    : z
        .string()
        .trim()
        .min(1, "obligatoire")
        .min(min, `tropCourt:${min}`)
        .max(max, `tropLong:${max}`);

const lire = (f: FormData, nom: string) => String(f.get(nom) ?? "");

/** Clé d'une ligne de liste : identifiant en base (« 12 ») ou repère d'une nouvelle ligne (« n3 »). */
const CLE_LIGNE = /^n?\d{1,12}$/;

/**
 * Lit et vérifie tout le formulaire. Les champs d'une liste sont nommés <liste>_<cle>_<champ>_<fr|en>
 * (ex. atout_12_titre_fr), et l'ordre des lignes est celui des champs cachés « <liste>_cle ».
 */
export function validerAPropos(f: FormData) {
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

  // 1. Titres de la section
  const titres = Object.fromEntries(
    Object.entries(CHAMPS_TITRES).map(([nom, limites]) => [nom, bilingue(nom, limites)])
  ) as Record<keyof typeof CHAMPS_TITRES, { fr: string; en: string }>;

  // 2. Présentation
  const presentation = bilingue("a_propos", LIMITES_PRESENTATION);

  // 3. Listes : lignes dans l'ordre affiché
  const lignes = (liste: NomListe) => {
    const cles = f.getAll(`${liste}_cle`).map(String);
    const { min, max } = LISTES[liste];
    if (cles.length < min || cles.length > max || cles.some((c) => !CLE_LIGNE.test(c)) || new Set(cles).size !== cles.length) {
      erreurs[`${liste}_liste`] = "invalide";
      return [];
    }
    return cles.map((cle) => {
      const champs = Object.fromEntries(
        Object.entries(LISTES[liste].champs).map(([nom, limites]) => [nom, bilingue(`${liste}_${cle}_${nom}`, limites)])
      );
      // Ligne déjà en base : son identifiant ; nouvelle ligne : null (elle sera créée)
      return { id: cle.startsWith("n") ? null : Number(cle), cle, champs };
    });
  };

  const chiffres = lignes("chiffre").map((l) => ({
    ...l,
    valeur: verifier(
      `chiffre_${l.cle}_valeur`,
      z.coerce.number("obligatoire").int("invalide").min(0, "invalide").max(VALEUR_MAX_CHIFFRE, "invalide"),
      lire(f, `chiffre_${l.cle}_valeur`).trim() === "" ? undefined : lire(f, `chiffre_${l.cle}_valeur`)
    ),
  }));
  const atouts = lignes("atout");
  const langues = lignes("langue");
  const interets = lignes("interet").map((l) => ({
    ...l,
    icone: verifier(`interet_${l.cle}_icone`, z.enum(ICONES_INTERET, "invalide"), lire(f, `interet_${l.cle}_icone`)),
  }));

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { titres, presentation, chiffres, atouts, langues, interets }, erreurs: null };
}

export type DonneesAPropos = NonNullable<ReturnType<typeof validerAPropos>["donnees"]>;
