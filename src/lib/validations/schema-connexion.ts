import { z } from "zod";

// Règles du formulaire de connexion Admin, partagées par le navigateur et le serveur.
export const schemaConnexion = z.object({
  email: z.string().trim().max(254).pipe(z.email("emailInvalide")),
  motDePasse: z.string().min(1, "motDePasseVide").max(200, "motDePasseVide"),
});

export type ChampConnexion = keyof z.infer<typeof schemaConnexion>;
export type CodeErreurChamp = "emailInvalide" | "motDePasseVide";
export type ErreursConnexion = Partial<Record<ChampConnexion, CodeErreurChamp>>;

export function lireChampsConnexion(formulaire: FormData) {
  return { email: String(formulaire.get("email") ?? ""), motDePasse: String(formulaire.get("motDePasse") ?? "") };
}

export function validerConnexion(valeurs: ReturnType<typeof lireChampsConnexion>) {
  const resultat = schemaConnexion.safeParse(valeurs);
  if (resultat.success) return { donnees: resultat.data, erreurs: null };
  const erreurs: ErreursConnexion = {};
  for (const probleme of resultat.error.issues) {
    const champ = probleme.path[0] as ChampConnexion;
    erreurs[champ] ??= champ === "email" ? "emailInvalide" : "motDePasseVide";
  }
  return { donnees: null, erreurs };
}
