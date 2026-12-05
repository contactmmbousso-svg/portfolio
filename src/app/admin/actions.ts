"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { lireAdministratrice } from "@/lib/auth-admin";
import { clientServeur } from "@/lib/supabase/serveur";
import { lireChampsConnexion, validerConnexion, type ErreursConnexion } from "@/lib/validations/schema-connexion";

// Réponse renvoyée au formulaire de connexion (lue avec useActionState)
export type EtatConnexion = {
  statut: "repos" | "erreur";
  code?: "invalide" | "identifiants" | "tropDEssais" | "inconnue";
  erreurs?: ErreursConnexion;
  email?: string; // pour ne pas retaper l'adresse (le mot de passe, lui, n'est jamais renvoyé)
};

// Limite anti « devinette » du mot de passe : 5 essais ratés par adresse IP toutes les 15 minutes
// (Supabase Auth applique aussi ses propres limites). Mémoire vidée au redémarrage du serveur.
const FENETRE = 15 * 60 * 1000;
const ESSAIS_MAXIMUM = 5;
const essaisRates = new Map<string, number[]>();

export async function seConnecter(_etat: EtatConnexion, formulaire: FormData): Promise<EtatConnexion> {
  const valeurs = lireChampsConnexion(formulaire);
  const email = valeurs.email.trim();

  // 1. Mêmes règles que dans le navigateur (zod)
  const { donnees, erreurs } = validerConnexion(valeurs);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, email };

  // 2. Trop d'essais ratés depuis cette adresse IP ?
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  const maintenant = Date.now();
  const recents = (essaisRates.get(ip) ?? []).filter((t) => maintenant - t < FENETRE);
  if (recents.length >= ESSAIS_MAXIMUM) return { statut: "erreur", code: "tropDEssais", email };

  try {
    // 3. Connexion avec Supabase Auth (la session est enregistrée dans les cookies)
    const client = await clientServeur();
    const { error } = await client.auth.signInWithPassword({ email: donnees.email, password: donnees.motDePasse });
    if (error) {
      essaisRates.set(ip, [...recents, maintenant]);
      // Même message que le compte existe ou non : on ne donne aucun indice (règle de sécurité n°9)
      return { statut: "erreur", code: error.status === 429 ? "tropDEssais" : "identifiants", email };
    }

    // 4. Connectée, mais est-ce bien l'administratrice ? Sinon, on referme aussitôt la session.
    if (!(await lireAdministratrice())) {
      await client.auth.signOut();
      essaisRates.set(ip, [...recents, maintenant]);
      return { statut: "erreur", code: "identifiants", email };
    }
  } catch {
    return { statut: "erreur", code: "inconnue", email };
  }

  essaisRates.delete(ip);
  redirect("/admin");
}

export async function seDeconnecter() {
  try {
    const client = await clientServeur();
    await client.auth.signOut();
  } finally {
    redirect("/admin/login");
  }
}
