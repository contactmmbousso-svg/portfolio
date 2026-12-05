"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { enregistrerTextes } from "@/app/admin/(protege)/textes/actions";
import { BlocFormulaire, ChampBilingue, messageErreur } from "@/components/admin/Champs";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { Erreurs } from "@/lib/validations/schema-profil";
import { GROUPES_TEXTES, LIMITE_TEXTE, nomChamp, validerTextes } from "@/lib/validations/schema-textes";

const t = textesAdmin.textes;
const tf = textesAdmin.formulaire;
const libelles: Record<string, string> = t.libelles;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };

// Tous les petits textes du site qui ne se modifient dans aucun autre module, rangés par endroit du site.
// Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireTextes({ valeurs }: { valeurs: Record<string, { fr: string; en: string }> }) {
  const [etat, envoyer, enCours] = useActionState(enregistrerTextes, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerTextes(donneesFormulaire);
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

  return (
    <form onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      {/* Sommaire : la page est longue */}
      <nav aria-label={t.sommaire} className="flex flex-wrap gap-2">
        {GROUPES_TEXTES.map((g) => (
          <a
            key={g.id}
            href={`#bloc-${g.id}`}
            className="rounded-full border bg-background px-4 py-2 text-petit font-medium text-foreground no-underline hover:bg-muted"
          >
            {t.groupes[g.id].titre}
          </a>
        ))}
      </nav>

      {GROUPES_TEXTES.map((g) => (
        <BlocFormulaire key={g.id} titre={t.groupes[g.id].titre} id={`bloc-${g.id}`}>
          <p className="-mt-2 text-petit text-muted-foreground">{t.groupes[g.id].aide}</p>
          {g.cles.map((cle) => (
            <ChampBilingue
              key={cle}
              base={nomChamp(cle)}
              libelle={libelles[cle] ?? cle}
              valeurs={valeurs[cle]}
              max={LIMITE_TEXTE}
              erreurs={erreurs}
              multiligne={valeurs[cle].fr.length > 70}
              onModification={effacer}
            />
          ))}
        </BlocFormulaire>
      ))}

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
