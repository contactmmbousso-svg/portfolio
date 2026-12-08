"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerCreations, envoyerImageCreation } from "@/app/admin/(protege)/creations/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, MessageErreurChamp, messageErreur } from "@/components/admin/Champs";
import { ChampVideo } from "@/components/admin/creations/ChampVideo";
import { ListeEditable } from "@/components/admin/ListeEditable";
import { ChampImage } from "@/components/admin/projets/ChampImage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesCreationsAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import {
  CHAMPS_CREATION,
  CHAMPS_PUBLICITE,
  FORMATS_VIDEO,
  NOMBRES,
  TYPES_CREATION,
  validerCreations,
} from "@/lib/validations/schema-creations";

const t = textesAdmin.creations;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const vide = { fr: "", en: "" };
// Quand les éléments d'une liste changent en base (après un enregistrement), la liste repart des données relues
const version = (elements: { cle: string }[]) => elements.map((e) => e.cle).join();
const CLASSE_LISTE =
  "h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

// Formulaire du module « Créations et publicités » : deux listes (créations, publicités) enregistrées ensemble.
// Vérifié dans le navigateur, puis revérifié sur le serveur. Images et vidéos partent dès qu'elles sont choisies.
export function FormulaireCreations({ donnees }: { donnees: DonneesCreationsAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerCreations, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());
  const formulaire = useRef<HTMLFormElement>(null);

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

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
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerCreations(donneesFormulaire);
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

  const liste = (nom: string, libelle: string, valeur: string, options: readonly string[], libelles: Record<string, string>) => (
    <div className="flex max-w-96 flex-col gap-2">
      <Label htmlFor={`champ-${nom}`} className="text-petit font-bold">
        {libelle}
      </Label>
      <select id={`champ-${nom}`} name={nom} defaultValue={valeur} aria-invalid={erreurs[nom] ? true : undefined} className={CLASSE_LISTE}>
        {options.map((o) => (
          <option key={o} value={o}>
            {libelles[o]}
          </option>
        ))}
      </select>
      <MessageErreurChamp id={`champ-${nom}-erreur`} code={erreurs[nom]} />
    </div>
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
      <BlocFormulaire titre={t.creations.titre} id="bloc-creations">
        <p className="-mt-2 text-petit text-muted-foreground">{t.creations.aide}</p>
        <ListeEditable
          key={version(donnees.creations)}
          nom="creation"
          min={NOMBRES.creation.min}
          max={NOMBRES.creation.max}
          initiaux={donnees.creations}
          libelleElement={t.creations.element}
          libelleAjouter={t.creations.ajouter}
          onChangement={() => apresChangement("creation")}
          nouveau={(cle) => ({ cle, type: TYPES_CREATION[0] as string, image: "", titre: vide, client: vide })}
          rendu={(c) => (
            <>
              {liste(`creation_${c.cle}_type`, t.creations.type, c.type, TYPES_CREATION, t.creations.types)}
              <ChampImage
                nom={`creation_${c.cle}_image`}
                libelle={t.creations.image}
                valeur={c.image}
                alt={c.titre.fr}
                erreur={erreurs[`creation_${c.cle}_image`]}
                envoyer={envoyerImageCreation}
                contenir
                onModification={effacer}
              />
              {bilingue(`creation_${c.cle}_titre`, t.creations.titreCreation, c.titre, CHAMPS_CREATION.titre[1])}
              {bilingue(`creation_${c.cle}_client`, t.creations.client, c.client, CHAMPS_CREATION.client[1])}
            </>
          )}
        />
        <MessageErreurChamp id="creation-liste-erreur" code={erreurs.creation_liste} />
      </BlocFormulaire>

      <BlocFormulaire titre={t.publicites.titre} id="bloc-publicites">
        <p className="-mt-2 text-petit text-muted-foreground">{t.publicites.aide}</p>
        <ListeEditable
          key={version(donnees.publicites)}
          nom="publicite"
          min={NOMBRES.publicite.min}
          max={NOMBRES.publicite.max}
          initiaux={donnees.publicites}
          libelleElement={t.publicites.element}
          libelleAjouter={t.publicites.ajouter}
          onChangement={() => apresChangement("publicite")}
          nouveau={(cle) => ({ cle, format: FORMATS_VIDEO[0] as string, video: "", apercu: "", titre: vide, description: vide })}
          rendu={(p) => (
            <>
              {bilingue(`publicite_${p.cle}_titre`, t.publicites.titrePublicite, p.titre, CHAMPS_PUBLICITE.titre[1])}
              {bilingue(`publicite_${p.cle}_description`, t.publicites.description, p.description, CHAMPS_PUBLICITE.description[1], true)}
              {liste(`publicite_${p.cle}_format`, t.publicites.format, p.format, FORMATS_VIDEO, t.publicites.formats)}
              <ChampVideo
                nom={`publicite_${p.cle}_video`}
                valeur={p.video}
                erreur={erreurs[`publicite_${p.cle}_video`]}
                onModification={effacer}
              />
              <ChampImage
                nom={`publicite_${p.cle}_apercu`}
                libelle={t.publicites.apercu}
                valeur={p.apercu}
                alt={p.titre.fr}
                erreur={erreurs[`publicite_${p.cle}_apercu`]}
                envoyer={envoyerImageCreation}
                retirable
                onModification={effacer}
              />
            </>
          )}
        />
        <MessageErreurChamp id="publicite-liste-erreur" code={erreurs.publicite_liste} />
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
