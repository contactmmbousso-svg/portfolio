"use server";

import { headers } from "next/headers";
import { lireChamps, validerContact, type ChampContact, type ErreursContact } from "@/lib/schema-contact";

// Réponse renvoyée au formulaire de contact (lue avec useActionState)
export type EtatContact = {
  statut: "repos" | "succes" | "erreur";
  code?: "invalide" | "tropRapide" | "tropDEnvois" | "inconnue";
  erreurs?: ErreursContact;
  valeurs?: Record<ChampContact, string>; // pour ne pas perdre la saisie en cas d'erreur
};

// Protections anti-spam (REGLES_PROJET.md, règle de sécurité n°8)
const DELAI_MINIMUM = 3000; // un humain met plus de 3 secondes à remplir le formulaire
const FENETRE = 10 * 60 * 1000; // 10 minutes
const ENVOIS_MAXIMUM = 3; // au plus 3 messages par adresse IP toutes les 10 minutes
// Mémoire des derniers envois. Provisoire : elle se vide quand le serveur redémarre ;
// à l'étape 9, la limite sera aussi vérifiée dans la base de données.
const derniersEnvois = new Map<string, number[]>();

// Server Action : s'exécute sur le serveur quand le visiteur envoie le formulaire
export async function envoyerMessage(_etat: EtatContact, formulaire: FormData): Promise<EtatContact> {
  try {
    const valeurs = lireChamps(formulaire);

    // 1. Champ piège invisible (honeypot) : seul un robot le remplit. On fait semblant que tout va bien.
    if (String(formulaire.get("site") ?? "") !== "") return { statut: "succes" };

    // 2. Délai minimal depuis l'affichage du formulaire
    const affichage = Number(formulaire.get("debut"));
    if (!affichage || Date.now() - affichage < DELAI_MINIMUM) return { statut: "erreur", code: "tropRapide", valeurs };

    // 3. Mêmes règles que dans le navigateur (zod)
    const { donnees, erreurs } = validerContact(valeurs);
    if (!donnees) return { statut: "erreur", code: "invalide", erreurs, valeurs };

    // 4. Nombre d'envois limité par adresse IP
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
    const maintenant = Date.now();
    const recents = (derniersEnvois.get(ip) ?? []).filter((t) => maintenant - t < FENETRE);
    if (recents.length >= ENVOIS_MAXIMUM) return { statut: "erreur", code: "tropDEnvois", valeurs };
    derniersEnvois.set(ip, [...recents, maintenant]);

    // 5. Étape 9 : enregistrer `donnees` dans la table `messages` de Supabase
    //    (RLS : le public peut insérer un message, jamais le lire ; lecture réservée à l'Admin).
    void donnees;
    return { statut: "succes" };
  } catch {
    // Message générique pour le visiteur, aucun détail technique (règle de sécurité n°9)
    return { statut: "erreur", code: "inconnue" };
  }
}
