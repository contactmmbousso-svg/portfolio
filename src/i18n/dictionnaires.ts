import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { estLangue, type Langue } from "./config";

// Textes fixes de l'interface (libellés d'accessibilité, boutons système).
// Les textes de contenu, eux, viendront de la base de données (étape 9).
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

export async function obtenirDictionnaire(): Promise<Dictionnaire> {
  return dictionnaires[await langueCourante()]();
}
