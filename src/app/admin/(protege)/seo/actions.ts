"use server";

import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { EXTENSIONS, formatReel } from "@/lib/images-serveur";
import { clientServeur } from "@/lib/supabase/serveur";
import { verifierPhoto } from "@/lib/validations/schema-profil";
import { validerSeo } from "@/lib/validations/schema-seo";

// Écritures du module « SEO ». Chaque action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5), puis vide le cache du site public pour qu'il soit à jour tout de suite.

/** Envoie l'image de partage dès qu'elle est choisie et renvoie son chemin (écrit en base au clic sur « Enregistrer »). */
export async function envoyerImagePartage(formulaire: FormData): Promise<{ chemin?: string; code?: string }> {
  await exigerAdministratrice();
  const fichier = formulaire.get("image");
  if (!(fichier instanceof File) || fichier.size === 0) return { code: "photoVide" };
  const probleme = verifierPhoto(fichier);
  if (probleme) return { code: probleme };

  try {
    const octets = new Uint8Array(await fichier.arrayBuffer());
    const format = formatReel(octets);
    if (!format) return { code: "typePhoto" };
    const chemin = `partage/${Date.now()}-${randomBytes(4).toString("hex")}.${EXTENSIONS[format]}`;
    const client = await clientServeur();
    const { error } = await client.storage.from("images").upload(chemin, octets, { contentType: format, upsert: false });
    if (error) return { code: "inconnue" };
    return { chemin };
  } catch {
    return { code: "inconnue" };
  }
}

/** Titre et description du site (FR/EN) et image de partage. */
export async function enregistrerSeo(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const { donnees, erreurs } = validerSeo(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };

  try {
    const client = await clientServeur();
    const { error } = await client.from("seo").update(donnees).eq("id", 1);
    if (error) return echec;
  } catch {
    return echec;
  }

  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
