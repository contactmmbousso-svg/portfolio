"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Save } from "lucide-react";
import { enregistrerProfil, type EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, CaseACocher, ChampBilingue, ChampTexte, MessageErreurChamp, messageErreur } from "@/components/admin/Champs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesProfilAdmin } from "@/lib/data/admin";
import { CHAMPS_BOUTONS, CHAMPS_CARTE, CHAMPS_PROFIL, ICONES_CARTE, validerProfil, type Erreurs } from "@/lib/validations/schema-profil";

const t = textesAdmin.profil;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const max = (nom: keyof typeof CHAMPS_PROFIL) => CHAMPS_PROFIL[nom][1];

// Formulaire du module « Profil et Hero » : textes FR/EN, disponibilité, description de la photo,
// cartes flottantes et boutons du Hero. Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireProfil({ donnees }: { donnees: DonneesProfilAdmin }) {
  const { profil: p, cartes, boutons } = donnees;
  const [etat, envoyer, enCours] = useActionState(enregistrerProfil, ETAT_INITIAL);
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
    const { erreurs: trouvees } = validerProfil(formulaire);
    setCorrigees(new Set());
    if (trouvees) {
      setErreursNavigateur(trouvees);
      e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(trouvees)[0]}"]`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(formulaire));
  };

  const champ = (nom: keyof typeof CHAMPS_PROFIL, libelle: string, aide?: string) => (
    <ChampTexte nom={nom} libelle={libelle} valeur={String(p[nom] ?? "")} max={max(nom)} erreur={erreurs[nom]} aide={aide} onModification={effacer} />
  );
  const bilingue = (base: string, libelle: string, options: { multiligne?: boolean; aide?: string } = {}) => (
    <ChampBilingue
      base={base}
      libelle={libelle}
      valeurs={{ fr: String(p[`${base}_fr` as keyof typeof p] ?? ""), en: String(p[`${base}_en` as keyof typeof p] ?? "") }}
      max={max(`${base}_fr` as keyof typeof CHAMPS_PROFIL)}
      erreurs={erreurs}
      onModification={effacer}
      {...options}
    />
  );

  const message =
    erreursNavigateur || etat.statut === "erreur"
      ? { type: "erreur" as const, texte: messageErreur(erreursNavigateur ? "invalide" : (etat.code ?? "inconnue")) }
      : etat.statut === "succes"
        ? { type: "succes" as const, texte: tf.succes }
        : null;

  return (
    <form onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <BlocFormulaire titre={t.identite.titre} id="bloc-identite">
        <div className="grid gap-4 md:grid-cols-2">
          {champ("prenom", t.identite.prenom)}
          {champ("nom", t.identite.nom)}
        </div>
        {champ("nom_logo", t.identite.nomLogo, t.identite.aideNomLogo)}
      </BlocFormulaire>

      <BlocFormulaire titre={t.presentation.titre} id="bloc-presentation">
        {bilingue("titre", t.presentation.titreMetier)}
        {bilingue("accroche", t.presentation.accroche, { multiligne: true })}
      </BlocFormulaire>

      <BlocFormulaire titre={t.disponibilite.titre} id="bloc-disponibilite">
        <CaseACocher nom="disponible" libelle={t.disponibilite.disponible} coche={p.disponible} />
        {bilingue("disponibilite", t.disponibilite.phrase)}
        {bilingue("localisation", t.disponibilite.localisation)}
      </BlocFormulaire>

      <BlocFormulaire titre={t.photo.titre} id="bloc-photo-textes">
        {bilingue("alt_photo", t.photo.alt, { multiligne: true, aide: t.photo.aideAlt })}
        <CaseACocher nom="photo_detouree" libelle={t.photo.detouree} aide={t.photo.aideDetouree} coche={p.photo_detouree} />
      </BlocFormulaire>

      <BlocFormulaire titre={t.cartes.titre} id="bloc-cartes">
        <ol className="flex flex-col gap-6">
          {cartes.map((c, i) => {
            const prefixe = `carte_${c.id}`;
            return (
              <li key={c.id} className="flex flex-col gap-4 rounded-2xl bg-muted p-4 sm:p-6">
                <input type="hidden" name="carte_id" value={c.id} />
                <div className="flex flex-wrap items-end gap-4">
                  <p className="flex size-10 items-center justify-center rounded-full bg-primary font-heading font-extrabold text-primary-foreground">
                    <span className="sr-only">{t.cartes.carte} </span>
                    {i + 1}
                  </p>
                  <div className="flex min-w-56 flex-1 flex-col gap-2">
                    <Label htmlFor={`champ-${prefixe}_icone`} className="text-petit font-bold">
                      {t.cartes.icone}
                    </Label>
                    <select
                      id={`champ-${prefixe}_icone`}
                      name={`${prefixe}_icone`}
                      defaultValue={c.icone}
                      aria-invalid={erreurs[`${prefixe}_icone`] ? true : undefined}
                      className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {ICONES_CARTE.map((icone) => (
                        <option key={icone} value={icone}>
                          {t.cartes.icones[icone]}
                        </option>
                      ))}
                    </select>
                    <MessageErreurChamp id={`champ-${prefixe}_icone-erreur`} code={erreurs[`${prefixe}_icone`]} />
                  </div>
                </div>
                <ChampBilingue
                  base={`${prefixe}_sur_titre`}
                  libelle={t.cartes.surTitre}
                  valeurs={{ fr: c.sur_titre_fr, en: c.sur_titre_en }}
                  max={CHAMPS_CARTE.sur_titre_fr[1]}
                  erreurs={erreurs}
                  onModification={effacer}
                />
                <ChampBilingue
                  base={`${prefixe}_texte`}
                  libelle={t.cartes.texte}
                  valeurs={{ fr: c.texte_fr, en: c.texte_en }}
                  max={CHAMPS_CARTE.texte_fr[1]}
                  erreurs={erreurs}
                  onModification={effacer}
                />
              </li>
            );
          })}
        </ol>
      </BlocFormulaire>

      <BlocFormulaire titre={t.boutons.titre} id="bloc-boutons">
        {(["projets", "contact"] as const).map((b) => (
          <ChampBilingue
            key={b}
            base={`bouton_${b}`}
            libelle={t.boutons[b]}
            valeurs={{ fr: boutons[`bouton_${b}_fr`], en: boutons[`bouton_${b}_en`] }}
            max={CHAMPS_BOUTONS[`bouton_${b}_fr`][1]}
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
