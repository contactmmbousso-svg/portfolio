"use server";

import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { EXTENSIONS, formatReel } from "@/lib/images-serveur";
import { clientServeur } from "@/lib/supabase/serveur";
import { verifierPhoto } from "@/lib/validations/schema-profil";
import { validerCreations, verifierVideo } from "@/lib/validations/schema-creations";

// Écritures du module « Créations et publicités ». Chaque action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5), puis vide le cache du site public pour qu'il soit à jour tout de suite.

type Client = Awaited<ReturnType<typeof clientServeur>>;
const nomUnique = () => `${Date.now()}-${randomBytes(4).toString("hex")}`;

/** Envoie une image (création ou aperçu de vidéo) dès qu'elle est choisie, et renvoie son chemin. */
export async function envoyerImageCreation(formulaire: FormData): Promise<{ chemin?: string; code?: string }> {
  await exigerAdministratrice();
  const fichier = formulaire.get("image");
  if (!(fichier instanceof File) || fichier.size === 0) return { code: "photoVide" };
  const probleme = verifierPhoto(fichier);
  if (probleme) return { code: probleme };
  try {
    const octets = new Uint8Array(await fichier.arrayBuffer());
    const format = formatReel(octets);
    if (!format) return { code: "typePhoto" };
    const chemin = `creations/${nomUnique()}.${EXTENSIONS[format]}`;
    const client = await clientServeur();
    const { error } = await client.storage.from("images").upload(chemin, octets, { contentType: format, upsert: false });
    if (error) return { code: "inconnue" };
    return { chemin };
  } catch {
    return { code: "inconnue" };
  }
}

/**
 * Prépare l'envoi d'une vidéo. Une vidéo (jusqu'à 50 Mo) est trop lourde pour passer par le serveur du site :
 * le serveur vérifie le fichier annoncé et délivre une autorisation d'envoi à usage unique (« URL signée »),
 * puis le navigateur envoie la vidéo directement dans le bucket « videos » de Supabase Storage.
 */
export async function preparerEnvoiVideo(infos: {
  type: string;
  taille: number;
}): Promise<{ chemin?: string; jeton?: string; code?: string }> {
  await exigerAdministratrice();
  const probleme = verifierVideo({ type: infos.type, size: infos.taille });
  if (probleme) return { code: probleme };
  try {
    const chemin = `publicites/${nomUnique()}.${infos.type === "video/webm" ? "webm" : "mp4"}`;
    const client = await clientServeur();
    const { data, error } = await client.storage.from("videos").createSignedUploadUrl(chemin);
    if (error || !data) return { code: "inconnue" };
    return { chemin: data.path, jeton: data.token };
  } catch {
    return { code: "inconnue" };
  }
}

/** Supprime d'une table les lignes qui ne sont plus dans le formulaire. */
async function supprimerRetirees(client: Client, table: string, gardees: (number | null)[]) {
  const existantes = await client.from(table).select("id");
  if (existantes.error) return false;
  const garder = new Set(gardees.filter((id): id is number => id !== null));
  const retirees = existantes.data.map((r) => r.id as number).filter((id) => !garder.has(id));
  if (retirees.length === 0) return true;
  return !(await client.from(table).delete().in("id", retirees)).error;
}

/** Enregistre les deux listes : créations et publicités (ordre du formulaire = ordre sur le site). */
export async function enregistrerCreations(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const { donnees, erreurs } = validerCreations(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };

  try {
    const client = await clientServeur();

    if (
      !(await supprimerRetirees(
        client,
        "creations",
        donnees.creations.map((c) => c.id),
      ))
    )
      return echec;
    const creations = await Promise.all(
      donnees.creations.map((c, ordre) => {
        const valeurs = {
          categorie: c.categorie,
          titre_fr: c.titre.fr,
          titre_en: c.titre.en,
          client_fr: c.client.fr,
          client_en: c.client.en,
          image_url: c.image,
          ordre,
        };
        return c.id === null ? client.from("creations").insert(valeurs) : client.from("creations").update(valeurs).eq("id", c.id);
      }),
    );
    if (creations.some((r) => r.error)) return echec;

    if (
      !(await supprimerRetirees(
        client,
        "publicites",
        donnees.publicites.map((p) => p.id),
      ))
    )
      return echec;
    const publicites = await Promise.all(
      donnees.publicites.map((p, ordre) => {
        const valeurs = {
          titre_fr: p.titre.fr,
          titre_en: p.titre.en,
          description_fr: p.description.fr,
          description_en: p.description.en,
          video_url: p.video,
          apercu_url: p.apercu,
          format: p.format,
          ordre,
        };
        return p.id === null ? client.from("publicites").insert(valeurs) : client.from("publicites").update(valeurs).eq("id", p.id);
      }),
    );
    if (publicites.some((r) => r.error)) return echec;
  } catch {
    return echec;
  }

  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
