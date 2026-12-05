// Génère supabase/donnees-initiales.sql à partir des contenus temporaires (src/lib/donnees-temporaires.ts).
// Usage (une seule fois, étape 9) : node supabase/generer-donnees-initiales.cjs
// Le fichier SQL produit se colle dans Supabase > SQL Editor. Les chemins d'images sont relatifs
// au bucket « images » (ex. parcours/2025-1.webp).
/* eslint-disable @typescript-eslint/no-require-imports -- script Node autonome, lancé une seule fois */
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "..", "src", "lib", "donnees-temporaires.ts"), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const mod = { exports: {} };
new Function("module", "exports", js)(mod, mod.exports);
const D = mod.exports;

// --- Outils d'écriture SQL ---
const q = (v) => {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return String(v);
  if (Array.isArray(v)) return v.length ? `array[${v.map(q).join(", ")}]` : "'{}'::text[]";
  return `'${String(v).replace(/'/g, "''")}'`;
};
const lignes = [];
const inserer = (table, objet) => {
  const cles = Object.keys(objet);
  lignes.push(`insert into public.${table} (${cles.join(", ")}) values (${cles.map((c) => q(objet[c])).join(", ")});`);
};
// Chemin d'image relatif au bucket : « /temporaire/parcours/x.webp » → « parcours/x.webp »
const chemin = (src) => (src ? src.replace(/^\/temporaire\//, "").replace(/^portrait-studio/, "profil/portrait-studio") : null);
const serpent = (cle) => cle.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`);

lignes.push("-- =====================================================================");
lignes.push("-- Données initiales (étape 9) — générées par supabase/generer-donnees-initiales.cjs");
lignes.push("-- À exécuter UNE fois, après les migrations 1 à 3 (SQL Editor > Run).");
lignes.push("-- =====================================================================");
lignes.push("begin;");

// --- Profil ---
const h = D.heroTemporaire, a = D.aproposTemporaire, p = D.profilTemporaire;
inserer("profil", {
  prenom: h.fr.prenom,
  nom: h.fr.nom,
  nom_logo: p.nomLogo,
  titre_fr: h.fr.titre, titre_en: h.en.titre,
  accroche_fr: h.fr.accroche, accroche_en: h.en.accroche,
  disponible: true,
  disponibilite_fr: h.fr.disponibilite, disponibilite_en: h.en.disponibilite,
  localisation_fr: h.fr.localisation, localisation_en: h.en.localisation,
  photo_url: chemin(h.photo.src),
  photo_detouree: h.photo.detouree,
  alt_photo_fr: h.fr.altPhoto, alt_photo_en: h.en.altPhoto,
  a_propos_fr: a.fr.paragraphes.join("\n\n"), a_propos_en: a.en.paragraphes.join("\n\n"),
  langues_fr: [...a.fr.langues], langues_en: [...a.en.langues],
  email: p.email,
  whatsapp: p.whatsapp,
});
h.fr.cartes.forEach((c, i) =>
  inserer("cartes_hero", { icone: c.icone, sur_titre_fr: c.surTitre, sur_titre_en: h.en.cartes[i].surTitre, texte_fr: c.texte, texte_en: h.en.cartes[i].texte, ordre: i + 1 })
);

// --- À propos ---
a.chiffres.forEach((c, i) =>
  inserer("chiffres_cles", { valeur: c.valeur, suffixe_fr: c.fr.suffixe, suffixe_en: c.en.suffixe, libelle_fr: c.fr.libelle, libelle_en: c.en.libelle, ordre: i + 1 })
);
a.fr.atouts.forEach((x, i) =>
  inserer("atouts", { titre_fr: x.titre, titre_en: a.en.atouts[i].titre, texte_fr: x.texte, texte_en: a.en.atouts[i].texte, ordre: i + 1 })
);
a.fr.interets.forEach((x, i) => inserer("centres_interet", { icone: x.icone, texte_fr: x.texte, texte_en: a.en.interets[i].texte, ordre: i + 1 }));

// --- Compétences (catégories puis compétences reliées par l'ordre de la catégorie) ---
const c = D.competencesTemporaires;
c.fr.categories.forEach((cat, i) => {
  const en = c.en.categories[i];
  inserer("categories_competences", { icone: cat.icone, titre_fr: cat.titre, titre_en: en.titre, texte_fr: cat.texte, texte_en: en.texte, ordre: i + 1 });
  cat.elements.forEach((e, j) =>
    lignes.push(
      `insert into public.competences (categorie_id, nom_fr, nom_en, ordre) select id, ${q(e)}, ${q(en.elements[j])}, ${j + 1} from public.categories_competences where ordre = ${i + 1};`
    )
  );
});
c.outils.forEach((o, i) => inserer("competences", { categorie_id: null, nom_fr: o, nom_en: o, ordre: i + 1 }));

// --- Projets + galerie ---
D.projetsTemporaires.liste.forEach((pr, i) => {
  inserer("projets", {
    slug: pr.slug,
    titre_fr: pr.fr.titre, titre_en: pr.en.titre,
    categorie_fr: pr.fr.categorie, categorie_en: pr.en.categorie,
    description_courte_fr: pr.fr.descriptionCourte, description_courte_en: pr.en.descriptionCourte,
    contexte_fr: pr.fr.contexte, contexte_en: pr.en.contexte,
    etapes_fr: [...pr.fr.etapes], etapes_en: [...pr.en.etapes],
    resultat_fr: pr.fr.resultat, resultat_en: pr.en.resultat,
    role_fr: pr.fr.role, role_en: pr.en.role,
    annee: pr.annee,
    technologies_fr: [...pr.fr.technologies], technologies_en: [...pr.en.technologies],
    image_couverture_url: chemin(pr.image),
    alt_couverture_fr: pr.fr.altImage, alt_couverture_en: pr.en.altImage,
    lien_demo: pr.lienDemo, lien_code: pr.lienCode,
    publie: true,
    mis_en_avant: true,
    ordre: i + 1,
  });
  pr.galerie.forEach((src, j) =>
    lignes.push(
      `insert into public.images_projets (projet_id, url, alt_fr, alt_en, ordre) select id, ${q(chemin(src))}, ${q(pr.fr.altGalerie[j])}, ${q(pr.en.altGalerie[j])}, ${j + 1} from public.projets where slug = ${q(pr.slug)};`
    )
  );
});

// --- Parcours : expériences / formations, années, scènes, photos ---
const pa = D.parcoursTemporaire;
pa.elements.forEach((e, i) =>
  inserer("experiences", {
    type: e.type, intitule_fr: e.fr.intitule, intitule_en: e.en.intitule,
    organisation: e.organisation, lieu: e.lieu, date_debut: e.debut, date_fin: e.fin,
    description_fr: e.fr.description, description_en: e.en.description, ordre: i + 1,
  })
);
pa.annees.forEach((an) => {
  inserer("annees_parcours", { annee: an.annee, titre_fr: an.fr.titre, titre_en: an.en.titre });
  an.scenes.forEach((s, j) => {
    lignes.push(
      `insert into public.scenes_parcours (annee_id, date_debut, date_fin, titre_fr, titre_en, recit_fr, recit_en, ordre) select id, ${q(s.debut)}, ${q(s.fin)}, ${q(s.fr.titre)}, ${q(s.en.titre)}, ${q(s.fr.recit)}, ${q(s.en.recit)}, ${j + 1} from public.annees_parcours where annee = ${q(an.annee)};`
    );
    s.images.forEach((src, k) =>
      lignes.push(
        `insert into public.images_scenes (scene_id, url, alt_fr, alt_en, ordre) select s.id, ${q(chemin(src))}, ${q(s.fr.altImages[k])}, ${q(s.en.altImages[k])}, ${k + 1} from public.scenes_parcours s join public.annees_parcours a on a.id = s.annee_id where a.annee = ${q(an.annee)} and s.ordre = ${j + 1};`
      )
    );
  });
});

// --- Réseaux ---
D.reseauxTemporaires.forEach((r, i) => inserer("liens_sociaux", { reseau: r.reseau, url: r.url, ordre: i + 1 }));

// --- Apparence et SEO (valeurs actuelles du site) ---
inserer("apparence", { id: 1 });
inserer("seo", {
  titre_site_fr: "Mame Bousso THIOUNE — Portfolio",
  titre_site_en: "Mame Bousso THIOUNE — Portfolio",
  description_fr: "Chargée de projet & coordination · Référente Digital",
  description_en: "Project & Coordination Officer · Digital Lead",
});

// --- Textes des sections (titres, boutons, libellés) ---
// Seules les valeurs « texte simple » des blocs fr/en vont ici ; les listes ont leurs propres tables.
const textes = (section, fr, en, exclus = []) => {
  for (const cle of Object.keys(fr)) {
    if (exclus.includes(cle)) continue;
    const vfr = fr[cle], ven = en[cle];
    if (typeof vfr === "string") inserer("textes_sections", { cle: `${section}.${serpent(cle)}`, texte_fr: vfr, texte_en: ven });
    else if (vfr && !Array.isArray(vfr) && typeof vfr === "object") textes(`${section}.${serpent(cle)}`, vfr, ven);
  }
};
textes("hero", h.fr, h.en, ["disponibilite", "localisation", "prenom", "nom", "titre", "accroche", "altPhoto"]);
textes("apropos", a.fr, a.en);
textes("competences", c.fr, c.en);
textes("projets", D.projetsTemporaires.fr, D.projetsTemporaires.en);
textes("parcours", pa.fr, pa.en);
textes("contact", D.contactTemporaire.fr, D.contactTemporaire.en);

lignes.push("commit;");
const sortie = path.join(__dirname, "donnees-initiales.sql");
fs.writeFileSync(sortie, lignes.join("\n") + "\n", "utf8");
console.log(`${lignes.length - 6} instructions écrites dans ${sortie}`);
