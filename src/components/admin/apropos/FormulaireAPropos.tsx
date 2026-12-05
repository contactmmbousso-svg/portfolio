"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerAPropos } from "@/app/admin/(protege)/a-propos/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, MessageErreurChamp, messageErreur } from "@/components/admin/Champs";
import { ListeEditable } from "@/components/admin/ListeEditable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesAProposAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import {
  CHAMPS_TITRES,
  ICONES_INTERET,
  LIMITES_PRESENTATION,
  LISTES,
  VALEUR_MAX_CHIFFRE,
  validerAPropos,
  type NomListe,
} from "@/lib/validations/schema-apropos";

const t = textesAdmin.apropos;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const vide = { fr: "", en: "" };
// Quand les éléments d’une liste changent en base (après un enregistrement), la liste repart des données relues
const version = (elements: { cle: string }[]) => elements.map((e) => e.cle).join();

// Formulaire du module « À propos » : titres, présentation, puis quatre listes modifiables
// (chiffres clés, atouts, langues, centres d'intérêt). Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireAPropos({ donnees }: { donnees: DonneesAProposAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerAPropos, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());

  // Erreurs affichées : celles du navigateur, sinon celles du serveur ; une erreur disparaît dès que le champ est modifié
  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  // Envoi « à la main » : React ne vide pas le formulaire, la saisie reste en place même en cas d'erreur
  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerAPropos(formulaire);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(trouvees)[0]}"]`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(formulaire));
  };

  const titre = (nom: keyof typeof CHAMPS_TITRES, libelle: string, aide?: string) => (
    <ChampBilingue
      base={nom}
      libelle={libelle}
      valeurs={donnees.titres[nom]}
      max={CHAMPS_TITRES[nom][1]}
      erreurs={erreurs}
      aide={aide}
      onModification={effacer}
    />
  );

  // Les champs FR/EN d'un élément de liste (nommés <liste>_<cle>_<champ>_<fr|en>)
  const champsListe = <L extends NomListe>(
    liste: L,
    cle: string,
    champ: keyof (typeof LISTES)[L]["champs"] & string,
    libelle: string,
    valeurs: { fr: string; en: string },
    options: { aide?: string; multiligne?: boolean } = {}
  ) => (
    <ChampBilingue
      key={champ}
      base={`${liste}_${cle}_${champ}`}
      libelle={libelle}
      valeurs={valeurs}
      max={(LISTES[liste].champs as Record<string, readonly [number, number]>)[champ][1]}
      erreurs={erreurs}
      onModification={effacer}
      {...options}
    />
  );

  // Retirer un élément efface aussi ses erreurs (ses champs n’existent plus)
  const proprietesListe = (liste: NomListe) => ({
    nom: liste,
    min: LISTES[liste].min,
    max: LISTES[liste].max,
    onChangement: (cleRetiree?: string) => {
      effacer(`${liste}_liste`);
      if (cleRetiree) Object.keys(toutes).filter((nom) => nom.startsWith(`${liste}_${cleRetiree}_`)).forEach(effacer);
    },
  });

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
    <form onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <BlocFormulaire titre={t.titres.titre} id="bloc-titres">
        {titre("sur_titre", t.titres.surTitre)}
        {titre("titre_debut", t.titres.titreDebut)}
        {titre("titre_mot_cle", t.titres.titreMotCle, t.titres.aideMotCle)}
      </BlocFormulaire>

      <BlocFormulaire titre={t.presentation.titre} id="bloc-presentation">
        <ChampBilingue
          base="a_propos"
          libelle={t.presentation.texte}
          valeurs={donnees.presentation}
          max={LIMITES_PRESENTATION[1]}
          erreurs={erreurs}
          aide={t.presentation.aide}
          multiligne
          lignes={8}
          onModification={effacer}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.chiffres.titre} id="bloc-chiffres">
        <p className="-mt-2 text-petit text-muted-foreground">{t.chiffres.aide}</p>
        <ListeEditable
          key={version(donnees.chiffres)}
          {...proprietesListe("chiffre")}
          initiaux={donnees.chiffres}
          libelleElement={t.chiffres.element}
          libelleAjouter={t.chiffres.ajouter}
          nouveau={(cle) => ({ cle, valeur: "", champs: { suffixe: vide, libelle: vide } })}
          rendu={(c) => {
            const nom = `chiffre_${c.cle}_valeur`;
            return (
              <>
                <div className="flex max-w-48 flex-col gap-2">
                  <Label htmlFor={`champ-${nom}`} className="text-petit font-bold">
                    {t.chiffres.valeur}
                  </Label>
                  <Input
                    id={`champ-${nom}`}
                    name={nom}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={VALEUR_MAX_CHIFFRE}
                    step={1}
                    defaultValue={c.valeur}
                    aria-invalid={erreurs[nom] ? true : undefined}
                    aria-describedby={erreurs[nom] ? `champ-${nom}-erreur` : undefined}
                    onChange={() => effacer(nom)}
                  />
                  <MessageErreurChamp id={`champ-${nom}-erreur`} code={erreurs[nom]} />
                </div>
                {champsListe("chiffre", c.cle, "suffixe", t.chiffres.suffixe, c.champs.suffixe, { aide: t.chiffres.aideSuffixe })}
                {champsListe("chiffre", c.cle, "libelle", t.chiffres.libelle, c.champs.libelle)}
              </>
            );
          }}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.atouts.titre} id="bloc-atouts">
        {titre("atouts_titre", t.atouts.titreBloc)}
        <ListeEditable
          key={version(donnees.atouts)}
          {...proprietesListe("atout")}
          initiaux={donnees.atouts}
          libelleElement={t.atouts.element}
          libelleAjouter={t.atouts.ajouter}
          nouveau={(cle) => ({ cle, champs: { titre: vide, texte: vide } })}
          rendu={(a) => (
            <>
              {champsListe("atout", a.cle, "titre", t.atouts.titreAtout, a.champs.titre)}
              {champsListe("atout", a.cle, "texte", t.atouts.texte, a.champs.texte, { multiligne: true })}
            </>
          )}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.langues.titre} id="bloc-langues">
        {titre("langues_titre", t.langues.titreBloc)}
        <ListeEditable
          key={version(donnees.langues)}
          {...proprietesListe("langue")}
          initiaux={donnees.langues}
          libelleElement={t.langues.element}
          libelleAjouter={t.langues.ajouter}
          nouveau={(cle) => ({ cle, champs: { nom: vide } })}
          rendu={(l) => champsListe("langue", l.cle, "nom", t.langues.nom, l.champs.nom)}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.interets.titre} id="bloc-interets">
        {titre("interets_titre", t.interets.titreBloc)}
        <ListeEditable
          key={version(donnees.interets)}
          {...proprietesListe("interet")}
          initiaux={donnees.interets}
          libelleElement={t.interets.element}
          libelleAjouter={t.interets.ajouter}
          nouveau={(cle) => ({ cle, icone: ICONES_INTERET[0] as string, champs: { texte: vide } })}
          rendu={(c) => {
            const nom = `interet_${c.cle}_icone`;
            return (
              <>
                <div className="flex max-w-80 flex-col gap-2">
                  <Label htmlFor={`champ-${nom}`} className="text-petit font-bold">
                    {t.interets.icone}
                  </Label>
                  <select
                    id={`champ-${nom}`}
                    name={nom}
                    defaultValue={c.icone}
                    aria-invalid={erreurs[nom] ? true : undefined}
                    className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {ICONES_INTERET.map((icone) => (
                      <option key={icone} value={icone}>
                        {t.interets.icones[icone]}
                      </option>
                    ))}
                  </select>
                  <MessageErreurChamp id={`champ-${nom}-erreur`} code={erreurs[nom]} />
                </div>
                {champsListe("interet", c.cle, "texte", t.interets.texte, c.champs.texte)}
              </>
            );
          }}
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
