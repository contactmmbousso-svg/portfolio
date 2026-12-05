import { z } from "zod";

// Règles du formulaire de contact, partagées par le navigateur (avant l'envoi) et par le serveur
// (dans la Server Action) : REGLES_PROJET.md, règle de sécurité n°6 — mêmes règles des deux côtés.
// Les messages d'erreur sont des codes, traduits ensuite en FR ou EN (textes « contact.erreurs.* » de la table textes_sections).
export const schemaContact = z.object({
  nom: z.string().trim().min(2, "nomCourt").max(80, "nomLong"),
  email: z.string().trim().max(254, "emailInvalide").pipe(z.email("emailInvalide")),
  message: z.string().trim().min(10, "messageCourt").max(2000, "messageLong"),
});

export type DonneesContact = z.infer<typeof schemaContact>;
export type ChampContact = keyof DonneesContact;
export type CodeChamp = "nomCourt" | "nomLong" | "emailInvalide" | "messageCourt" | "messageLong";
export type ErreursContact = Partial<Record<ChampContact, CodeChamp>>;

// Vérifie les valeurs saisies : renvoie soit les données nettoyées, soit la première erreur de chaque champ
export function validerContact(valeurs: Record<ChampContact, string>) {
  const resultat = schemaContact.safeParse(valeurs);
  if (resultat.success) return { donnees: resultat.data, erreurs: null };
  const parChamp = z.flattenError(resultat.error).fieldErrors;
  const erreurs: ErreursContact = {};
  for (const champ of ["nom", "email", "message"] as const) {
    const code = parChamp[champ]?.[0];
    if (code) erreurs[champ] = code as CodeChamp;
  }
  return { donnees: null, erreurs };
}

// Lit les trois champs d'un formulaire (une valeur absente devient une chaîne vide)
export function lireChamps(formulaire: FormData): Record<ChampContact, string> {
  return {
    nom: String(formulaire.get("nom") ?? ""),
    email: String(formulaire.get("email") ?? ""),
    message: String(formulaire.get("message") ?? ""),
  };
}
