import { exigerAdministratrice } from "@/lib/auth-admin";
import { clientServeur } from "@/lib/supabase/serveur";
import { clientPublic, urlImage } from "@/lib/supabase/public";
import { TOUTES_LES_CLES, valeurParDefaut } from "@/lib/validations/schema-textes";
import type { LigneApparence } from "@/lib/data/contenu";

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
        "prenom, nom, nom_logo, titre_fr, titre_en, accroche_fr, accroche_en, disponible, disponibilite_fr, disponibilite_en, localisation_fr, localisation_en, photo_url, photo_detouree, alt_photo_fr, alt_photo_en",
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

/** Contenu du module « Créations et publicités » : les deux listes, dans l'ordre du site. */
export async function lireCreationsAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [creations, publicites] = await Promise.all([
    client.from("creations").select("*").order("ordre"),
    client.from("publicites").select("*").order("ordre"),
  ]);
  if (creations.error || publicites.error) throw new Error("Créations introuvables");
  return {
    creations: creations.data.map((c) => ({
      cle: String(c.id),
      type: c.categorie as string,
      image: c.image_url as string,
      titre: { fr: c.titre_fr as string, en: c.titre_en as string },
      client: { fr: c.client_fr as string, en: c.client_en as string },
    })),
    publicites: publicites.data.map((p) => ({
      cle: String(p.id),
      format: p.format as string,
      video: p.video_url as string,
      apercu: (p.apercu_url as string | null) ?? "",
      titre: { fr: p.titre_fr as string, en: p.titre_en as string },
      description: { fr: p.description_fr as string, en: p.description_en as string },
    })),
  };
}

export type DonneesCreationsAdmin = Awaited<ReturnType<typeof lireCreationsAdmin>>;

/** Liste des projets (publiés ET masqués : l'administratrice voit tout) et titres de la section. */
export async function lireProjetsAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [projets, textes] = await Promise.all([
    client
      .from("projets")
      .select("id, slug, titre_fr, categorie_fr, annee, publie, image_couverture_url, alt_couverture_fr")
      .order("ordre"),
    client.from("textes_sections").select("cle, texte_fr, texte_en").like("cle", "projets.%"),
  ]);
  if (projets.error) throw new Error("Projets introuvables");

  const titre = (nom: string) => {
    const t = textes.data?.find((x) => x.cle === `projets.${nom}`);
    return { fr: t?.texte_fr ?? "", en: t?.texte_en ?? "" };
  };
  return {
    titres: {
      sur_titre: titre("sur_titre"),
      titre_debut: titre("titre_debut"),
      titre_mot_cle: titre("titre_mot_cle"),
      introduction: titre("introduction"),
    },
    projets: projets.data.map((p) => ({
      id: p.id as number,
      slug: p.slug as string,
      titre: p.titre_fr as string,
      categorie: p.categorie_fr as string,
      annee: p.annee as string | null,
      publie: p.publie as boolean,
      image: urlImage(p.image_couverture_url),
      alt: p.alt_couverture_fr as string,
    })),
  };
}

export type DonneesProjetsAdmin = Awaited<ReturnType<typeof lireProjetsAdmin>>;

const deux = (fr: string | null, en: string | null) => ({ fr: fr ?? "", en: en ?? "" });
const parIndex = (fr: string[], en: string[]) =>
  Array.from({ length: Math.max(fr.length, en.length) }, (_, i) => ({ cle: String(i + 1), valeurs: deux(fr[i] ?? "", en[i] ?? "") }));

/** Fiche complète d'un projet (null si l'identifiant n'existe pas). Sans identifiant : fiche vide (nouveau projet). */
export async function lireProjetAdmin(id: number | null) {
  await exigerAdministratrice();
  if (id === null) {
    return {
      id: null,
      slug: "",
      publie: false,
      annee: "",
      lien_demo: "",
      lien_code: "",
      couverture: "",
      textes: {
        titre: deux("", ""),
        categorie: deux("", ""),
        description_courte: deux("", ""),
        role: deux("", ""),
        contexte: deux("", ""),
        resultat: deux("", ""),
        alt_couverture: deux("", ""),
      },
      etapes: [] as { cle: string; valeurs: { fr: string; en: string } }[],
      technologies: [] as { cle: string; valeurs: { fr: string; en: string } }[],
      images: [] as { cle: string; url: string; alt: { fr: string; en: string } }[],
    };
  }

  const client = await clientServeur();
  const { data: p, error } = await client.from("projets").select("*, images_projets(*)").eq("id", id).maybeSingle();
  if (error) throw new Error("Projet illisible");
  if (!p) return null;

  return {
    id: p.id as number,
    slug: p.slug as string,
    publie: p.publie as boolean,
    annee: (p.annee as string | null) ?? "",
    lien_demo: (p.lien_demo as string | null) ?? "",
    lien_code: (p.lien_code as string | null) ?? "",
    couverture: (p.image_couverture_url as string | null) ?? "",
    textes: {
      titre: deux(p.titre_fr, p.titre_en),
      categorie: deux(p.categorie_fr, p.categorie_en),
      description_courte: deux(p.description_courte_fr, p.description_courte_en),
      role: deux(p.role_fr, p.role_en),
      contexte: deux(p.contexte_fr, p.contexte_en),
      resultat: deux(p.resultat_fr, p.resultat_en),
      alt_couverture: deux(p.alt_couverture_fr, p.alt_couverture_en),
    },
    etapes: parIndex(p.etapes_fr, p.etapes_en),
    technologies: parIndex(p.technologies_fr, p.technologies_en),
    images: (p.images_projets as { id: number; url: string; alt_fr: string; alt_en: string; ordre: number }[])
      .sort((a, b) => a.ordre - b.ordre)
      .map((i) => ({ cle: String(i.id), url: i.url, alt: deux(i.alt_fr, i.alt_en) })),
  };
}

export type DonneesProjetAdmin = NonNullable<Awaited<ReturnType<typeof lireProjetAdmin>>>;

/** Module « Expériences et parcours » : titres de la section, expériences et résumé des chapitres de la salle de cinéma. */
export async function lireParcoursAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [experiences, chapitres, textes] = await Promise.all([
    client.from("experiences").select("*").order("date_debut", { ascending: false }),
    client.from("annees_parcours").select("id, annee, titre_fr, scenes_parcours(id, images_scenes(id))").order("annee"),
    client.from("textes_sections").select("cle, texte_fr, texte_en").like("cle", "parcours.%"),
  ]);
  if (experiences.error || chapitres.error) throw new Error("Parcours introuvable");

  const titre = (nom: string) => {
    const t = textes.data?.find((x) => x.cle === `parcours.${nom}`);
    return { fr: t?.texte_fr ?? "", en: t?.texte_en ?? "" };
  };
  return {
    titres: {
      sur_titre: titre("sur_titre"),
      titre_debut: titre("titre_debut"),
      titre_mot_cle: titre("titre_mot_cle"),
      introduction: titre("introduction"),
    },
    experiences: experiences.data.map((e) => ({
      cle: String(e.id),
      type: e.type as string,
      intitule: deux(e.intitule_fr, e.intitule_en),
      organisation: e.organisation as string,
      lieu: e.lieu as string,
      date_debut: e.date_debut as string,
      date_fin: (e.date_fin as string | null) ?? "",
      description: deux(e.description_fr, e.description_en),
    })),
    chapitres: chapitres.data.map((c) => {
      const scenes = c.scenes_parcours as { id: number; images_scenes: { id: number }[] }[];
      return {
        id: c.id as number,
        annee: c.annee as string,
        titre: c.titre_fr as string,
        scenes: scenes.length,
        photos: scenes.reduce((n, s) => n + s.images_scenes.length, 0),
      };
    }),
  };
}

export type DonneesParcoursAdmin = Awaited<ReturnType<typeof lireParcoursAdmin>>;

type ImageAdmin = { cle: string; url: string; alt: { fr: string; en: string } };
type SceneAdmin = {
  cle: string;
  date_debut: string;
  date_fin: string;
  titre: { fr: string; en: string };
  recit: { fr: string; en: string };
  images: ImageAdmin[];
};

/** Un chapitre (une année) de la salle de cinéma ; null si l'identifiant n'existe pas. Sans identifiant : chapitre vide. */
export async function lireChapitreAdmin(id: number | null) {
  await exigerAdministratrice();
  if (id === null) return { id: null, annee: "", titre: deux("", ""), scenes: [] as SceneAdmin[] };

  const client = await clientServeur();
  const { data: c, error } = await client
    .from("annees_parcours")
    .select("*, scenes_parcours(*, images_scenes(*))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Chapitre illisible");
  if (!c) return null;

  type Ligne = { id: number; ordre: number };
  const parOrdre = <T extends Ligne>(lignes: T[]) => [...lignes].sort((a, b) => a.ordre - b.ordre || a.id - b.id);
  return {
    id: c.id as number,
    annee: c.annee as string,
    titre: deux(c.titre_fr, c.titre_en),
    scenes: parOrdre(c.scenes_parcours as (Ligne & Record<string, unknown>)[]).map((s): SceneAdmin => ({
      cle: String(s.id),
      date_debut: (s.date_debut as string | null) ?? "",
      date_fin: (s.date_fin as string | null) ?? "",
      titre: deux(s.titre_fr as string, s.titre_en as string),
      recit: deux(s.recit_fr as string, s.recit_en as string),
      images: parOrdre(s.images_scenes as (Ligne & { url: string; alt_fr: string; alt_en: string })[]).map((i) => ({
        cle: String(i.id),
        url: i.url,
        alt: deux(i.alt_fr, i.alt_en),
      })),
    })),
  };
}

export type DonneesChapitreAdmin = NonNullable<Awaited<ReturnType<typeof lireChapitreAdmin>>>;

/** Module « Contact et réseaux » : e-mail et WhatsApp (table profil), réseaux sociaux et textes de la section Contact. */
export async function lireCoordonneesAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [profil, reseaux, textes] = await Promise.all([
    client.from("profil").select("email, whatsapp").eq("id", 1).single(),
    client.from("liens_sociaux").select("id, reseau, url").order("ordre"),
    client.from("textes_sections").select("cle, texte_fr, texte_en").like("cle", "contact.%"),
  ]);
  if (profil.error || reseaux.error) throw new Error("Coordonnées introuvables");

  const titre = (nom: string) => {
    const t = textes.data?.find((x) => x.cle === `contact.${nom}`);
    return { fr: t?.texte_fr ?? "", en: t?.texte_en ?? "" };
  };
  const noms = [
    "sur_titre",
    "titre_debut",
    "titre_mot_cle",
    "introduction",
    "titre_coordonnees",
    "libelle_email",
    "libelle_whatsapp",
    "libelle_lieu",
    "lieu",
    "titre_reseaux",
  ] as const;
  return {
    email: (profil.data.email as string | null) ?? "",
    whatsapp: (profil.data.whatsapp as string | null) ?? "",
    titres: Object.fromEntries(noms.map((n) => [n, titre(n)])) as Record<(typeof noms)[number], { fr: string; en: string }>,
    reseaux: reseaux.data.map((r) => ({ cle: String(r.id), reseau: r.reseau as string, url: r.url as string })),
  };
}

export type DonneesCoordonneesAdmin = Awaited<ReturnType<typeof lireCoordonneesAdmin>>;

/** Module « CV » : chemin du CV en ligne et textes des liens de téléchargement (vides s'ils n'existent pas encore). */
export async function lireCvAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [profil, textes] = await Promise.all([
    client.from("profil").select("cv_url").eq("id", 1).single(),
    client.from("textes_sections").select("cle, texte_fr, texte_en").in("cle", ["hero.bouton_cv", "contact.libelle_cv", "contact.lien_cv"]),
  ]);
  if (profil.error) throw new Error("Profil introuvable");

  const texte = (cle: string) => {
    const t = textes.data?.find((x) => x.cle === cle);
    return t ? { fr: t.texte_fr as string, en: t.texte_en as string } : null;
  };
  return {
    cv: (profil.data.cv_url as string | null) ?? "",
    textes: { bouton_cv: texte("hero.bouton_cv"), libelle_cv: texte("contact.libelle_cv"), lien_cv: texte("contact.lien_cv") },
  };
}

export type DonneesCvAdmin = Awaited<ReturnType<typeof lireCvAdmin>>;

/** Module « Apparence » : couleurs, polices, bouton du mode sombre et chemin du logo. */
export async function lireApparenceAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [apparence, profil] = await Promise.all([
    client
      .from("apparence")
      .select("couleur_principale, couleur_secondaire, couleur_accent, police_titres, police_texte, mode_sombre_actif")
      .eq("id", 1)
      .single(),
    client.from("profil").select("logo_url, nom_logo").eq("id", 1).single(),
  ]);
  if (apparence.error || profil.error) throw new Error("Apparence introuvable");
  return {
    ...(apparence.data as LigneApparence),
    logo: (profil.data.logo_url as string | null) ?? "",
    nomLogo: profil.data.nom_logo as string,
  };
}

export type DonneesApparenceAdmin = Awaited<ReturnType<typeof lireApparenceAdmin>>;

export const MESSAGES_PAR_PAGE = 20;

/** Module « Messages » : une page de messages (du plus récent au plus ancien), tous ou seulement les non lus.
 *  Si la page demandée n'existe pas (ex. après avoir supprimé le dernier message de la dernière page), on montre la dernière. */
export async function lireMessagesAdmin({ nonLusSeulement, page }: { nonLusSeulement: boolean; page: number }) {
  await exigerAdministratrice();
  const client = await clientServeur();
  const [total, nonLus] = await Promise.all([
    client.from("messages").select("id", { count: "exact", head: true }),
    client.from("messages").select("id", { count: "exact", head: true }).eq("lu", false),
  ]);
  if (total.error || nonLus.error) throw new Error("Messages introuvables");
  const nombre = (nonLusSeulement ? nonLus.count : total.count) ?? 0;
  const pages = Math.max(1, Math.ceil(nombre / MESSAGES_PAR_PAGE));
  const pageAffichee = Math.min(page, pages);

  const debut = (pageAffichee - 1) * MESSAGES_PAR_PAGE;
  let requete = client
    .from("messages")
    .select("id, nom, email, message, lu, cree_le")
    .order("cree_le", { ascending: false })
    .range(debut, debut + MESSAGES_PAR_PAGE - 1);
  if (nonLusSeulement) requete = requete.eq("lu", false);
  const liste = await requete;
  if (liste.error) throw new Error("Messages introuvables");

  return {
    messages: liste.data.map((m): ApercuMessage => ({
      id: String(m.id),
      nom: m.nom,
      email: m.email,
      message: m.message,
      lu: m.lu,
      creeLe: m.cree_le,
    })),
    page: pageAffichee,
    pages,
    total: total.count ?? 0,
    nonLus: nonLus.count ?? 0,
  };
}

/** Module « SEO » : titre, description (FR/EN) et image de partage. */
export async function lireSeoAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const { data, error } = await client
    .from("seo")
    .select("titre_site_fr, titre_site_en, description_fr, description_en, image_partage_url")
    .eq("id", 1)
    .single();
  if (error) throw new Error("SEO introuvable");
  return {
    titre_site: { fr: data.titre_site_fr as string, en: data.titre_site_en as string },
    description: { fr: data.description_fr as string, en: data.description_en as string },
    image: (data.image_partage_url as string | null) ?? "",
  };
}

export type DonneesSeoAdmin = Awaited<ReturnType<typeof lireSeoAdmin>>;

/** Module « Textes des sections » : valeur actuelle de chaque texte (celle de la base, sinon celle écrite dans le code). */
export async function lireTextesAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const { data, error } = await client.from("textes_sections").select("cle, texte_fr, texte_en").in("cle", TOUTES_LES_CLES);
  if (error) throw new Error("Textes introuvables");

  return Object.fromEntries(
    TOUTES_LES_CLES.map((cle) => {
      const ligne = data.find((x) => x.cle === cle);
      const valeur = ligne ? { fr: ligne.texte_fr as string, en: ligne.texte_en as string } : (valeurParDefaut(cle) ?? { fr: "", en: "" });
      return [cle, valeur];
    }),
  ) as Record<string, { fr: string; en: string }>;
}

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
    derniersMessages: (derniers.data ?? []).map((m): ApercuMessage => ({
      id: String(m.id),
      nom: m.nom,
      email: m.email,
      message: m.message,
      lu: m.lu,
      creeLe: m.cree_le,
    })),
  };
}

export type StatutVerification = "ok" | "alerte" | "inconnu";

/**
 * Module « Sécurité » : informations du compte et bilan automatique.
 * Le bilan se fait « comme un visiteur » (clé publique, sans session) pour voir ce que le public peut vraiment faire.
 */
export async function lireSecuriteAdmin() {
  await exigerAdministratrice();
  const client = await clientServeur();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

  const [utilisateur, total, visiteur, reglages] = await Promise.all([
    client.auth.getUser(),
    client.from("messages").select("id", { count: "exact", head: true }),
    clientPublic().from("messages").select("id", { count: "exact", head: true }),
    // Réglages publics de Supabase Auth (dont « inscriptions désactivées »)
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: cle }, cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<{ disable_signup?: boolean }>) : null))
      .catch(() => null),
  ]);
  const compte = utilisateur.data.user;

  // 1. Inscriptions publiques fermées (règle de sécurité n°3)
  const inscriptions: StatutVerification = reglages ? (reglages.disable_signup ? "ok" : "alerte") : "inconnu";
  // 2. Un visiteur ne peut pas lire les messages (règle n°8) : il en voit 0 alors qu'il y en a
  const nbVisiteur = visiteur.error ? 0 : (visiteur.count ?? 0);
  const messages: StatutVerification = nbVisiteur > 0 ? "alerte" : (total.count ?? 0) > 0 ? "ok" : "inconnu";
  // 3. La clé secrète « service_role » n'est pas présente dans l'application (règle n°2)
  const cleSecrete: StatutVerification = Object.keys(process.env).some((n) => /SERVICE_ROLE|SUPABASE_SECRET/i.test(n)) ? "alerte" : "ok";

  return {
    email: compte?.email ?? "",
    derniereConnexion: compte?.last_sign_in_at ?? null,
    creeLe: compte?.created_at ?? null,
    verifications: { inscriptions, messages, cleSecrete },
  };
}
