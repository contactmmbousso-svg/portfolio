import { redirect } from "next/navigation";
import { clientServeur } from "@/lib/supabase/serveur";

export type Administratrice = { id: string; email: string };

/**
 * Renvoie l'administratrice connectée, ou null.
 * Deux vérifications : le jeton de connexion est valide (getClaims vérifie sa signature),
 * ET ce compte est bien celui de la table `administratrice` (fonction est_admin() de la base).
 * Être « simplement connecté » ne suffit pas (REGLES_PROJET.md, règle de sécurité n°4).
 */
export async function lireAdministratrice(): Promise<Administratrice | null> {
  const client = await clientServeur();
  const { data } = await client.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const { data: estAdmin, error } = await client.rpc("est_admin");
  if (error || estAdmin !== true) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
}

/** À appeler au début de chaque page et Server Action de l'Admin : sinon, retour à la connexion. */
export async function exigerAdministratrice(): Promise<Administratrice> {
  const admin = await lireAdministratrice();
  if (!admin) redirect("/admin/login");
  return admin;
}
