"use server";

import { refresh, updateTag } from "next/cache";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { ETIQUETTE_CONTENU } from "@/lib/data/contenu";
import { clientServeur } from "@/lib/supabase/serveur";
import { TOUTES_LES_CLES, validerTextes, valeurParDefaut } from "@/lib/validations/schema-textes";

// Écriture du module « Textes des sections ». L'action revérifie que c'est bien l'administratrice
// (REGLES_PROJET.md, règle n°5), puis vide le cache du site public pour qu'il soit à jour tout de suite.

export async function enregistrerTextes(_etat: EtatProfil, formulaire: FormData): Promise<EtatProfil> {
  await exigerAdministratrice();
  const maintenant = Date.now();
  const echec: EtatProfil = { statut: "erreur", code: "inconnue", horodatage: maintenant };

  const { donnees, erreurs } = validerTextes(formulaire);
  if (!donnees) return { statut: "erreur", code: "invalide", erreurs, horodatage: maintenant };

  try {
    const client = await clientServeur();
    const existantes = await client.from("textes_sections").select("cle").in("cle", TOUTES_LES_CLES);
    if (existantes.error) return echec;
    const enBase = new Set(existantes.data.map((r) => r.cle as string));

    // Un texte de l'interface identique à celui du code n'est pas gardé en base : le site utilise alors
    // la valeur du code (aucun texte n'est perdu, et une future correction dans le code s'appliquera).
    const identiqueAuCode = (t: (typeof donnees.textes)[number]) => {
      const defaut = valeurParDefaut(t.cle);
      return defaut !== null && defaut.fr === t.texte_fr && defaut.en === t.texte_en;
    };
    const aEnregistrer = donnees.textes.filter((t) => !identiqueAuCode(t));
    const aRemettre = donnees.textes.filter((t) => identiqueAuCode(t) && enBase.has(t.cle)).map((t) => t.cle);
    if (aEnregistrer.length > 0 && (await client.from("textes_sections").upsert(aEnregistrer)).error) return echec;
    if (aRemettre.length > 0 && (await client.from("textes_sections").delete().in("cle", aRemettre)).error) return echec;
  } catch {
    return echec;
  }

  updateTag(ETIQUETTE_CONTENU);
  refresh();
  return { statut: "succes", horodatage: maintenant };
}
