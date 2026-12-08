import { z } from "zod";
import en from "@/i18n/dictionnaires/en.json";
import fr from "@/i18n/dictionnaires/fr.json";
import type { Erreurs } from "@/lib/validations/schema-profil";

// Règles du module « Textes des sections », partagées par le formulaire (navigateur) et la Server Action (serveur).
// Ce module rassemble les petits textes qui ne sont modifiables dans aucun autre module :
//  - textes déjà en base (table `textes_sections`) : formulaire de contact, salle de cinéma, sections Créations
//    et Publicités, écran de chargement ;
//  - textes de l'interface (menu, pied de page, pages projet, page 404) : leur valeur par défaut est écrite
//    dans src/i18n/dictionnaires/fr.json et en.json ; une version modifiée est enregistrée en base sous la clé
//    « interface.<groupe>.<nom> » et remplace la valeur par défaut sur le site.

export const LIMITE_TEXTE = 300;

const serpent = (nom: string) => nom.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`);

/** Clés de l'interface, déduites du dictionnaire français (ex. navigation.aPropos → interface.navigation.a_propos). */
const clesInterface = (groupe: keyof typeof fr) => Object.keys(fr[groupe]).map((nom) => `interface.${serpent(groupe)}.${serpent(nom)}`);

/** Groupes affichés dans l'Admin, dans l'ordre de la page. */
export const GROUPES_TEXTES = [
  {
    id: "contact_formulaire",
    cles: [
      "contact.titre_formulaire",
      "contact.nom",
      "contact.exemple_nom",
      "contact.email",
      "contact.exemple_email",
      "contact.message",
      "contact.exemple_message",
      "contact.obligatoire",
      "contact.bouton",
      "contact.envoi",
      "contact.succes",
      "contact.piege",
    ],
  },
  {
    id: "contact_erreurs",
    cles: [
      "contact.erreurs.nom_court",
      "contact.erreurs.nom_long",
      "contact.erreurs.email_invalide",
      "contact.erreurs.message_court",
      "contact.erreurs.message_long",
      "contact.erreurs.invalide",
      "contact.erreurs.trop_rapide",
      "contact.erreurs.trop_d_envois",
      "contact.erreurs.inconnue",
    ],
  },
  {
    id: "parcours_salle",
    cles: [
      "parcours.bouton_entrer",
      "parcours.billet_seance",
      "parcours.billet_debut",
      "parcours.billet_chapitres",
      "parcours.billet_fin",
      "parcours.titre_page",
      "parcours.sous_titre_page",
      "parcours.presente",
      "parcours.al_affiche",
      "parcours.passer_intro",
      "parcours.chapitre",
      "parcours.details_annee",
      "parcours.moments",
      "parcours.etapes",
      "parcours.en_cours",
      "parcours.aujourdhui",
      "parcours.lecture",
      "parcours.pause",
      "parcours.precedent",
      "parcours.suivant",
      "parcours.pellicule",
      "parcours.son",
      "parcours.activer_son",
      "parcours.couper_son",
      "parcours.fin",
      "parcours.fin_texte",
      "parcours.bouton_contact",
      "parcours.bouton_retour",
    ],
  },
  {
    id: "creations_section",
    cles: [
      "creations.sur_titre",
      "creations.titre_debut",
      "creations.titre_mot_cle",
      "creations.introduction",
      "creations.filtre_affiches",
      "creations.filtre_logos",
      "creations.filtre_brochures",
      "creations.filtres",
      "creations.visuels",
      "creations.ouvrir",
      "creations.refermer",
      "creations.agrandir",
      "creations.fermer",
      "creations.precedente",
      "creations.suivante",
    ],
  },
  {
    id: "publicites_section",
    cles: [
      "publicites.sur_titre",
      "publicites.titre_debut",
      "publicites.titre_mot_cle",
      "publicites.introduction",
      "publicites.lire",
      "publicites.fermer",
      "publicites.pause",
      "publicites.reprendre",
      "publicites.agrandir",
    ],
  },
  { id: "chargement", cles: ["chargement.sous_titre", "chargement.texte"] },
  { id: "interface_navigation", cles: clesInterface("navigation") },
  { id: "interface_pied_de_page", cles: clesInterface("piedDePage") },
  { id: "interface_projets", cles: clesInterface("projets") },
  { id: "interface_introuvable", cles: clesInterface("introuvable") },
  { id: "interface_badge", cles: clesInterface("badge") },
] as const;

export const TOUTES_LES_CLES: string[] = GROUPES_TEXTES.flatMap((g) => [...g.cles]);

const chameau = (nom: string) => nom.replace(/_([a-z])/g, (_, l: string) => l.toUpperCase());

/** Valeur écrite dans le code (fr.json / en.json) pour une clé « interface.… » ; null pour les autres clés. */
export function valeurParDefaut(cle: string): { fr: string; en: string } | null {
  const [prefixe, groupe, nom] = cle.split(".");
  if (prefixe !== "interface" || !groupe || !nom) return null;
  const lireDans = (d: Record<string, Record<string, string>>) => d[chameau(groupe)]?.[chameau(nom)];
  const valeurFr = lireDans(fr);
  const valeurEn = lireDans(en);
  return valeurFr === undefined || valeurEn === undefined ? null : { fr: valeurFr, en: valeurEn };
}

/** Nom d'un champ du formulaire pour une clé (les points ne sont pas pratiques dans un nom de champ). */
export const nomChamp = (cle: string) => cle.replaceAll(".", "-");

const regle = z.string().trim().min(1, "obligatoire").max(LIMITE_TEXTE, `tropLong:${LIMITE_TEXTE}`);

export function validerTextes(f: FormData) {
  const erreurs: Erreurs = {};
  const lire = (nom: string) => String(f.get(nom) ?? "");
  const verifier = (nom: string) => {
    const r = regle.safeParse(lire(nom));
    if (r.success) return r.data;
    erreurs[nom] = r.error.issues[0]?.message ?? "invalide";
    return "";
  };

  const textes = TOUTES_LES_CLES.map((cle) => ({
    cle,
    texte_fr: verifier(`${nomChamp(cle)}_fr`),
    texte_en: verifier(`${nomChamp(cle)}_en`),
  }));

  if (Object.keys(erreurs).length > 0) return { donnees: null, erreurs };
  return { donnees: { textes }, erreurs: null };
}
