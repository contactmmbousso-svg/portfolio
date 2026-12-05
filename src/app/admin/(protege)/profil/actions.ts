"use server";

import { updateTag } from "next/cache";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { clientServeur } from "@/lib/supabase/serveur";
import { validerProfil, verifierPhoto, type Erreurs } from "@/lib/validations/schema-profil";

// Réponse renvoyée aux formulaires du module (lue avec useActionState)
export type EtatProfil = {
  statut: "repos" | "succes" | "erreur";
  code?: "invalide" | "inconnue" | "typePhoto" | "poidsPhoto" | "photoVide";
  erreurs?: Erreurs;
  /** Change à chaque réponse : permet au formulaire d'afficher un nouveau message même si le statut est identique. */
  horodatage?: number;
};

// Enregistre les textes du profil, les cartes du Hero et les deux boutons du Hero.
export async function enregistrerProfil(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice(); // revérification à chaque action (REGLES_PROJET.md, règle n°5)
  const maintenant = Date.now();

  const { donnees, erreurs } = validerProfil(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };

  try {
    const client = await clientServeur();
    const resultats = await Promise.all([
      client.from("profil").update(donnees.profil).eq("id", 1),
      ...donnees.cartes.map(({ id, ...carte }) => client.from("cartes_hero").update(carte).eq("id", id)),
      client.from("textes_sections").upsert([
        { cle: "hero.bouton_projets", texte_fr: donnees.boutons.bouton_projets_fr, texte_en: donnees.boutons.bouton_projets_en },
        { cle: "hero.bouton_contact", texte_fr: donnees.boutons.bouton_contact_fr, texte_en: donnees.boutons.bouton_contact_en },
      ]),
    ]);
    if (resultats.some((r) => r.error)) return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  } catch {
    return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  }

  // Le site public se met à jour tout de suite (cache « contenu » vidé)
  updateTag(ETIQUETTE_CONTENU);
  return { statut: "succes", horodatage: maintenant };
}

// Reconnaît le vrai format d'un fichier à ses premiers octets (on ne croit pas seulement son nom ou son type annoncé)
function formatReel(octets: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  const debut = (n: number) => Array.from(octets.slice(0, n));
  if (debut(3).join() === [0xff, 0xd8, 0xff].join()) return "image/jpeg";
  if (debut(8).join() === [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].join()) return "image/png";
  const texte = new TextDecoder().decode(octets.slice(0, 12));
  if (texte.startsWith("RIFF") && texte.slice(8, 12) === "WEBP") return "image/webp";
  return null;
}

const EXTENSIONS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

// Remplace la photo du Hero : envoi dans le bucket « images », puis mise à jour de profil.photo_url.
// L'ancienne photo reste dans le bucket (aucune suppression sans confirmation, REGLES_PROJET.md section 6).
export async function changerPhoto(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();

  const fichier = formulaire.get("photo");
  if (!(fichier instanceof File) || fichier.size === 0) return { statut: "erreur", code: "photoVide", horodatage: maintenant };
  const probleme = verifierPhoto(fichier);
  if (probleme) return { statut: "erreur", code: probleme, horodatage: maintenant };

  try {
    const octets = new Uint8Array(await fichier.arrayBuffer());
    const format = formatReel(octets);
    if (!format) return { statut: "erreur", code: "typePhoto", horodatage: maintenant };

    // Nouveau nom à chaque envoi : le navigateur et le CDN n'affichent jamais l'ancienne image en cache
    const chemin = `profil/portrait-${maintenant}.${EXTENSIONS[format]}`;
    const client = await clientServeur();
    const envoi = await client.storage.from("images").upload(chemin, octets, { contentType: format, upsert: false });
    if (envoi.error) return { statut: "erreur", code: "inconnue", horodatage: maintenant };

    const maj = await client.from("profil").update({ photo_url: chemin }).eq("id", 1);
    if (maj.error) return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  } catch {
    return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  }

  updateTag(ETIQUETTE_CONTENU);
  return { statut: "succes", horodatage: maintenant };
}
