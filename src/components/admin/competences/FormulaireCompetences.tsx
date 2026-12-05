"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerCompetences } from "@/app/admin/(protege)/competences/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, MessageErreurChamp, messageErreur } from "@/components/admin/Champs";
import { ListeEditable, nouvelleCle } from "@/components/admin/ListeEditable";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesCompetencesAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import {
  CHAMPS_CATEGORIE,
  CHAMPS_TITRES,
  ICONES_CATEGORIE,
  LIMITES_NOM_COMPETENCE,
  LIMITES_NOM_OUTIL,
  NOMBRES,
  validerCompetences,
} from "@/lib/validations/schema-competences";

const t = textesAdmin.competences;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const vide = { fr: "", en: "" };
// Quand les éléments d'une liste changent en base (après un enregistrement), la liste repart des données relues
const version = (elements: { cle: string }[]) => elements.map((e) => e.cle).join();

// Formulaire du module « Compétences » : titres, catégories (chacune avec sa liste de compétences) et outils.
// Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireCompetences({ donnees }: { donnees: DonneesCompetencesAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerCompetences, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());
  const formulaire = useRef<HTMLFormElement>(null);

  // Erreurs affichées : celles du navigateur, sinon celles du serveur ; une erreur disparaît dès que le champ est modifié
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

  // Envoi « à la main » : React ne vide pas le formulaire, la saisie reste en place même en cas d'erreur
  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerCompetences(donneesFormulaire);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(trouvees)[0]}"]`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(donneesFormulaire));
  };

  const bilingue = (base: string, libelle: string, valeurs: { fr: string; en: string }, max: number, multiligne = false) => (
    <ChampBilingue
      base={base}
      libelle={libelle}
      valeurs={valeurs}
      max={max}
      erreurs={erreurs}
      multiligne={multiligne}
      onModification={effacer}
    />
  );

  // Erreurs trouvées dans le navigateur : message tant qu'il en reste ; sinon, réponse du serveur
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
      <BlocFormulaire titre={t.titres.titre} id="bloc-titres">
        {bilingue("sur_titre", t.titres.surTitre, donnees.titres.sur_titre, CHAMPS_TITRES.sur_titre[1])}
        {bilingue("titre_debut", t.titres.titreDebut, donnees.titres.titre_debut, CHAMPS_TITRES.titre_debut[1])}
        {bilingue("titre_mot_cle", t.titres.titreMotCle, donnees.titres.titre_mot_cle, CHAMPS_TITRES.titre_mot_cle[1])}
        {bilingue("introduction", t.titres.introduction, donnees.titres.introduction, CHAMPS_TITRES.introduction[1], true)}
      </BlocFormulaire>

      <BlocFormulaire titre={t.categories.titre} id="bloc-categories">
        <p className="-mt-2 text-petit text-muted-foreground">{t.categories.aide}</p>
        <ListeEditable
          key={version(donnees.categories)}
          nom="categorie"
          min={NOMBRES.categorie.min}
          max={NOMBRES.categorie.max}
          initiaux={donnees.categories}
          libelleElement={t.categories.element}
          libelleAjouter={t.categories.ajouter}
          onChangement={() => apresChangement("categorie")}
          // Une nouvelle catégorie commence avec une compétence vide (il en faut au moins une)
          nouveau={(cle) => ({
            cle,
            icone: ICONES_CATEGORIE[0] as string,
            titre: vide,
            texte: vide,
            competences: [{ cle: nouvelleCle(), nom: vide }],
          })}
          rendu={(c) => {
            const icone = `categorie_${c.cle}_icone`;
            return (
              <>
                <div className="flex max-w-80 flex-col gap-2">
                  <Label htmlFor={`champ-${icone}`} className="text-petit font-bold">
                    {t.categories.icone}
                  </Label>
                  <select
                    id={`champ-${icone}`}
                    name={icone}
                    defaultValue={c.icone}
                    aria-invalid={erreurs[icone] ? true : undefined}
                    className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {ICONES_CATEGORIE.map((i) => (
                      <option key={i} value={i}>
                        {t.categories.icones[i]}
                      </option>
                    ))}
                  </select>
                  <MessageErreurChamp id={`champ-${icone}-erreur`} code={erreurs[icone]} />
                </div>
                {bilingue(`categorie_${c.cle}_titre`, t.categories.titreCategorie, c.titre, CHAMPS_CATEGORIE.titre[1])}
                {bilingue(`categorie_${c.cle}_texte`, t.categories.texte, c.texte, CHAMPS_CATEGORIE.texte[1])}

                {/* Liste rangée dans la catégorie : ses compétences */}
                <fieldset className="flex flex-col gap-3 pt-2">
                  <legend className="pb-3 font-bold">{t.competences.titre}</legend>
                  <ListeEditable
                    key={version(c.competences)}
                    compacte
                    nom={`categorie_${c.cle}_competence`}
                    min={NOMBRES.competence.min}
                    max={NOMBRES.competence.max}
                    initiaux={c.competences}
                    libelleElement={t.competences.element}
                    libelleAjouter={t.competences.ajouter}
                    onChangement={() => apresChangement(`categorie_${c.cle}_competence`)}
                    nouveau={(cle) => ({ cle, nom: vide })}
                    rendu={(k) => bilingue(`competence_${k.cle}_nom`, t.competences.nom, k.nom, LIMITES_NOM_COMPETENCE[1])}
                  />
                </fieldset>
              </>
            );
          }}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.outils.titre} id="bloc-outils">
        <p className="-mt-2 text-petit text-muted-foreground">{t.outils.aide}</p>
        {bilingue("outils_titre", t.outils.titreBloc, donnees.titres.outils_titre, CHAMPS_TITRES.outils_titre[1])}
        <ListeEditable
          key={version(donnees.outils)}
          compacte
          nom="outil"
          min={NOMBRES.outil.min}
          max={NOMBRES.outil.max}
          initiaux={donnees.outils}
          libelleElement={t.outils.element}
          libelleAjouter={t.outils.ajouter}
          onChangement={() => apresChangement("outil")}
          nouveau={(cle) => ({ cle, nom: vide })}
          rendu={(o) => bilingue(`outil_${o.cle}_nom`, t.outils.nom, o.nom, LIMITES_NOM_OUTIL[1])}
        />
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
