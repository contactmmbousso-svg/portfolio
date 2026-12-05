"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save, ShieldAlert } from "lucide-react";
import { enregistrerCv } from "@/app/admin/(protege)/cv/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, ChampBilingue, messageErreur } from "@/components/admin/Champs";
import { ChampCv } from "@/components/admin/cv/ChampCv";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesCvAdmin } from "@/lib/data/admin";
import type { Erreurs } from "@/lib/validations/schema-profil";
import { CHAMPS_TEXTES, validerCv } from "@/lib/validations/schema-cv";

const t = textesAdmin.cv;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };

// Fichier du CV + textes des liens de téléchargement (Hero et section Contact).
// Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireCv({ donnees }: { donnees: DonneesCvAdmin }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerCv, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerCv(donneesFormulaire);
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

  const champs = [
    { nom: "bouton_cv", libelle: t.textes.boutonCv },
    { nom: "libelle_cv", libelle: t.textes.libelleCv },
    { nom: "lien_cv", libelle: t.textes.lienCv },
  ] as const;

  return (
    <form onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <BlocFormulaire titre={t.fichier.titre} id="bloc-fichier">
        {/* Rappel de confidentialité : le CV d'origine contient la date de naissance et le téléphone */}
        <p className="flex items-start gap-2 rounded-xl bg-muted p-4 text-petit font-medium">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {t.fichier.confidentialite}
        </p>
        {/* Fichier refusé par le serveur (et effacé) : le champ revient au CV enregistré */}
        <ChampCv
          key={`${donnees.cv}-${etat.erreurs?.cv_url ? etat.horodatage : ""}`}
          valeur={donnees.cv}
          erreur={erreurs.cv_url}
          onModification={effacer}
        />
      </BlocFormulaire>

      <BlocFormulaire titre={t.textes.titre} id="bloc-textes">
        <p className="-mt-2 text-petit text-muted-foreground">{t.textes.aide}</p>
        {champs.map((c) => (
          <ChampBilingue
            key={c.nom}
            base={c.nom}
            libelle={c.libelle}
            valeurs={donnees.textes[c.nom] ?? t.suggestions[c.nom]}
            max={CHAMPS_TEXTES[c.nom].limites[1]}
            erreurs={erreurs}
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
