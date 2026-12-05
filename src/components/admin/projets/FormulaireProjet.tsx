"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save, Wand2 } from "lucide-react";
import { enregistrerProjet } from "@/app/admin/(protege)/projets/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, CaseACocher, ChampBilingue, ChampTexte, messageErreur } from "@/components/admin/Champs";
import { ListeEditable } from "@/components/admin/ListeEditable";
import { ChampImage } from "@/components/admin/projets/ChampImage";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesProjetAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import {
  CHAMPS_PROJET,
  LIMITE_LIEN,
  LIMITES_ALT_IMAGE,
  LIMITES_ETAPE,
  LIMITES_SLUG,
  LIMITES_TECHNOLOGIE,
  NOMBRES,
  slugDepuis,
  validerProjet,
} from "@/lib/validations/schema-projet";

const t = textesAdmin.projets.fiche;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const vide = { fr: "", en: "" };
// Quand les éléments d'une liste changent en base (après un enregistrement), la liste repart des données relues
const version = (elements: { cle: string }[]) => elements.map((e) => e.cle).join();

// Fiche d'un projet (création ou modification) : publication, carte, page de détail, technologies,
// liens, image de couverture et galerie. Vérifiée dans le navigateur, puis revérifiée sur le serveur.
export function FormulaireProjet({ projet }: { projet: DonneesProjetAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerProjet, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());
  const formulaire = useRef<HTMLFormElement>(null);

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  // Après un changement dans une liste : les erreurs des champs qui n'existent plus (élément retiré) sont effacées
  const apresChangement = (liste: string) => {
    effacer(`${liste}_liste`);
    requestAnimationFrame(() => {
      for (const nom of Object.keys(toutes)) {
        if (!nom.endsWith("_liste") && !formulaire.current?.querySelector(`[name="${nom}"]`)) effacer(nom);
      }
    });
  };

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donnees = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerProjet(donnees);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      // Le curseur va sur le premier champ en erreur (pour une image : son bouton « Choisir »)
      const premier = Object.keys(trouvees)[0];
      e.currentTarget.querySelector<HTMLElement>(`[name="${premier}"]:not([type=hidden]), #champ-${premier}`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(donnees));
  };

  // Propose l'adresse à partir du titre français
  const proposerSlug = () => {
    const f = formulaire.current;
    const titre = f?.querySelector<HTMLInputElement>('[name="titre_fr"]')?.value ?? "";
    const champ = f?.querySelector<HTMLInputElement>('[name="slug"]');
    if (!champ) return;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(champ, slugDepuis(titre));
    champ.dispatchEvent(new Event("input", { bubbles: true }));
    champ.focus();
  };

  const bilingue = (
    nom: keyof typeof CHAMPS_PROJET,
    libelle: string,
    options: { multiligne?: boolean; aide?: string; lignes?: number } = {},
  ) => (
    <ChampBilingue
      base={nom}
      libelle={libelle}
      valeurs={projet.textes[nom]}
      max={CHAMPS_PROJET[nom][1]}
      erreurs={erreurs}
      onModification={effacer}
      {...options}
    />
  );

  const message = erreursNavigateur
    ? Object.keys(erreurs).length > 0
      ? { type: "erreur" as const, texte: messageErreur("invalide") }
      : null
    : etat.statut === "erreur"
      ? { type: "erreur" as const, texte: messageErreur(etat.code ?? "inconnue") }
      : etat.statut === "succes"
        ? { type: "succes" as const, texte: tf.succes }
        : null;

  return (
    <form ref={formulaire} onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <input type="hidden" name="id" value={projet.id ?? ""} />

      <BlocFormulaire titre={t.publication.titre} id="bloc-publication">
        <CaseACocher nom="publie" libelle={t.publication.publie} aide={t.publication.aide} coche={projet.publie} />
      </BlocFormulaire>

      <BlocFormulaire titre={t.identite.titre} id="bloc-identite">
        {bilingue("titre", t.identite.titreProjet)}
        {bilingue("categorie", t.identite.categorie)}
        {bilingue("description_courte", t.identite.description, { multiligne: true, aide: t.identite.aideDescription })}
        <div className="grid gap-4 md:grid-cols-[1fr_12rem]">
          <div className="flex flex-col gap-2">
            <ChampTexte
              nom="slug"
              libelle={t.identite.slug}
              valeur={projet.slug}
              max={LIMITES_SLUG[1]}
              erreur={erreurs.slug}
              aide={t.identite.aideSlug}
              onModification={effacer}
            />
            <div>
              <Button type="button" variant="ghost" size="sm" onClick={proposerSlug}>
                <Wand2 aria-hidden />
                {t.identite.proposer}
              </Button>
            </div>
          </div>
          <ChampTexte
            nom="annee"
            libelle={t.identite.annee}
            valeur={projet.annee}
            max={4}
            erreur={erreurs.annee}
            onModification={effacer}
          />
        </div>
      </BlocFormulaire>

      <BlocFormulaire titre={t.couverture.titre} id="bloc-couverture">
        <p className="-mt-2 text-petit text-muted-foreground">{t.couverture.aide}</p>
        <ChampImage
          nom="image_couverture"
          libelle={t.image.actuelle}
          valeur={projet.couverture}
          alt={projet.textes.alt_couverture.fr}
          erreur={erreurs.image_couverture}
          retirable
          onModification={effacer}
        />
        {bilingue("alt_couverture", t.couverture.alt, { multiligne: true })}
      </BlocFormulaire>

      <BlocFormulaire titre={t.detail.titre} id="bloc-detail">
        {bilingue("role", t.detail.role)}
        {bilingue("contexte", t.detail.contexte, { multiligne: true, lignes: 6 })}
        <fieldset className="flex flex-col gap-3">
          <legend className="pb-3 font-bold">{t.detail.etapes}</legend>
          <ListeEditable
            key={version(projet.etapes)}
            nom="etape"
            min={NOMBRES.etape.min}
            max={NOMBRES.etape.max}
            initiaux={projet.etapes}
            libelleElement={t.detail.etape}
            libelleAjouter={t.detail.ajouterEtape}
            onChangement={() => apresChangement("etape")}
            nouveau={(cle) => ({ cle, valeurs: vide })}
            rendu={(e) => (
              <ChampBilingue
                base={`etape_${e.cle}_texte`}
                libelle={t.detail.texteEtape}
                valeurs={e.valeurs}
                max={LIMITES_ETAPE[1]}
                erreurs={erreurs}
                multiligne
                onModification={effacer}
              />
            )}
          />
        </fieldset>
        {bilingue("resultat", t.detail.resultat, { multiligne: true })}
      </BlocFormulaire>

      <BlocFormulaire titre={t.galerie.titre} id="bloc-galerie">
        <p className="-mt-2 text-petit text-muted-foreground">{t.galerie.aide}</p>
        <ListeEditable
          key={version(projet.images)}
          nom="image"
          min={NOMBRES.image.min}
          max={NOMBRES.image.max}
          initiaux={projet.images}
          libelleElement={t.galerie.element}
          libelleAjouter={t.galerie.ajouter}
          onChangement={() => apresChangement("image")}
          nouveau={(cle) => ({ cle, url: "", alt: vide })}
          rendu={(img) => (
            <>
              <ChampImage
                nom={`image_${img.cle}_url`}
                libelle={t.image.actuelle}
                valeur={img.url}
                alt={img.alt.fr}
                erreur={erreurs[`image_${img.cle}_url`]}
                onModification={effacer}
              />
              <ChampBilingue
                base={`image_${img.cle}_alt`}
                libelle={t.galerie.alt}
                valeurs={img.alt}
                max={LIMITES_ALT_IMAGE[1]}
                erreurs={erreurs}
                onModification={effacer}
              />
            </>
          )}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.technologies.titre} id="bloc-technologies">
        <ListeEditable
          key={version(projet.technologies)}
          compacte
          nom="technologie"
          min={NOMBRES.technologie.min}
          max={NOMBRES.technologie.max}
          initiaux={projet.technologies}
          libelleElement={t.technologies.element}
          libelleAjouter={t.technologies.ajouter}
          onChangement={() => apresChangement("technologie")}
          nouveau={(cle) => ({ cle, valeurs: vide })}
          rendu={(e) => (
            <ChampBilingue
              base={`technologie_${e.cle}_nom`}
              libelle={t.technologies.nom}
              valeurs={e.valeurs}
              max={LIMITES_TECHNOLOGIE[1]}
              erreurs={erreurs}
              onModification={effacer}
            />
          )}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.liens.titre} id="bloc-liens">
        <div className="grid gap-4 md:grid-cols-2">
          <ChampTexte
            nom="lien_demo"
            libelle={t.liens.demo}
            valeur={projet.lien_demo}
            max={LIMITE_LIEN}
            erreur={erreurs.lien_demo}
            aide={t.liens.aide}
            onModification={effacer}
          />
          <ChampTexte
            nom="lien_code"
            libelle={t.liens.code}
            valeur={projet.lien_code}
            max={LIMITE_LIEN}
            erreur={erreurs.lien_code}
            aide={t.liens.aide}
            onModification={effacer}
          />
        </div>
      </BlocFormulaire>

      {/* Barre d'enregistrement toujours visible en bas de l'écran */}
      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-full border bg-background/90 py-2 pr-2 pl-6 shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--encre),transparent_60%)] backdrop-blur-md">
        <p
          role="status"
          aria-live="polite"
          key={etat.horodatage}
          className={`flex items-center gap-1.5 text-petit font-medium ${message?.type === "erreur" ? "text-erreur" : "text-foreground"}`}
        >
          {message?.type === "erreur" && <CircleAlert className="size-4 shrink-0" aria-hidden />}
          {/* Vert du thème sur l'icône seulement : trop clair pour un petit texte (contraste < 4,5:1) */}
          {message?.type === "succes" && <CircleCheck className="size-4 shrink-0 text-succes" aria-hidden />}
          {message?.texte}
        </p>
        <Button type="submit" disabled={enCours} className="ml-auto">
          {enCours ? <LoaderCircle className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {enCours ? tf.enregistrement : tf.enregistrer}
        </Button>
      </div>
    </form>
  );
}
