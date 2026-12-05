"use server";

import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { clientServeur } from "@/lib/supabase/serveur";
import { estUnPdf, MOTIF_CHEMIN_CV, TAILLE_MAX_CV, validerCv } from "@/lib/validations/schema-cv";

// Écritures du module « CV ». Chaque action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5).

/**
 * Prépare l'envoi d'un CV : réserve un nom de fichier et renvoie une autorisation d'envoi à usage unique.
 * Le navigateur envoie ensuite le PDF directement dans Storage (un CV peut peser jusqu'à 5 Mo,
 * alors qu'une Server Action est limitée à 1 Mo).
 */
export async function preparerEnvoiCv(): Promise<{ chemin?: string; jeton?: string }> {
  await exigerAdministratrice();
  try {
    const chemin = `cv/${Date.now()}-${randomBytes(4).toString("hex")}.pdf`;
    const client = await clientServeur();
    const { data, error } = await client.storage.from("documents").createSignedUploadUrl(chemin);
    if (error) return {};
    return { chemin, jeton: data.token };
  } catch {
    return {};
  }
}

/** Enregistre le CV choisi (ou son retrait) et les textes des liens de téléchargement. */
export async function enregistrerCv(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const { donnees, erreurs } = validerCv(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };

  let ancien: string | null = null;
  try {
    const client = await clientServeur();
    const actuel = await client.from("profil").select("cv_url").eq("id", 1).single();
    if (actuel.error) return echec;
    ancien = (actuel.data.cv_url as string | null) ?? null;

    // Nouveau fichier : on vérifie sur le serveur que c'est bien un PDF de 5 Mo maximum
    if (donnees.chemin !== "" && donnees.chemin !== ancien) {
      const fichier = await client.storage.from("documents").download(donnees.chemin);
      if (fichier.error) return { statut: "erreur", code: "invalide", erreurs: { cv_url: "pdfVide" }, horodatage: maintenant };
      const octets = new Uint8Array(await fichier.data.arrayBuffer());
      if (!estUnPdf(octets) || octets.length > TAILLE_MAX_CV) {
        await client.storage.from("documents").remove([donnees.chemin]);
        return { statut: "erreur", code: "invalide", erreurs: { cv_url: "typePdf" }, horodatage: maintenant };
      }
    }

    const [profil, textes] = await Promise.all([
      client
        .from("profil")
        .update({ cv_url: donnees.chemin === "" ? null : donnees.chemin })
        .eq("id", 1),
      client.from("textes_sections").upsert(donnees.textes),
    ]);
    if (profil.error || textes.error) return echec;

    // L'ancien CV (remplacé ou retiré) est effacé de Storage : il contient des données personnelles
    if (ancien && ancien !== donnees.chemin && MOTIF_CHEMIN_CV.test(ancien)) {
      await client.storage.from("documents").remove([ancien]);
    }
  } catch {
    return echec;
  }

  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
