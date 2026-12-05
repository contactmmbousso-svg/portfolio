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
import { validerProjet, validerTitresProjets } from "@/lib/validations/schema-projet";

// Toutes les écritures du module « Projets ». Chaque action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5), puis vide le cache du site public pour qu'il soit à jour tout de suite.

type Resultat = { ok: boolean };

const publierLeChangement = () => {
  updateTag(ETIQUETTE_CONTENU);
  refresh();
};

/** Titres de la section Projets (page liste). */
export async function enregistrerTitresProjets(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const { donnees, erreurs } = validerTitresProjets(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };
  try {
    const client = await clientServeur();
    const { error } = await client.from("textes_sections").upsert(donnees);
    if (error) return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  } catch {
    return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  }
  publierLeChangement();
  return { statut: "succes", horodatage: maintenant };
}

/** Publie ou masque un projet. Un projet masqué n'apparaît plus nulle part sur le site (règle RLS). */
export async function changerPublication(id: number, publie: boolean): Promise<Resultat> {
  await exigerAdministratrice();
  if (!Number.isInteger(id) || typeof publie !== "boolean") return { ok: false };
  const client = await clientServeur();
  const { error } = await client.from("projets").update({ publie }).eq("id", id);
  if (error) return { ok: false };
  publierLeChangement();
  return { ok: true };
}

/** Monte (sens = -1) ou descend (sens = 1) un projet dans l'ordre d'affichage. */
export async function deplacerProjet(id: number, sens: -1 | 1): Promise<Resultat> {
  await exigerAdministratrice();
  if (!Number.isInteger(id) || (sens !== -1 && sens !== 1)) return { ok: false };
  const client = await clientServeur();
  const { data, error } = await client.from("projets").select("id").order("ordre").order("id");
  if (error) return { ok: false };

  const ids = data.map((p) => p.id as number);
  const i = ids.indexOf(id);
  if (i === -1 || i + sens < 0 || i + sens >= ids.length) return { ok: false };
  [ids[i], ids[i + sens]] = [ids[i + sens], ids[i]];
  // On renumérote tout (0, 1, 2…) : l'ordre reste propre même si des projets avaient le même numéro
  const resultats = await Promise.all(ids.map((pid, ordre) => client.from("projets").update({ ordre }).eq("id", pid)));
  if (resultats.some((r) => r.error)) return { ok: false };
  publierLeChangement();
  return { ok: true };
}

/** Supprime un projet et sa galerie (les fichiers restent dans Supabase Storage). */
export async function supprimerProjet(id: number): Promise<Resultat> {
  await exigerAdministratrice();
  if (!Number.isInteger(id)) return { ok: false };
  const client = await clientServeur();
  const { error } = await client.from("projets").delete().eq("id", id);
  if (error) return { ok: false };
  publierLeChangement();
  return { ok: true };
}

/**
 * Envoie une image de projet (couverture ou galerie) dès qu'elle est choisie, et renvoie son chemin.
 * Chaque image part seule : un projet complet dépasserait la taille maximale d'un envoi (1 Mo).
 */
export async function envoyerImageProjet(formulaire: FormData): Promise<{ chemin?: string; code?: string }> {
  await exigerAdministratrice();
  const fichier = formulaire.get("image");
  if (!(fichier instanceof File) || fichier.size === 0) return { code: "photoVide" };
  const probleme = verifierPhoto(fichier);
  if (probleme) return { code: probleme };

  try {
    const octets = new Uint8Array(await fichier.arrayBuffer());
    const format = formatReel(octets);
    if (!format) return { code: "typePhoto" };
    // Nom unique : jamais d'écrasement, et jamais d'ancienne image gardée en cache par le navigateur
    const chemin = `projets/${Date.now()}-${randomBytes(4).toString("hex")}.${EXTENSIONS[format]}`;
    const client = await clientServeur();
    const { error } = await client.storage.from("images").upload(chemin, octets, { contentType: format, upsert: false });
    if (error) return { code: "inconnue" };
    return { chemin };
  } catch {
    return { code: "inconnue" };
  }
}

/** Crée ou modifie un projet (fiche complète + galerie). */
export async function enregistrerProjet(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const idBrut = String(formulaire.get("id") ?? "");
  const id = idBrut === "" ? null : Number(idBrut);
  if (id !== null && !Number.isInteger(id)) return echec;

  const { donnees, erreurs } = validerProjet(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };
  const { projet, images } = donnees;

  let idProjet: number;
  try {
    const client = await clientServeur();

    // L'adresse (slug) doit être unique
    const memeAdresse = await client.from("projets").select("id").eq("slug", projet.slug).maybeSingle();
    if (memeAdresse.error) return echec;
    if (memeAdresse.data && memeAdresse.data.id !== id) {
      return { statut: "erreur", code: "invalide", erreurs: { slug: "slugPris" }, horodatage: maintenant };
    }

    if (id === null) {
      // Nouveau projet : placé à la fin de la liste
      const dernier = await client.from("projets").select("ordre").order("ordre", { ascending: false }).limit(1).maybeSingle();
      const ajout = await client
        .from("projets")
        .insert({ ...projet, ordre: ((dernier.data?.ordre as number | undefined) ?? -1) + 1 })
        .select("id")
        .single();
      if (ajout.error) return echec;
      idProjet = ajout.data.id as number;
    } else {
      const maj = await client.from("projets").update(projet).eq("id", id).select("id");
      if (maj.error || maj.data.length === 0) return echec;
      idProjet = id;
    }

    // Galerie : on retire les photos enlevées, on met à jour les autres, on ajoute les nouvelles
    const existantes = await client.from("images_projets").select("id").eq("projet_id", idProjet);
    if (existantes.error) return echec;
    const gardees = new Set(images.map((i) => i.id).filter((x): x is number => x !== null));
    const retirees = existantes.data.map((r) => r.id as number).filter((x) => !gardees.has(x));
    if (retirees.length > 0 && (await client.from("images_projets").delete().in("id", retirees)).error) return echec;
    const resultats = await Promise.all(
      images.map((img, ordre) => {
        const valeurs = { projet_id: idProjet, url: img.url, alt_fr: img.alt.fr, alt_en: img.alt.en, ordre };
        return img.id === null
          ? client.from("images_projets").insert(valeurs)
          : client.from("images_projets").update(valeurs).eq("id", img.id).eq("projet_id", idProjet);
      }),
    );
    if (resultats.some((r) => r.error)) return echec;
  } catch {
    return echec;
  }

  updateTag(ETIQUETTE_CONTENU);
  // Après une création, on ouvre la fiche du nouveau projet (elle affiche « Projet créé »)
  if (id === null) redirect(`/admin/projets/${idProjet}?cree=1`);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
