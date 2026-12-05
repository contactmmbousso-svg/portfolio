"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { clientPublic } from "@/lib/supabase/public";
import { clientServeur } from "@/lib/supabase/serveur";
import { lireChampsMotDePasse, validerMotDePasse, type ErreursMotDePasse } from "@/lib/validations/schema-securite";

// Écritures du module « Sécurité ». Chaque action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5). Les mots de passe ne sont jamais renvoyés au navigateur ni enregistrés ailleurs.

export type EtatMotDePasse = {
  statut: "repos" | "succes" | "erreur";
  code?: "invalide" | "actuelIncorrect" | "tropDEssais" | "faible" | "reconnexion" | "inconnue";
  erreurs?: ErreursMotDePasse;
  horodatage?: number;
};

// Limite anti « devinette » de l'ancien mot de passe : 5 essais ratés toutes les 15 minutes (comme la connexion)
const FENETRE = 15 * 60 * 1000;
const ESSAIS_MAXIMUM = 5;
const essaisRates = new Map<string, number[]>();

/** Change le mot de passe : l'ancien est redemandé, puis (au choix) les autres appareils sont déconnectés. */
export async function changerMotDePasse(_etat: EtatMotDePasse, formulaire: FormData): Promise<EtatMotDePasse> {
  const admin = await exigerAdministratrice();
  const horodatage = Date.now();

  // 1. Mêmes règles que dans le navigateur (zod)
  const { donnees, erreurs } = validerMotDePasse(lireChampsMotDePasse(formulaire));
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage };

  // 2. Trop d'essais ratés ?
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  const recents = (essaisRates.get(ip) ?? []).filter((t) => horodatage - t < FENETRE);
  if (recents.length >= ESSAIS_MAXIMUM) return { statut: "erreur", code: "tropDEssais", horodatage };

  try {
    // 3. L'ancien mot de passe est-il le bon ? On le vérifie avec un client à part (sans cookies),
    //    puis on referme aussitôt cette session de vérification.
    const verification = clientPublic();
    const { error: erreurVerification } = await verification.auth.signInWithPassword({ email: admin.email, password: donnees.actuel });
    if (erreurVerification) {
      essaisRates.set(ip, [...recents, horodatage]);
      const code = erreurVerification.status === 429 ? "tropDEssais" : "actuelIncorrect";
      return { statut: "erreur", code, erreurs: code === "actuelIncorrect" ? { actuel: "actuelIncorrect" } : undefined, horodatage };
    }
    await verification.auth.signOut({ scope: "local" });
    essaisRates.delete(ip);

    // 4. Nouveau mot de passe, enregistré par Supabase Auth (jamais stocké en clair)
    const client = await clientServeur();
    const { error } = await client.auth.updateUser({ password: donnees.nouveau });
    if (error) {
      if (error.code === "weak_password" || error.code === "same_password") return { statut: "erreur", code: "faible", horodatage };
      if (error.code === "reauthentication_needed") return { statut: "erreur", code: "reconnexion", horodatage };
      return { statut: "erreur", code: "inconnue", horodatage };
    }

    // 5. Au choix : fermer la session sur tous les autres appareils (celui-ci reste connecté)
    if (donnees.deconnecterAutres) await client.auth.signOut({ scope: "others" });
  } catch {
    return { statut: "erreur", code: "inconnue", horodatage };
  }
  return { statut: "succes", horodatage };
}

/** Ferme la session sur tous les appareils, celui-ci compris, puis renvoie vers la page de connexion. */
export async function deconnecterPartout(): Promise<{ ok: boolean }> {
  await exigerAdministratrice();
  try {
    const client = await clientServeur();
    const { error } = await client.auth.signOut({ scope: "global" });
    if (error) return { ok: false };
  } catch {
    return { ok: false };
  }
  redirect("/admin/login");
}
