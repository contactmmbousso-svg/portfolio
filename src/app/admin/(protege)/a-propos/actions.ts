"use server";

import { refresh, updateTag } from "next/cache";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { clientServeur } from "@/lib/supabase/serveur";
import { validerAPropos } from "@/lib/validations/schema-apropos";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";

type Client = Awaited<ReturnType<typeof clientServeur>>;
type Ligne = { id: number | null; valeurs: Record<string, string | number> };

/**
 * Met une table au niveau de la liste envoyée : supprime les lignes retirées dans le formulaire,
 * modifie les lignes gardées, crée les nouvelles. La position dans la liste devient la colonne `ordre`.
 */
async function synchroniser(client: Client, table: string, lignes: Ligne[]) {
  const existantes = await client.from(table).select("id");
  if (existantes.error) return false;
  const gardees = new Set(lignes.map((l) => l.id).filter((id): id is number => id !== null));
  const retirees = existantes.data.map((r) => r.id as number).filter((id) => !gardees.has(id));

  if (retirees.length > 0) {
    const suppression = await client.from(table).delete().in("id", retirees);
    if (suppression.error) return false;
  }
  const resultats = await Promise.all(
    lignes.map(({ id, valeurs }, ordre) =>
      id === null ? client.from(table).insert({ ...valeurs, ordre }) : client.from(table).update({ ...valeurs, ordre }).eq("id", id)
    )
  );
  return resultats.every((r) => !r.error);
}

// Transforme { titre: { fr, en } } en { titre_fr, titre_en } (noms des colonnes)
const colonnes = (champs: Record<string, { fr: string; en: string }>) =>
  Object.fromEntries(Object.entries(champs).flatMap(([nom, v]) => [[`${nom}_fr`, v.fr], [`${nom}_en`, v.en]]));

// Enregistre toute la section « À propos ».
export async function enregistrerAPropos(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice(); // revérification à chaque action (REGLES_PROJET.md, règle n°5)
  const maintenant = Date.now();

  const { donnees, erreurs } = validerAPropos(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };
  const { titres, presentation, chiffres, atouts, langues, interets } = donnees;

  try {
    const client = await clientServeur();
    const [profil, textes, ...listes] = await Promise.all([
      client
        .from("profil")
        .update({
          a_propos_fr: presentation.fr,
          a_propos_en: presentation.en,
          langues_fr: langues.map((l) => l.champs.nom.fr),
          langues_en: langues.map((l) => l.champs.nom.en),
        })
        .eq("id", 1),
      client
        .from("textes_sections")
        .upsert(Object.entries(titres).map(([nom, t]) => ({ cle: `apropos.${nom}`, texte_fr: t.fr, texte_en: t.en }))),
      synchroniser(
        client,
        "chiffres_cles",
        chiffres.map((c) => ({ id: c.id, valeurs: { valeur: c.valeur ?? 0, ...colonnes(c.champs) } }))
      ),
      synchroniser(client, "atouts", atouts.map((a) => ({ id: a.id, valeurs: colonnes(a.champs) }))),
      synchroniser(
        client,
        "centres_interet",
        interets.map((i) => ({ id: i.id, valeurs: { icone: i.icone ?? "lecture", ...colonnes(i.champs) } }))
      ),
    ]);
    if (profil.error || textes.error || listes.some((ok) => !ok)) return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  } catch {
    return { statut: "erreur", code: "inconnue", horodatage: maintenant };
  }

  // Le site public se met à jour tout de suite (cache « contenu » vidé), et cette page est relue :
  // les éléments ajoutés reçoivent leur identifiant en base (un 2e enregistrement ne les recrée pas)
  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
