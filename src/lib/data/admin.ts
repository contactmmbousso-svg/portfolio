import { exigerAdministratrice } from "@/lib/auth-admin";
import { clientServeur } from "@/lib/supabase/serveur";

// Lectures réservées à l'Admin. Elles passent par la session de l'administratrice :
// les règles RLS lui donnent accès à tout (messages, projets masqués…).
// Pas de cache ici : l'Admin doit toujours voir l'état réel de la base.

/** Nombre de messages non lus (pastille du menu). */
export async function compterMessagesNonLus(): Promise<number> {
  await exigerAdministratrice();
  const client = await clientServeur();
  const { count } = await client.from("messages").select("id", { count: "exact", head: true }).eq("lu", false);
  return count ?? 0;
}

export type ApercuMessage = { id: string; nom: string; email: string; message: string; lu: boolean; creeLe: string };

/** Chiffres et derniers messages du tableau de bord. */
export async function lireTableauDeBord() {
  await exigerAdministratrice();
  const client = await clientServeur();
  // Compte les lignes d'une table sans les télécharger
  const compter = (table: string) => client.from(table).select("id", { count: "exact", head: true });

  const [nonLus, projets, projetsPublies, competences, experiences, derniers, profil] = await Promise.all([
    compter("messages").eq("lu", false),
    compter("projets"),
    compter("projets").eq("publie", true),
    compter("competences"),
    compter("experiences"),
    client.from("messages").select("id, nom, email, message, lu, cree_le").order("cree_le", { ascending: false }).limit(3),
    client.from("profil").select("prenom").eq("id", 1).maybeSingle(),
  ]);

  return {
    prenom: (profil.data?.prenom as string | undefined) ?? "",
    chiffres: {
      messagesNonLus: nonLus.count ?? 0,
      projets: projets.count ?? 0,
      projetsPublies: projetsPublies.count ?? 0,
      competences: competences.count ?? 0,
      experiences: experiences.count ?? 0,
    },
    derniersMessages: (derniers.data ?? []).map(
      (m): ApercuMessage => ({ id: String(m.id), nom: m.nom, email: m.email, message: m.message, lu: m.lu, creeLe: m.cree_le })
    ),
  };
}
