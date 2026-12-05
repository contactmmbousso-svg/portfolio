import { exigerAdministratrice } from "@/lib/auth-admin";

// Toutes les pages Admin protégées passent par ici. Le proxy a déjà filtré les visiteurs
// non connectés ; on revérifie ici, côté serveur, que c'est bien l'administratrice
// (REGLES_PROJET.md, règle de sécurité n°5). Le menu latéral arrivera à l'étape 11.
export const instant = false;

export default async function LayoutAdminProtege({ children }: LayoutProps<"/admin">) {
  await exigerAdministratrice();
  return <>{children}</>;
}
