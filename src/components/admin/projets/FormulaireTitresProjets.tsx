"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerTitresProjets } from "@/app/admin/(protege)/projets/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, messageErreur } from "@/components/admin/Champs";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesProjetsAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import { CHAMPS_TITRES, validerTitresProjets } from "@/lib/validations/schema-projet";

const t = textesAdmin.projets.titres;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };

// Titres de la section Projets de la page d'accueil (sur-titre, grand titre, introduction)
export function FormulaireTitresProjets({ titres }: { titres: DonneesProjetsAdmin["titres"] }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerTitresProjets, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerTitresProjets(formulaire);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(trouvees)[0]}"]`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(formulaire));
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

  const champs = [
    { nom: "sur_titre", libelle: t.surTitre, multiligne: false },
    { nom: "titre_debut", libelle: t.titreDebut, multiligne: false },
    { nom: "titre_mot_cle", libelle: t.titreMotCle, multiligne: false },
    { nom: "introduction", libelle: t.introduction, multiligne: true },
  ] as const;

  return (
    <form onSubmit={soumettre} noValidate>
      <BlocFormulaire titre={t.titre} id="bloc-titres">
        {champs.map((c) => (
          <ChampBilingue
            key={c.nom}
            base={c.nom}
            libelle={c.libelle}
            valeurs={titres[c.nom]}
            max={CHAMPS_TITRES[c.nom][1]}
            erreurs={erreurs}
            multiligne={c.multiligne}
            onModification={effacer}
          />
        ))}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={enCours}>
            {enCours ? <LoaderCircle className="animate-spin" aria-hidden /> : <Save aria-hidden />}
            {enCours ? tf.enregistrement : tf.enregistrer}
          </Button>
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
        </div>
      </BlocFormulaire>
    </form>
  );
}
