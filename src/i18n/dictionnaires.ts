import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { lireTextesInterface } from "@/lib/data/contenu";
import { estLangue, type Langue } from "./config";

// Textes fixes de l'interface (libellés d'accessibilité, boutons système).
// Ils peuvent être modifiés depuis l'Admin (module « Textes des sections ») : voir obtenirDictionnaire().
const dictionnaires = {
  fr: () => import("./dictionnaires/fr.json").then((m) => m.default),
  en: () => import("./dictionnaires/en.json").then((m) => m.default),
};

export type Dictionnaire = Awaited<ReturnType<(typeof dictionnaires)["fr"]>>;

/** Langue de la page en cours, lue dans l'adresse (/fr/... ou /en/...). */
export async function langueCourante(): Promise<Langue> {
  const valeur = await lang();
  // (valeur absente dans l'espace Admin, qui n'a pas de langue dans son adresse)
  if (!valeur || !estLangue(valeur)) notFound();
  return valeur;
}

/**
 * Textes de l'interface dans la langue de la page : ceux du code (fr.json / en.json),
 * remplacés par les versions modifiées dans l'Admin (module « Textes des sections »).
 */
export async function obtenirDictionnaire(): Promise<Dictionnaire> {
  const langue = await langueCourante();
  const [base, modifies] = await Promise.all([dictionnaires[langue](), lireTextesInterface(langue)]);
  const resultat = structuredClone(base);
  for (const groupe of Object.keys(resultat) as (keyof Dictionnaire)[]) {
    const textes = resultat[groupe] as Record<string, string>;
    for (const [nom, valeur] of Object.entries(modifies[groupe] ?? {})) {
      if (nom in textes) textes[nom] = valeur; // seulement les textes qui existent dans le code
    }
  }
  return resultat;
}
