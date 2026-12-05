"use server";

import { refresh, updateTag } from "next/cache";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { clientServeur } from "@/lib/supabase/serveur";
import { validerCoordonnees } from "@/lib/validations/schema-coordonnees";

// Écriture du module « Contact et réseaux ». L'action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5), puis vide le cache du site public pour qu'il soit à jour tout de suite.

/** E-mail et WhatsApp, réseaux sociaux (dans l'ordre) et textes de la section Contact. */
export async function enregistrerCoordonnees(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const { donnees, erreurs } = validerCoordonnees(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };

  try {
    const client = await clientServeur();
    const [profil, titres] = await Promise.all([
      client.from("profil").update(donnees.profil).eq("id", 1),
      client.from("textes_sections").upsert(donnees.titres),
    ]);
    if (profil.error || titres.error) return echec;

    // Réseaux : on retire ceux qui ne sont plus dans le formulaire, puis on met à jour / ajoute les autres
    const existants = await client.from("liens_sociaux").select("id");
    if (existants.error) return echec;
    const gardes = new Set(donnees.reseaux.map((r) => r.id).filter((id): id is number => id !== null));
    const retires = existants.data.map((r) => r.id as number).filter((id) => !gardes.has(id));
    if (retires.length > 0 && (await client.from("liens_sociaux").delete().in("id", retires)).error) return echec;

    const resultats = await Promise.all(
      donnees.reseaux.map(({ id, reseau, url }, ordre) =>
        id === null
          ? client.from("liens_sociaux").insert({ reseau, url, ordre })
          : client.from("liens_sociaux").update({ reseau, url, ordre }).eq("id", id),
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
