import { cacheLife, cacheTag } from "next/cache";
import type { Langue } from "@/i18n/config";
import { clientPublic, urlDocument, urlImage, urlVideo } from "@/lib/supabase/public";

// =====================================================================
// Lecture du contenu du site dans Supabase (étape 9).
// Une seule lecture groupée, mise en cache (« use cache ») et étiquetée « contenu » :
//  - les modifications faites directement dans Supabase apparaissent en 1 à 2 minutes ;
//  - l'Admin (étape 12) videra ce cache aussitôt après chaque enregistrement (updateTag("contenu")).
// Les fonctions « lireX(langue) » remettent ensuite les données en forme pour chaque section.
// =====================================================================

export const ETIQUETTE_CONTENU = "contenu";

// ---------- Lignes des tables (voir supabase/migrations/…_tables.sql) ----------
type Bilingue<N extends string> = { [K in `${N}_fr` | `${N}_en`]: string };
type BilingueVide<N extends string> = { [K in `${N}_fr` | `${N}_en`]: string | null };
type Liste<N extends string> = { [K in `${N}_fr` | `${N}_en`]: string[] };

type LigneProfil = Bilingue<"titre" | "accroche" | "disponibilite" | "localisation" | "alt_photo" | "a_propos"> &
  Liste<"langues"> & {
    prenom: string;
    nom: string;
    nom_logo: string;
    disponible: boolean;
    photo_url: string | null;
    photo_detouree: boolean;
    email: string;
    whatsapp: string;
    cv_url: string | null;
    logo_url: string | null;
  };
type LigneCarteHero = Bilingue<"sur_titre" | "texte"> & { icone: "briefcase" | "trophy" | "badge"; ordre: number };
type LigneChiffre = Bilingue<"suffixe" | "libelle"> & { valeur: number; ordre: number };
type LigneAtout = Bilingue<"titre" | "texte"> & { ordre: number };
type LigneInteret = Bilingue<"texte"> & { icone: "lecture" | "voyage" | "sport"; ordre: number };
type LigneCategorie = Bilingue<"titre" | "texte"> & {
  id: number;
  icone: "projet" | "coordination" | "communication" | "design";
  ordre: number;
};
type LigneCompetence = Bilingue<"nom"> & { categorie_id: number | null; ordre: number };
type LigneImage = Bilingue<"alt"> & { url: string; ordre: number };
type LigneProjet = Bilingue<"titre" | "categorie" | "description_courte" | "contexte" | "alt_couverture"> &
  BilingueVide<"resultat" | "role"> &
  Liste<"etapes" | "technologies"> & {
    id: number;
    slug: string;
    annee: string | null;
    image_couverture_url: string | null;
    lien_demo: string | null;
    lien_code: string | null;
    ordre: number;
    images_projets: LigneImage[];
  };
type LigneExperience = Bilingue<"intitule" | "description"> & {
  type: "experience" | "formation" | "evenement";
  organisation: string;
  lieu: string;
  date_debut: string;
  date_fin: string | null;
  ordre: number;
};
type LigneScene = Bilingue<"titre" | "recit"> & {
  date_debut: string | null;
  date_fin: string | null;
  ordre: number;
  images_scenes: LigneImage[];
};
type LigneAnnee = Bilingue<"titre"> & { annee: string; scenes_parcours: LigneScene[] };
type LigneReseau = { reseau: string; url: string; ordre: number };
type LigneSeo = Bilingue<"titre_site" | "description"> & { image_partage_url: string | null };
type LigneTexte = { cle: string; texte_fr: string; texte_en: string };
export type CategorieCreation = "affiche" | "logo" | "brochure";
type LigneCreation = Bilingue<"titre" | "client"> & { id: number; categorie: CategorieCreation; image_url: string; ordre: number };
type LignePublicite = Bilingue<"titre" | "description"> & {
  id: number;
  video_url: string;
  apercu_url: string | null;
  format: "paysage" | "portrait";
  ordre: number;
};
export type LigneApparence = {
  couleur_principale: string;
  couleur_secondaire: string;
  couleur_accent: string;
  police_titres: string;
  police_texte: string;
  mode_sombre_actif: boolean;
};

type Contenu = {
  profil: LigneProfil;
  cartesHero: LigneCarteHero[];
  chiffres: LigneChiffre[];
  atouts: LigneAtout[];
  interets: LigneInteret[];
  categories: LigneCategorie[];
  competences: LigneCompetence[];
  projets: LigneProjet[];
  experiences: LigneExperience[];
  annees: LigneAnnee[];
  reseaux: LigneReseau[];
  seo: LigneSeo;
  textes: LigneTexte[];
  apparence: LigneApparence;
  creations: LigneCreation[];
  publicites: LignePublicite[];
};

// Arrête la lecture si Supabase répond une erreur (message générique, sans détail technique pour le visiteur)
function verifier<T>(reponse: { data: T | null; error: { message: string } | null }, table: string): T {
  if (reponse.error || reponse.data === null) throw new Error(`Lecture impossible : ${table}`);
  return reponse.data;
}

const parOrdre = <T extends { ordre: number }>(liste: T[]) => [...liste].sort((a, b) => a.ordre - b.ordre);

/** Lit tout le contenu public du site en une fois (mis en cache). */
export async function lireContenu(): Promise<Contenu> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETTE_CONTENU);

  const s = clientPublic();
  const [
    profil,
    cartesHero,
    chiffres,
    atouts,
    interets,
    categories,
    competences,
    projets,
    experiences,
    annees,
    reseaux,
    seo,
    textes,
    apparence,
    creations,
    publicites,
  ] = await Promise.all([
    s.from("profil").select("*").single(),
    s.from("cartes_hero").select("*"),
    s.from("chiffres_cles").select("*"),
    s.from("atouts").select("*"),
    s.from("centres_interet").select("*"),
    s.from("categories_competences").select("*"),
    s.from("competences").select("*"),
    s.from("projets").select("*, images_projets(*)"),
    s.from("experiences").select("*"),
    s.from("annees_parcours").select("*, scenes_parcours(*, images_scenes(*))"),
    s.from("liens_sociaux").select("*"),
    s.from("seo").select("*").single(),
    s.from("textes_sections").select("*"),
    s
      .from("apparence")
      .select("couleur_principale, couleur_secondaire, couleur_accent, police_titres, police_texte, mode_sombre_actif")
      .single(),
    s.from("creations").select("*"),
    s.from("publicites").select("*"),
  ]);

  return {
    profil: verifier(profil, "profil") as LigneProfil,
    cartesHero: parOrdre(verifier(cartesHero, "cartes_hero") as LigneCarteHero[]),
    chiffres: parOrdre(verifier(chiffres, "chiffres_cles") as LigneChiffre[]),
    atouts: parOrdre(verifier(atouts, "atouts") as LigneAtout[]),
    interets: parOrdre(verifier(interets, "centres_interet") as LigneInteret[]),
    categories: parOrdre(verifier(categories, "categories_competences") as LigneCategorie[]),
    competences: parOrdre(verifier(competences, "competences") as LigneCompetence[]),
    projets: parOrdre(verifier(projets, "projets") as LigneProjet[]).map((p) => ({ ...p, images_projets: parOrdre(p.images_projets) })),
    experiences: parOrdre(verifier(experiences, "experiences") as LigneExperience[]),
    annees: (verifier(annees, "annees_parcours") as LigneAnnee[])
      .sort((a, b) => a.annee.localeCompare(b.annee))
      .map((a) => ({
        ...a,
        scenes_parcours: parOrdre(a.scenes_parcours).map((sc) => ({ ...sc, images_scenes: parOrdre(sc.images_scenes) })),
      })),
    reseaux: parOrdre(verifier(reseaux, "liens_sociaux") as LigneReseau[]),
    seo: verifier(seo, "seo") as LigneSeo,
    textes: verifier(textes, "textes_sections") as LigneTexte[],
    apparence: verifier(apparence, "apparence") as LigneApparence,
    creations: parOrdre(verifier(creations, "creations") as LigneCreation[]),
    publicites: parOrdre(verifier(publicites, "publicites") as LignePublicite[]),
  };
}

// ---------- Outils de mise en forme ----------
/** Texte dans la langue demandée : ligne.titre_fr ou ligne.titre_en */
function tr<L extends Record<string, unknown>>(ligne: L, champ: string, langue: Langue) {
  return ligne[`${champ}_${langue}`];
}
const enChameau = (cle: string) => cle.replace(/_([a-z])/g, (_, l: string) => l.toUpperCase());

export type Textes = Record<string, string>;

/** Ajoute des valeurs (listes, booléens…) aux textes d'une section, sans perdre l'accès aux textes. */
const avec = <T extends object>(textes: Textes, extra: T): Textes & T => Object.assign({}, textes, extra);

/** Textes d'une section : cle « contact.titre_debut » → { titreDebut: "…" } (enfants directs seulement). */
function textesDe(contenu: Contenu, section: string, langue: Langue): Textes {
  const prefixe = `${section}.`;
  const resultat: Textes = {};
  for (const t of contenu.textes) {
    if (!t.cle.startsWith(prefixe)) continue;
    const reste = t.cle.slice(prefixe.length);
    if (reste.includes(".")) continue;
    resultat[enChameau(reste)] = langue === "fr" ? t.texte_fr : t.texte_en;
  }
  return resultat;
}

// ---------- Sections ----------
/**
 * Textes de l'interface modifiés dans l'Admin (module « Textes des sections ») :
 * clé « interface.navigation.a_propos » → { navigation: { aPropos: "…" } }. Les autres gardent leur valeur du code.
 */
export async function lireTextesInterface(langue: Langue): Promise<Record<string, Textes>> {
  const contenu = await lireContenu();
  const resultat: Record<string, Textes> = {};
  for (const t of contenu.textes) {
    const [prefixe, groupe, nom, ...reste] = t.cle.split(".");
    if (prefixe !== "interface" || !groupe || !nom || reste.length > 0) continue;
    (resultat[enChameau(groupe)] ??= {})[enChameau(nom)] = langue === "fr" ? t.texte_fr : t.texte_en;
  }
  return resultat;
}

/** Nom du fichier téléchargé : « CV-Prénom-NOM.pdf », sans accents ni espaces. */
function nomFichierCv(prenom: string, nom: string) {
  const propre = (s: string) =>
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  return `CV-${propre(prenom)}-${propre(nom.toUpperCase())}.pdf`;
}

export async function lireProfil(langue: Langue) {
  const { profil: p } = await lireContenu();
  return {
    prenom: p.prenom,
    nom: p.nom,
    nomLogo: p.nom_logo,
    logo: urlImage(p.logo_url), // image du logo (module « Apparence ») ; sinon logo en texte
    nomComplet: `${p.prenom} ${p.nom.toUpperCase()}`,
    email: p.email,
    whatsapp: p.whatsapp,
    // « ?download= » : le navigateur télécharge le PDF sous un nom lisible (ex. CV-Mame-Bousso-THIOUNE.pdf)
    cv: p.cv_url ? `${urlDocument(p.cv_url)}?download=${encodeURIComponent(nomFichierCv(p.prenom, p.nom))}` : undefined,
    localisation: tr(p, "localisation", langue) as string,
  };
}

export async function lireHero(langue: Langue) {
  const contenu = await lireContenu();
  const p = contenu.profil;
  return {
    photo: { src: urlImage(p.photo_url), detouree: p.photo_detouree },
    t: avec(textesDe(contenu, "hero", langue), {
      disponible: p.disponible,
      disponibilite: tr(p, "disponibilite", langue) as string,
      localisation: tr(p, "localisation", langue) as string,
      prenom: p.prenom,
      nom: p.nom,
      titre: tr(p, "titre", langue) as string,
      accroche: tr(p, "accroche", langue) as string,
      altPhoto: tr(p, "alt_photo", langue) as string,
      cartes: contenu.cartesHero.map((c) => ({
        icone: c.icone,
        surTitre: tr(c, "sur_titre", langue) as string,
        texte: tr(c, "texte", langue) as string,
      })),
    }),
  };
}

export async function lireAPropos(langue: Langue) {
  const contenu = await lireContenu();
  const p = contenu.profil;
  return {
    t: avec(textesDe(contenu, "apropos", langue), {
      paragraphes: (tr(p, "a_propos", langue) as string).split(/\n\s*\n/).filter(Boolean),
      langues: tr(p, "langues", langue) as string[],
      atouts: contenu.atouts.map((a) => ({ titre: tr(a, "titre", langue) as string, texte: tr(a, "texte", langue) as string })),
      interets: contenu.interets.map((i) => ({ icone: i.icone, texte: tr(i, "texte", langue) as string })),
    }),
    chiffres: contenu.chiffres.map((c) => ({
      valeur: c.valeur,
      suffixe: tr(c, "suffixe", langue) as string,
      libelle: tr(c, "libelle", langue) as string,
    })),
  };
}

export async function lireCompetences(langue: Langue) {
  const contenu = await lireContenu();
  return {
    t: avec(textesDe(contenu, "competences", langue), {
      categories: contenu.categories.map((c) => ({
        icone: c.icone,
        titre: tr(c, "titre", langue) as string,
        texte: tr(c, "texte", langue) as string,
        elements: contenu.competences.filter((x) => x.categorie_id === c.id).map((x) => tr(x, "nom", langue) as string),
      })),
    }),
    outils: contenu.competences.filter((x) => x.categorie_id === null).map((x) => tr(x, "nom", langue) as string),
  };
}

export async function lireProjets(langue: Langue) {
  const contenu = await lireContenu();
  return {
    t: textesDe(contenu, "projets", langue),
    // La base ne renvoie au public que les projets publiés (règle RLS)
    liste: contenu.projets.map((p) => ({
      slug: p.slug,
      annee: p.annee,
      image: urlImage(p.image_couverture_url),
      altImage: tr(p, "alt_couverture", langue) as string,
      lienDemo: p.lien_demo,
      lienCode: p.lien_code,
      titre: tr(p, "titre", langue) as string,
      categorie: tr(p, "categorie", langue) as string,
      descriptionCourte: tr(p, "description_courte", langue) as string,
      technologies: tr(p, "technologies", langue) as string[],
      role: tr(p, "role", langue) as string | null,
      contexte: tr(p, "contexte", langue) as string,
      etapes: tr(p, "etapes", langue) as string[],
      resultat: tr(p, "resultat", langue) as string | null,
      galerie: p.images_projets.map((i) => ({ src: urlImage(i.url) as string, alt: tr(i, "alt", langue) as string })),
    })),
  };
}

export async function lireParcours(langue: Langue) {
  const contenu = await lireContenu();
  return {
    t: textesDe(contenu, "parcours", langue),
    annees: contenu.annees.map((a) => ({
      annee: a.annee,
      titre: tr(a, "titre", langue) as string,
      scenes: a.scenes_parcours.map((s) => ({
        debut: s.date_debut,
        fin: s.date_fin,
        titre: tr(s, "titre", langue) as string,
        recit: tr(s, "recit", langue) as string,
        images: s.images_scenes.map((i) => ({ src: urlImage(i.url) as string, alt: tr(i, "alt", langue) as string })),
      })),
    })),
    elements: contenu.experiences.map((e) => ({
      type: e.type,
      organisation: e.organisation,
      lieu: e.lieu,
      debut: e.date_debut,
      fin: e.date_fin,
      intitule: tr(e, "intitule", langue) as string,
      description: tr(e, "description", langue) as string,
    })),
  };
}

export async function lireContact(langue: Langue) {
  const contenu = await lireContenu();
  return {
    t: textesDe(contenu, "contact", langue),
    erreurs: textesDe(contenu, "contact.erreurs", langue),
    reseaux: contenu.reseaux.map((r) => ({ reseau: r.reseau, url: r.url })),
  };
}

export async function lireReseaux() {
  return (await lireContenu()).reseaux.map((r) => ({ reseau: r.reseau, url: r.url }));
}

/** Couleurs, polices et bouton du mode sombre (module Admin « Apparence »). */
export async function lireApparence() {
  return (await lireContenu()).apparence;
}

export async function lireSeo(langue: Langue) {
  const { seo } = await lireContenu();
  return {
    titre: tr(seo, "titre_site", langue) as string,
    description: tr(seo, "description", langue) as string,
    image: urlImage(seo.image_partage_url),
  };
}

/** Section « Créations » : affiches, logos, brochures et supports (module Admin « Créations et publicités »). */
export async function lireCreations(langue: Langue) {
  const contenu = await lireContenu();
  return {
    t: textesDe(contenu, "creations", langue),
    liste: contenu.creations.map((c) => ({
      id: c.id,
      categorie: c.categorie,
      titre: tr(c, "titre", langue) as string,
      client: tr(c, "client", langue) as string,
      image: urlImage(c.image_url) as string,
    })),
  };
}

/** Section « Publicités » : vidéos publicitaires. */
export async function lirePublicites(langue: Langue) {
  const contenu = await lireContenu();
  return {
    t: textesDe(contenu, "publicites", langue),
    liste: contenu.publicites.map((p) => ({
      id: p.id,
      titre: tr(p, "titre", langue) as string,
      description: tr(p, "description", langue) as string,
      video: urlVideo(p.video_url) as string,
      apercu: urlImage(p.apercu_url),
      format: p.format,
    })),
  };
}

/** Textes de l'écran de chargement (nom du logo + petite ligne sous le nom). */
export async function lireChargement(langue: Langue) {
  const contenu = await lireContenu();
  return textesDe(contenu, "chargement", langue);
}
