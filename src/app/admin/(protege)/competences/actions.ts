"use server";

import { refresh, updateTag } from "next/cache";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { clientServeur } from "@/lib/supabase/serveur";
import { validerCompetences } from "@/lib/validations/schema-competences";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";

type Client = Awaited<ReturnType<typeof clientServeur>>;

/** Supprime d'une table les lignes qui ne sont plus dans le formulaire. */
async function supprimerRetirees(client: Client, table: string, gardees: (number | null)[]) {
  const existantes = await client.from(table).select("id");
  if (existantes.error) return false;
  const garder = new Set(gardees.filter((id): id is number => id !== null));
  const retirees = existantes.data.map((r) => r.id as number).filter((id) => !garder.has(id));
  if (retirees.length === 0) return true;
  return !(await client.from(table).delete().in("id", retirees)).error;
}

// Enregistre toute la section « Compétences ».
// Ordre des écritures : catégories d'abord (une nouvelle catégorie doit avoir son identifiant
// avant qu'on y range des compétences), puis compétences et outils (table `competences`).
export async function enregistrerCompetences(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice(); // revérification à chaque action (REGLES_PROJET.md, règle n°5)
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const { donnees, erreurs } = validerCompetences(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };
  const { titres, categories, outils } = donnees;

  try {
    const client = await clientServeur();

    // 1. Titres de la section
    const textes = await client
      .from("textes_sections")
      .upsert(Object.entries(titres).map(([nom, t]) => ({ cle: `competences.${nom}`, texte_fr: t.fr, texte_en: t.en })));
    if (textes.error) return echec;

    // 2. Catégories : une catégorie retirée emporte ses compétences (suppression en cascade dans la base)
    if (!(await supprimerRetirees(client, "categories_competences", categories.map((c) => c.id)))) return echec;
    const idsCategories = await Promise.all(
      categories.map(async (c, ordre) => {
        const valeurs = {
          icone: c.icone,
          titre_fr: c.titre.fr,
          titre_en: c.titre.en,
          texte_fr: c.texte.fr,
          texte_en: c.texte.en,
          ordre,
        };
        if (c.id !== null) {
          const maj = await client.from("categories_competences").update(valeurs).eq("id", c.id);
          return maj.error ? null : c.id;
        }
        const ajout = await client.from("categories_competences").insert(valeurs).select("id").single();
        return ajout.error ? null : (ajout.data.id as number);
      })
    );
    if (idsCategories.some((id) => id === null)) return echec;

    // 3. Compétences (rangées dans une catégorie) et outils (sans catégorie)
    const lignes = [
      ...categories.flatMap((c, i) => c.competences.map((k, ordre) => ({ ...k, categorie_id: idsCategories[i], ordre }))),
      ...outils.map((o, ordre) => ({ ...o, categorie_id: null, ordre })),
    ];
    if (!(await supprimerRetirees(client, "competences", lignes.map((l) => l.id)))) return echec;
    const resultats = await Promise.all(
      lignes.map(({ id, nom, categorie_id, ordre }) => {
        const valeurs = { categorie_id, nom_fr: nom.fr, nom_en: nom.en, ordre };
        return id === null ? client.from("competences").insert(valeurs) : client.from("competences").update(valeurs).eq("id", id);
      })
    );
    if (resultats.some((r) => r.error)) return echec;
  } catch {
    return echec;
  }

  // Site public à jour tout de suite, et page relue (les nouveaux éléments reçoivent leur identifiant)
  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
