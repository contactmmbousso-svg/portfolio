import { exigerAdministratrice } from "@/lib/auth-admin";
import { clientServeur } from "@/lib/supabase/serveur";

// Lectures réservées à l'Admin. Elles passent par la session de l'administratrice :
// les règles RLS lui donnent accès à tout (messages, projets masqués…).
// Pas de cache ici : l'Admin doit toujours voir l'état réel de la base.

/** Nombre de messages non lus (pastille du menu). */
export async function compterMessagesNonLus(): Promise<number> {
  await exigerAdministratrice();
  const client = await clientServeur();
  const { count } = await client.from("messages").select("id", { count: "exact", head: true }).eq("lu", false);
  return count ?? 0;
}

/** Données du module « Profil et Hero » (valeurs brutes FR et EN, telles qu'en base). */
export async function lireProfilAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [profil, cartes, boutons] = await Promise.all([
    client
      .from("profil")
      .select(
        "prenom, nom, nom_logo, titre_fr, titre_en, accroche_fr, accroche_en, disponible, disponibilite_fr, disponibilite_en, localisation_fr, localisation_en, photo_url, photo_detouree, alt_photo_fr, alt_photo_en"
      )
      .eq("id", 1)
      .single(),
    client.from("cartes_hero").select("id, icone, sur_titre_fr, sur_titre_en, texte_fr, texte_en").order("ordre"),
    client.from("textes_sections").select("cle, texte_fr, texte_en").in("cle", ["hero.bouton_projets", "hero.bouton_contact"]),
  ]);
  if (profil.error || !profil.data) throw new Error("Profil introuvable");

  const bouton = (cle: string) => boutons.data?.find((b) => b.cle === cle);
  return {
    profil: profil.data,
    cartes: cartes.data ?? [],
    boutons: {
      bouton_projets_fr: bouton("hero.bouton_projets")?.texte_fr ?? "",
      bouton_projets_en: bouton("hero.bouton_projets")?.texte_en ?? "",
      bouton_contact_fr: bouton("hero.bouton_contact")?.texte_fr ?? "",
      bouton_contact_en: bouton("hero.bouton_contact")?.texte_en ?? "",
    },
  };
}

export type DonneesProfilAdmin = Awaited<ReturnType<typeof lireProfilAdmin>>;

/** Contenu du module « À propos » : présentation, langues, chiffres clés, atouts, centres d'intérêt et titres. */
export async function lireAProposAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [profil, chiffres, atouts, interets, textes] = await Promise.all([
    client.from("profil").select("a_propos_fr, a_propos_en, langues_fr, langues_en").eq("id", 1).single(),
    client.from("chiffres_cles").select("id, valeur, suffixe_fr, suffixe_en, libelle_fr, libelle_en").order("ordre"),
    client.from("atouts").select("id, titre_fr, titre_en, texte_fr, texte_en").order("ordre"),
    client.from("centres_interet").select("id, icone, texte_fr, texte_en").order("ordre"),
    client.from("textes_sections").select("cle, texte_fr, texte_en").like("cle", "apropos.%"),
  ]);
  if (profil.error || !profil.data) throw new Error("Profil introuvable");

  const p = profil.data;
  const titre = (nom: string) => {
    const t = textes.data?.find((x) => x.cle === `apropos.${nom}`);
    return { fr: t?.texte_fr ?? "", en: t?.texte_en ?? "" };
  };
  const nbLangues = Math.max(p.langues_fr.length, p.langues_en.length);

  return {
    presentation: { fr: p.a_propos_fr, en: p.a_propos_en },
    titres: {
      sur_titre: titre("sur_titre"),
      titre_debut: titre("titre_debut"),
      titre_mot_cle: titre("titre_mot_cle"),
      atouts_titre: titre("atouts_titre"),
      langues_titre: titre("langues_titre"),
      interets_titre: titre("interets_titre"),
    },
    chiffres: (chiffres.data ?? []).map((c) => ({
      cle: String(c.id),
      valeur: String(c.valeur),
      champs: { suffixe: { fr: c.suffixe_fr, en: c.suffixe_en }, libelle: { fr: c.libelle_fr, en: c.libelle_en } },
    })),
    atouts: (atouts.data ?? []).map((a) => ({
      cle: String(a.id),
      champs: { titre: { fr: a.titre_fr, en: a.titre_en }, texte: { fr: a.texte_fr, en: a.texte_en } },
    })),
    // Les langues n'ont pas de table : la ligne n° i associe langues_fr[i] et langues_en[i]
    langues: Array.from({ length: nbLangues }, (_, i) => ({
      cle: String(i + 1),
      champs: { nom: { fr: p.langues_fr[i] ?? "", en: p.langues_en[i] ?? "" } },
    })),
    interets: (interets.data ?? []).map((c) => ({
      cle: String(c.id),
      icone: c.icone as string,
      champs: { texte: { fr: c.texte_fr, en: c.texte_en } },
    })),
  };
}

export type DonneesAProposAdmin = Awaited<ReturnType<typeof lireAProposAdmin>>;

/** Contenu du module « Compétences » : titres, catégories (avec leurs compétences) et outils. */
export async function lireCompetencesAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [categories, competences, textes] = await Promise.all([
    client.from("categories_competences").select("id, icone, titre_fr, titre_en, texte_fr, texte_en").order("ordre"),
    client.from("competences").select("id, categorie_id, nom_fr, nom_en").order("ordre"),
    client.from("textes_sections").select("cle, texte_fr, texte_en").like("cle", "competences.%"),
  ]);
  if (categories.error || competences.error) throw new Error("Compétences introuvables");

  const titre = (nom: string) => {
    const t = textes.data?.find((x) => x.cle === `competences.${nom}`);
    return { fr: t?.texte_fr ?? "", en: t?.texte_en ?? "" };
  };
  const ligne = (c: { id: number; nom_fr: string; nom_en: string }) => ({ cle: String(c.id), nom: { fr: c.nom_fr, en: c.nom_en } });

  return {
    titres: {
      sur_titre: titre("sur_titre"),
      titre_debut: titre("titre_debut"),
      titre_mot_cle: titre("titre_mot_cle"),
      introduction: titre("introduction"),
      outils_titre: titre("outils_titre"),
    },
    categories: categories.data.map((c) => ({
      cle: String(c.id),
      icone: c.icone as string,
      titre: { fr: c.titre_fr, en: c.titre_en },
      texte: { fr: c.texte_fr, en: c.texte_en },
      competences: competences.data.filter((x) => x.categorie_id === c.id).map(ligne),
    })),
    // Un outil = une compétence sans catégorie (bandeau qui défile)
    outils: competences.data.filter((x) => x.categorie_id === null).map(ligne),
  };
}

export type DonneesCompetencesAdmin = Awaited<ReturnType<typeof lireCompetencesAdmin>>;

export type ApercuMessage = { id: string; nom: string; email: string; message: string; lu: boolean; creeLe: string };

/** Chiffres et derniers messages du tableau de bord. */
export async function lireTableauDeBord() {
  await exigerAdministratrice();
  const client = await clientServeur();
  // Compte les lignes d'une table sans les télécharger
  const compter = (table: string) => client.from(table).select("id", { count: "exact", head: true });

  const [nonLus, projets, projetsPublies, competences, experiences, derniers, profil] = await Promise.all([
    compter("messages").eq("lu", false),
    compter("projets"),
    compter("projets").eq("publie", true),
    compter("competences"),
    compter("experiences"),
    client.from("messages").select("id, nom, email, message, lu, cree_le").order("cree_le", { ascending: false }).limit(3),
    client.from("profil").select("prenom").eq("id", 1).maybeSingle(),
  ]);

  return {
    prenom: (profil.data?.prenom as string | undefined) ?? "",
    chiffres: {
      messagesNonLus: nonLus.count ?? 0,
      projets: projets.count ?? 0,
      projetsPublies: projetsPublies.count ?? 0,
      competences: competences.count ?? 0,
      experiences: experiences.count ?? 0,
    },
    derniersMessages: (derniers.data ?? []).map(
      (m): ApercuMessage => ({ id: String(m.id), nom: m.nom, email: m.email, message: m.message, lu: m.lu, creeLe: m.cree_le })
    ),
  };
}
