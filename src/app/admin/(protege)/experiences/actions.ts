"use server";

import { randomBytes } from "node:crypto";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { EXTENSIONS, formatReel } from "@/lib/images-serveur";
import { clientServeur } from "@/lib/supabase/serveur";
import { verifierPhoto } from "@/lib/validations/schema-profil";
import { validerChapitre, validerExperiences } from "@/lib/validations/schema-parcours";

// Écritures du module « Expériences et parcours ». Chaque action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5), puis vide le cache du site public pour qu'il soit à jour tout de suite.

type Client = Awaited<ReturnType<typeof clientServeur>>;

/** Supprime les lignes d'une table qui ne sont plus dans le formulaire (parmi celles du périmètre donné). */
async function supprimerRetirees(client: Client, table: string, existantes: number[], gardees: (number | null)[]) {
  const garder = new Set(gardees.filter((id): id is number => id !== null));
  const retirees = existantes.filter((id) => !garder.has(id));
  if (retirees.length === 0) return true;
  return !(await client.from(table).delete().in("id", retirees)).error;
}

/** Titres de la section Parcours + expériences et formations. */
export async function enregistrerExperiences(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const { donnees, erreurs } = validerExperiences(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };

  try {
    const client = await clientServeur();
    if ((await client.from("textes_sections").upsert(donnees.titres)).error) return echec;

    const existantes = await client.from("experiences").select("id");
    if (existantes.error) return echec;
    const ids = existantes.data.map((r) => r.id as number);
    if (
      !(await supprimerRetirees(
        client,
        "experiences",
        ids,
        donnees.experiences.map((e) => e.id),
      ))
    )
      return echec;

    const resultats = await Promise.all(
      donnees.experiences.map(({ id, valeurs }, ordre) =>
        id === null
          ? client.from("experiences").insert({ ...valeurs, ordre })
          : client
              .from("experiences")
              .update({ ...valeurs, ordre })
              .eq("id", id),
      ),
    );
    if (resultats.some((r) => r.error)) return echec;
  } catch {
    return echec;
  }

  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}

/** Supprime un chapitre, avec ses scènes et leurs photos (suppression en cascade dans la base). */
export async function supprimerChapitre(id: number): Promise<{ ok: boolean }> {
  await exigerAdministratrice();
  if (!Number.isInteger(id)) return { ok: false };
  const client = await clientServeur();
  const { error } = await client.from("annees_parcours").delete().eq("id", id);
  if (error) return { ok: false };
  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { ok: true };
}

/** Envoie une photo du parcours dès qu'elle est choisie (une à la fois : limite de 1 Mo par envoi) et renvoie son chemin. */
export async function envoyerImageParcours(formulaire: FormData): Promise<{ chemin?: string; code?: string }> {
  await exigerAdministratrice();
  const fichier = formulaire.get("image");
  if (!(fichier instanceof File) || fichier.size === 0) return { code: "photoVide" };
  const probleme = verifierPhoto(fichier);
  if (probleme) return { code: probleme };

  try {
    const octets = new Uint8Array(await fichier.arrayBuffer());
    const format = formatReel(octets);
    if (!format) return { code: "typePhoto" };
    const chemin = `parcours/${Date.now()}-${randomBytes(4).toString("hex")}.${EXTENSIONS[format]}`;
    const client = await clientServeur();
    const { error } = await client.storage.from("images").upload(chemin, octets, { contentType: format, upsert: false });
    if (error) return { code: "inconnue" };
    return { chemin };
  } catch {
    return { code: "inconnue" };
  }
}

/** Crée ou modifie un chapitre : année, titre, scènes (dans l'ordre) et photos de chaque scène. */
export async function enregistrerChapitre(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const idBrut = String(formulaire.get("id") ?? "");
  const id = idBrut === "" ? null : Number(idBrut);
  if (id !== null && !Number.isInteger(id)) return echec;

  const { donnees, erreurs } = validerChapitre(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };
  const { chapitre, scenes } = donnees;

  let idChapitre: number;
  try {
    const client = await clientServeur();

    // Une seule fiche par année
    const memeAnnee = await client.from("annees_parcours").select("id").eq("annee", chapitre.annee).maybeSingle();
    if (memeAnnee.error) return echec;
    if (memeAnnee.data && memeAnnee.data.id !== id) {
      return { statut: "erreur", code: "invalide", erreurs: { annee: "anneePrise" }, horodatage: maintenant };
    }

    // 1. Le chapitre
    if (id === null) {
      const ajout = await client.from("annees_parcours").insert(chapitre).select("id").single();
      if (ajout.error) return echec;
      idChapitre = ajout.data.id as number;
    } else {
      const maj = await client.from("annees_parcours").update(chapitre).eq("id", id).select("id");
      if (maj.error || maj.data.length === 0) return echec;
      idChapitre = id;
    }

    // 2. Ses scènes (une scène retirée emporte ses photos)
    const scenesExistantes = await client.from("scenes_parcours").select("id").eq("annee_id", idChapitre);
    if (scenesExistantes.error) return echec;
    const idsScenesExistantes = scenesExistantes.data.map((r) => r.id as number);
    if (
      !(await supprimerRetirees(
        client,
        "scenes_parcours",
        idsScenesExistantes,
        scenes.map((s) => s.id),
      ))
    )
      return echec;

    const idsScenes = await Promise.all(
      scenes.map(async ({ id: idScene, valeurs }, ordre) => {
        // Une scène d'un autre chapitre ne peut pas être modifiée d'ici
        if (idScene !== null && !idsScenesExistantes.includes(idScene)) return null;
        const ligne = { ...valeurs, annee_id: idChapitre, ordre };
        if (idScene !== null) {
          const maj = await client.from("scenes_parcours").update(ligne).eq("id", idScene);
          return maj.error ? null : idScene;
        }
        const ajout = await client.from("scenes_parcours").insert(ligne).select("id").single();
        return ajout.error ? null : (ajout.data.id as number);
      }),
    );
    if (idsScenes.some((x) => x === null)) return echec;

    // 3. Les photos de chaque scène
    const imagesExistantes = await client
      .from("images_scenes")
      .select("id")
      .in("scene_id", idsScenes as number[]);
    if (imagesExistantes.error) return echec;
    const toutesImages = scenes.flatMap((s, i) => s.images.map((img, ordre) => ({ ...img, scene_id: idsScenes[i] as number, ordre })));
    const idsImagesExistantes = imagesExistantes.data.map((r) => r.id as number);
    if (
      !(await supprimerRetirees(
        client,
        "images_scenes",
        idsImagesExistantes,
        toutesImages.map((i) => i.id),
      ))
    )
      return echec;
    const resultats = await Promise.all(
      toutesImages.map(({ id: idImage, ...valeurs }) =>
        idImage === null
          ? client.from("images_scenes").insert(valeurs)
          : idsImagesExistantes.includes(idImage)
            ? client.from("images_scenes").update(valeurs).eq("id", idImage)
            : Promise.resolve({ error: new Error("photo d'un autre chapitre") }),
      ),
    );
    if (resultats.some((r) => r.error)) return echec;
  } catch {
    return echec;
  }

  updateTag(ETIQUETTE_CONTENU);
  // Après une création, on ouvre la fiche du nouveau chapitre (elle affiche « Chapitre créé »)
  if (id === null) redirect(`/admin/experiences/chapitres/${idChapitre}?cree=1`);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
