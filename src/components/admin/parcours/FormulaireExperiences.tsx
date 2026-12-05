"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerExperiences } from "@/app/admin/(protege)/experiences/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, ChampTexte, MessageErreurChamp, messageErreur } from "@/components/admin/Champs";
import { ListeEditable } from "@/components/admin/ListeEditable";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesParcoursAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import {
  CHAMPS_EXPERIENCE,
  CHAMPS_TITRES,
  LIMITES_LIEU,
  LIMITES_ORGANISATION,
  NOMBRES,
  TYPES_EXPERIENCE,
  validerExperiences,
} from "@/lib/validations/schema-parcours";

const t = textesAdmin.parcours;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const vide = { fr: "", en: "" };
const version = (elements: { cle: string }[]) => elements.map((e) => e.cle).join();

// Titres de la section Parcours (page d'accueil) + expériences, formations et événements.
// Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireExperiences({ donnees }: { donnees: Pick<DonneesParcoursAdmin, "titres" | "experiences"> }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerExperiences, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());
  const formulaire = useRef<HTMLFormElement>(null);

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  // Après un changement dans la liste : les erreurs des champs qui n'existent plus (élément retiré) sont effacées
  const apresChangement = () => {
    effacer("experience_liste");
    requestAnimationFrame(() => {
      for (const nom of Object.keys(toutes)) {
        if (!nom.endsWith("_liste") && !formulaire.current?.querySelector(`[name="${nom}"]`)) effacer(nom);
      }
    });
  };

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerExperiences(donneesFormulaire);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(trouvees)[0]}"]`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(donneesFormulaire));
  };

  const message = erreursNavigateur
    ? Object.keys(erreurs).length > 0
      ? { type: "erreur" as const, texte: messageErreur("invalide") }
      : null
    : etat.statut === "erreur"
      ? { type: "erreur" as const, texte: messageErreur(etat.code ?? "inconnue") }
      : etat.statut === "succes"
        ? { type: "succes" as const, texte: tf.succes }
        : null;

  const titres = [
    { nom: "sur_titre", libelle: t.titres.surTitre, multiligne: false },
    { nom: "titre_debut", libelle: t.titres.titreDebut, multiligne: false },
    { nom: "titre_mot_cle", libelle: t.titres.titreMotCle, multiligne: false },
    { nom: "introduction", libelle: t.titres.introduction, multiligne: true },
  ] as const;

  return (
    <form ref={formulaire} onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <BlocFormulaire titre={t.experiences.titre} id="bloc-experiences">
        <p className="-mt-2 text-petit text-muted-foreground">{t.experiences.aide}</p>
        <ListeEditable
          key={version(donnees.experiences)}
          nom="experience"
          deplacable={false}
          min={NOMBRES.experience.min}
          max={NOMBRES.experience.max}
          initiaux={donnees.experiences}
          libelleElement={t.experiences.element}
          libelleAjouter={t.experiences.ajouter}
          onChangement={apresChangement}
          nouveau={(cle) => ({
            cle,
            type: "experience",
            intitule: vide,
            organisation: "",
            lieu: "",
            date_debut: "",
            date_fin: "",
            description: vide,
          })}
          rendu={(e) => {
            const p = `experience_${e.cle}_`;
            return (
              <>
                <div className="flex max-w-96 flex-col gap-2">
                  <Label htmlFor={`champ-${p}type`} className="text-petit font-bold">
                    {t.experiences.type}
                  </Label>
                  <select
                    id={`champ-${p}type`}
                    name={`${p}type`}
                    defaultValue={e.type}
                    aria-invalid={erreurs[`${p}type`] ? true : undefined}
                    className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {TYPES_EXPERIENCE.map((type) => (
                      <option key={type} value={type}>
                        {t.experiences.types[type]}
                      </option>
                    ))}
                  </select>
                  <MessageErreurChamp id={`champ-${p}type-erreur`} code={erreurs[`${p}type`]} />
                </div>
                <ChampBilingue
                  base={`${p}intitule`}
                  libelle={t.experiences.intitule}
                  valeurs={e.intitule}
                  max={CHAMPS_EXPERIENCE.intitule[1]}
                  erreurs={erreurs}
                  onModification={effacer}
                />
                <div className="grid gap-4 md:grid-cols-2">
                  <ChampTexte
                    nom={`${p}organisation`}
                    libelle={t.experiences.organisation}
                    valeur={e.organisation}
                    max={LIMITES_ORGANISATION[1]}
                    erreur={erreurs[`${p}organisation`]}
                    onModification={effacer}
                  />
                  <ChampTexte
                    nom={`${p}lieu`}
                    libelle={t.experiences.lieu}
                    valeur={e.lieu}
                    max={LIMITES_LIEU[1]}
                    erreur={erreurs[`${p}lieu`]}
                    onModification={effacer}
                  />
                  <ChampTexte
                    nom={`${p}date_debut`}
                    libelle={t.experiences.debut}
                    valeur={e.date_debut}
                    max={7}
                    aide={t.experiences.aideDate}
                    erreur={erreurs[`${p}date_debut`]}
                    onModification={effacer}
                  />
                  <ChampTexte
                    nom={`${p}date_fin`}
                    libelle={t.experiences.fin}
                    valeur={e.date_fin}
                    max={7}
                    aide={t.experiences.aideFin}
                    erreur={erreurs[`${p}date_fin`]}
                    onModification={effacer}
                  />
                </div>
                <ChampBilingue
                  base={`${p}description`}
                  libelle={t.experiences.description}
                  valeurs={e.description}
                  max={CHAMPS_EXPERIENCE.description[1]}
                  erreurs={erreurs}
                  multiligne
                  onModification={effacer}
                />
              </>
            );
          }}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.titres.titre} id="bloc-titres">
        <p className="-mt-2 text-petit text-muted-foreground">{t.titres.aide}</p>
        {titres.map((c) => (
          <ChampBilingue
            key={c.nom}
            base={c.nom}
            libelle={c.libelle}
            valeurs={donnees.titres[c.nom]}
            max={CHAMPS_TITRES[c.nom][1]}
            erreurs={erreurs}
            multiligne={c.multiligne}
            onModification={effacer}
          />
        ))}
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
