"use server";

import { refresh } from "next/cache";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { clientServeur } from "@/lib/supabase/serveur";

// Écritures du module « Messages ». Chaque action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5), puis rafraîchit la page (liste et pastille du menu).
// Les messages ne s'affichent pas sur le site public : pas de cache public à vider.

const idValide = (id: string) => /^\d{1,18}$/.test(id);

/** Marque un message comme lu ou non lu. */
export async function marquerMessage(id: string, lu: boolean): Promise<{ ok: boolean }> {
  await exigerAdministratrice();
  if (!idValide(id) || typeof lu !== "boolean") return { ok: false };
  const client = await clientServeur();
  const { error } = await client.from("messages").update({ lu }).eq("id", id);
  if (error) return { ok: false };
  refresh();
  return { ok: true };
}

/** Marque tous les messages non lus comme lus. */
export async function toutMarquerLu(): Promise<{ ok: boolean }> {
  await exigerAdministratrice();
  const client = await clientServeur();
  const { error } = await client.from("messages").update({ lu: true }).eq("lu", false);
  if (error) return { ok: false };
  refresh();
  return { ok: true };
}

/** Supprime définitivement un message (après confirmation dans l'interface). */
export async function supprimerMessage(id: string): Promise<{ ok: boolean }> {
  await exigerAdministratrice();
  if (!idValide(id)) return { ok: false };
  const client = await clientServeur();
  const { error } = await client.from("messages").delete().eq("id", id);
  if (error) return { ok: false };
  refresh();
  return { ok: true };
}
