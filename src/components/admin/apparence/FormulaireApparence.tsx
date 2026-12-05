"use client";

import { startTransition, useActionState, useState } from "react";
import { Check, CircleAlert, CircleCheck, LoaderCircle, RotateCcw, Save, X } from "lucide-react";
import { envoyerImageLogo, enregistrerApparence } from "@/app/admin/(protege)/apparence/actions";
import type { EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { BlocFormulaire, CaseACocher, MessageErreurChamp, messageErreur } from "@/components/admin/Champs";
import { ChampImage } from "@/components/admin/projets/ChampImage";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesApparenceAdmin } from "@/lib/data/admin";
import { cn } from "@/lib/utils";
import type { Erreurs } from "@/lib/validations/schema-profil";
import {
  COULEURS_PAR_DEFAUT,
  CONTRASTE_MIN,
  POLICES_TEXTE,
  POLICES_TITRES,
  validerApparence,
  verificationsContraste,
} from "@/lib/validations/schema-apparence";

const t = textesAdmin.apparence;
const tf = textesAdmin.formulaire;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };
const MOTIF_COULEUR = /^#[0-9A-Fa-f]{6}$/;
type NomCouleur = keyof typeof COULEURS_PAR_DEFAUT;
const nombre = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

// Couleurs (contrastes vérifiés en direct), polices, bouton du mode sombre et logo.
// Vérifié dans le navigateur, puis revérifié sur le serveur.
export function FormulaireApparence({
  donnees,
  apercusPolices,
}: {
  donnees: DonneesApparenceAdmin;
  apercusPolices: { titres: Record<string, string>; texte: Record<string, string> };
}) {
  const [etat, envoyer, enCours] = useActionState(enregistrerApparence, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<Erreurs | null>(null);
  const [corrigees, setCorrigees] = useState<Set<string>>(new Set());
  const [couleurs, setCouleurs] = useState<Record<NomCouleur, string>>({
    couleur_principale: donnees.couleur_principale,
    couleur_secondaire: donnees.couleur_secondaire,
    couleur_accent: donnees.couleur_accent,
  });

  const toutes = erreursNavigateur ?? etat.erreurs ?? {};
  const erreurs = Object.fromEntries(Object.entries(toutes).filter(([nom]) => !corrigees.has(nom)));
  const effacer = (nom: string) => setCorrigees((s) => (s.has(nom) ? s : new Set(s).add(nom)));

  const changerCouleur = (nom: NomCouleur, valeur: string) => {
    setCouleurs((c) => ({ ...c, [nom]: valeur }));
    // Une couleur modifiée peut corriger le contraste d'une autre : on efface les trois messages
    (Object.keys(COULEURS_PAR_DEFAUT) as NomCouleur[]).forEach(effacer);
  };

  const valides = Object.values(couleurs).every((c) => MOTIF_COULEUR.test(c));
  const controles = valides ? verificationsContraste(couleurs) : [];

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const donneesFormulaire = new FormData(e.currentTarget);
    const { erreurs: trouvees } = validerApparence(donneesFormulaire);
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

  const champsCouleur = [
    { nom: "couleur_principale", libelle: t.couleurs.principale, aide: t.couleurs.aidePrincipale },
    { nom: "couleur_secondaire", libelle: t.couleurs.secondaire, aide: t.couleurs.aideSecondaire },
    { nom: "couleur_accent", libelle: t.couleurs.accent, aide: t.couleurs.aideAccent },
  ] as const;

  // Aperçu : les variables du thème sont remplacées dans ce cadre seulement
  const variablesApercu = valides
    ? ({
        "--background": "var(--fond-clair)", // l'aperçu montre le site en mode clair, même si l'Admin est en sombre
        "--primary": couleurs.couleur_principale,
        "--primary-foreground": couleurs.couleur_secondaire,
        "--lien": couleurs.couleur_accent,
        "--foreground": couleurs.couleur_secondaire,
        "--pied": couleurs.couleur_secondaire,
      } as React.CSSProperties)
    : undefined;

  return (
    <form onSubmit={soumettre} noValidate className="flex flex-col gap-8">
      <BlocFormulaire titre={t.couleurs.titre} id="bloc-couleurs">
        <p className="-mt-2 text-petit text-muted-foreground">{t.couleurs.aide}</p>
        <div className="grid gap-6 md:grid-cols-3">
          {champsCouleur.map((c) => {
            const id = `champ-${c.nom}`;
            const valeur = couleurs[c.nom];
            const erreur = erreurs[c.nom];
            return (
              <div key={c.nom} className="flex flex-col gap-2">
                <label htmlFor={id} className="text-petit font-bold">
                  {c.libelle}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`${c.libelle} : ${t.couleurs.choisir}`}
                    value={MOTIF_COULEUR.test(valeur) ? valeur.toLowerCase() : "#000000"}
                    onChange={(e) => changerCouleur(c.nom, e.target.value.toUpperCase())}
                    className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-input bg-background p-1 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  />
                  <input
                    id={id}
                    name={c.nom}
                    value={valeur}
                    maxLength={7}
                    spellCheck={false}
                    autoComplete="off"
                    onChange={(e) => changerCouleur(c.nom, e.target.value.trim())}
                    aria-invalid={erreur ? true : undefined}
                    aria-describedby={`${id}-aide${erreur ? ` ${id}-erreur` : ""}`}
                    className="h-12 w-full min-w-0 rounded-xl border border-input bg-background px-4 font-mono text-base uppercase outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-erreur"
                  />
                </div>
                <p id={`${id}-aide`} className="text-petit text-muted-foreground">
                  {c.aide}
                </p>
                <MessageErreurChamp id={`${id}-erreur`} code={erreur} />
              </div>
            );
          })}
        </div>

        <div>
          <Button type="button" variant="ghost" size="sm" onClick={() => setCouleurs({ ...COULEURS_PAR_DEFAUT })}>
            <RotateCcw aria-hidden />
            {t.couleurs.parDefaut}
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Vérification de lisibilité, en direct */}
          <div className="flex flex-col gap-3">
            <h3 className="text-petit font-bold">{t.couleurs.verifications}</h3>
            <ul className="flex flex-col gap-2" aria-live="polite">
              {controles.map((v) => (
                <li key={v.code} className="flex items-center justify-between gap-4 rounded-xl border bg-background px-4 py-3 text-petit">
                  <span>{t.couleurs.controles[v.code as keyof typeof t.couleurs.controles]}</span>
                  <span className={cn("flex shrink-0 items-center gap-1.5 font-bold", !v.ok && "text-erreur")}>
                    {v.ok ? <Check className="size-4 text-succes" aria-hidden /> : <X className="size-4" aria-hidden />}
                    {nombre(v.valeur)}:1 · {v.ok ? t.couleurs.ok : t.couleurs.pasOk}
                    <span className="sr-only"> (minimum {nombre(CONTRASTE_MIN)}:1)</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Aperçu avec les couleurs choisies */}
          {variablesApercu && (
            <div className="flex flex-col gap-3">
              <h3 className="text-petit font-bold">{t.couleurs.apercu}</h3>
              <div style={variablesApercu} className="flex flex-col overflow-hidden rounded-2xl border bg-background" aria-hidden>
                <div className="flex flex-wrap items-center gap-4 p-4">
                  <span className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-petit font-bold text-primary-foreground">
                    {t.couleurs.apercuBouton}
                  </span>
                  <span className="text-petit font-medium text-lien underline decoration-2 underline-offset-4">
                    {t.couleurs.apercuLien}
                  </span>
                  <span className="text-petit text-foreground">{t.couleurs.apercuTexte}</span>
                </div>
                <div className="bg-pied px-4 py-3 text-petit text-pied-texte">
                  {t.couleurs.apercuPied} <span className="font-bold text-primary">·</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </BlocFormulaire>

      <BlocFormulaire titre={t.polices.titre} id="bloc-polices">
        <p className="-mt-2 text-petit text-muted-foreground">{t.polices.aide}</p>
        <div className="grid gap-6 md:grid-cols-2">
          {(
            [
              {
                nom: "police_titres",
                libelle: t.polices.titres,
                choix: POLICES_TITRES,
                actuelle: donnees.police_titres,
                apercus: apercusPolices.titres,
                exemple: t.polices.exempleTitre,
                titre: true,
              },
              {
                nom: "police_texte",
                libelle: t.polices.texte,
                choix: POLICES_TEXTE,
                actuelle: donnees.police_texte,
                apercus: apercusPolices.texte,
                exemple: t.polices.exempleTexte,
                titre: false,
              },
            ] as const
          ).map((groupe) => (
            <fieldset key={groupe.nom} className="flex flex-col gap-3">
              <legend className="mb-3 text-petit font-bold">{groupe.libelle}</legend>
              {groupe.choix.map((police) => (
                <label
                  key={police}
                  className="flex cursor-pointer items-start gap-3 rounded-xl border bg-background p-4 has-[:checked]:border-primary has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50"
                >
                  <input
                    type="radio"
                    name={groupe.nom}
                    value={police}
                    defaultChecked={groupe.actuelle === police}
                    className="mt-1 size-4 shrink-0 accent-primary focus-visible:outline-none"
                  />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-petit font-bold">{police}</span>
                    <span className={cn(groupe.apercus[police], groupe.titre ? "text-h3 font-extrabold" : "text-corps")}>
                      {groupe.exemple}
                    </span>
                  </span>
                </label>
              ))}
              <MessageErreurChamp id={`champ-${groupe.nom}-erreur`} code={erreurs[groupe.nom]} />
            </fieldset>
          ))}
        </div>
      </BlocFormulaire>

      <BlocFormulaire titre={t.modeSombre.titre} id="bloc-mode-sombre">
        <CaseACocher nom="mode_sombre_actif" libelle={t.modeSombre.libelle} aide={t.modeSombre.aide} coche={donnees.mode_sombre_actif} />
      </BlocFormulaire>

      <BlocFormulaire titre={t.logo.titre} id="bloc-logo">
        <p className="-mt-2 text-petit text-muted-foreground">{t.logo.aide}</p>
        <ChampImage
          key={donnees.logo}
          nom="logo_url"
          libelle={t.logo.libelle}
          valeur={donnees.logo}
          alt={donnees.nomLogo}
          erreur={erreurs.logo_url}
          retirable
          contenir
          envoyer={envoyerImageLogo}
          onModification={effacer}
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
