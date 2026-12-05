"use client";

import { startTransition, useActionState, useState } from "react";
import { CircleAlert, CircleCheck, Eye, EyeOff, KeyRound, LoaderCircle } from "lucide-react";
import { changerMotDePasse, type EtatMotDePasse } from "@/app/admin/(protege)/securite/actions";
import { CaseACocher } from "@/components/admin/Champs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { cn } from "@/lib/utils";
import {
  CHAMPS_MOT_DE_PASSE,
  LONGUEUR_MAX_MOT_DE_PASSE,
  LONGUEUR_MIN_MOT_DE_PASSE,
  lireChampsMotDePasse,
  soliditeMotDePasse,
  validerMotDePasse,
  type ChampMotDePasse,
  type CodeErreurMotDePasse,
  type ErreursMotDePasse,
} from "@/lib/validations/schema-securite";

const t = textesAdmin.pageSecurite.motDePasse;
const ETAT_INITIAL: EtatMotDePasse = { statut: "repos" };
const COULEURS_SOLIDITE = ["", "bg-erreur", "bg-avertissement", "bg-succes", "bg-succes"];

const texteErreur = (code: CodeErreurMotDePasse) =>
  t.erreurs[code].replace("{n}", String(code === "tropLong" ? LONGUEUR_MAX_MOT_DE_PASSE : LONGUEUR_MIN_MOT_DE_PASSE));

// Changement du mot de passe : l'ancien est redemandé, le nouveau est tapé deux fois.
// Les champs sont vidés après un changement réussi (rien n'est gardé dans la page).
export function FormulaireMotDePasse({ email }: { email: string }) {
  const [etat, envoyer, enCours] = useActionState(changerMotDePasse, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<ErreursMotDePasse | null>(null);
  const [corrigees, setCorrigees] = useState<{ horodatage?: number; champs: ChampMotDePasse[] }>({ champs: [] });
  const [solidite, setSolidite] = useState<0 | 1 | 2 | 3 | 4>(0);

  // Erreurs affichées : celles du navigateur, sinon celles du serveur (sauf les champs déjà retouchés)
  const dejaCorriges = corrigees.horodatage === etat.horodatage ? corrigees.champs : [];
  const erreurs: ErreursMotDePasse =
    erreursNavigateur ??
    Object.fromEntries(Object.entries(etat.erreurs ?? {}).filter(([c]) => !dejaCorriges.includes(c as ChampMotDePasse)));
  const messageGeneral =
    !erreursNavigateur && etat.statut === "erreur" && etat.code && etat.code !== "invalide" && etat.code !== "actuelIncorrect"
      ? t.erreurs[etat.code]
      : null;

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const donnees = new FormData(formulaire);
    const { erreurs: trouvees } = validerMotDePasse(lireChampsMotDePasse(donnees));
    if (trouvees) {
      setErreursNavigateur(trouvees);
      const premier = CHAMPS_MOT_DE_PASSE.find((c) => trouvees[c]);
      if (premier) formulaire.querySelector<HTMLElement>(`[name="${premier}"]`)?.focus();
      return;
    }
    setErreursNavigateur(null);
    startTransition(() => envoyer(donnees));
  };

  const modification = (champ: ChampMotDePasse, valeur: string) => {
    if (champ === "nouveau") setSolidite(soliditeMotDePasse(valeur));
    if (erreursNavigateur?.[champ]) setErreursNavigateur({ ...erreursNavigateur, [champ]: undefined });
    else if (etat.erreurs?.[champ] && !dejaCorriges.includes(champ))
      setCorrigees({ horodatage: etat.horodatage, champs: [...dejaCorriges, champ] });
  };

  // Après un succès, la « clé » change : React recrée le formulaire, tous les champs sont vidés.
  const cleFormulaire = etat.statut === "succes" ? `ok-${etat.horodatage}` : "formulaire";

  return (
    <form key={cleFormulaire} onSubmit={soumettre} noValidate className="flex flex-col gap-6">
      {/* Pour les gestionnaires de mots de passe : indique à quel compte appartient ce mot de passe */}
      <input type="email" autoComplete="username" value={email} readOnly hidden />

      <ChampSecret
        nom="actuel"
        libelle={t.actuel}
        autoComplete="current-password"
        erreur={erreurs.actuel}
        onChange={(v) => modification("actuel", v)}
      />

      <div className="flex flex-col gap-3">
        <ChampSecret
          nom="nouveau"
          libelle={t.nouveau}
          aide={t.aideNouveau.replace("{n}", String(LONGUEUR_MIN_MOT_DE_PASSE))}
          autoComplete="new-password"
          erreur={erreurs.nouveau}
          onChange={(v) => {
            modification("nouveau", v);
            if (erreursNavigateur?.confirmation === "differents") setErreursNavigateur({ ...erreursNavigateur, confirmation: undefined });
          }}
        />
        <div className="flex items-center gap-3" aria-hidden={solidite === 0}>
          <div className="grid flex-1 grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className={cn("h-1.5 rounded-full bg-muted", n <= solidite && COULEURS_SOLIDITE[solidite])} />
            ))}
          </div>
          <p aria-live="polite" className="min-w-32 text-right text-petit text-muted-foreground">
            {solidite > 0 && `${t.solidite} : ${t.niveaux[solidite]}`}
          </p>
        </div>
      </div>

      <ChampSecret
        nom="confirmation"
        libelle={t.confirmation}
        autoComplete="new-password"
        erreur={erreurs.confirmation}
        onChange={(v) => modification("confirmation", v)}
      />

      <CaseACocher nom="deconnecterAutres" libelle={t.deconnecterAutres} aide={t.aideDeconnecterAutres} coche />

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" aria-disabled={enCours} onClick={(e) => enCours && e.preventDefault()}>
          {enCours ? <LoaderCircle className="animate-spin" aria-hidden /> : <KeyRound aria-hidden />}
          {enCours ? t.enCours : t.bouton}
        </Button>
        <p key={etat.horodatage} role="status" className="text-petit font-medium empty:hidden">
          {etat.statut === "succes" && (
            <span className="flex items-center gap-1.5">
              <CircleCheck className="size-4 shrink-0 text-succes" aria-hidden />
              {t.succes}
            </span>
          )}
          {messageGeneral && (
            <span className="flex items-center gap-1.5 text-erreur">
              <CircleAlert className="size-4 shrink-0" aria-hidden />
              {messageGeneral}
            </span>
          )}
        </p>
      </div>
    </form>
  );
}

// Champ mot de passe avec bouton « afficher / masquer » (même design que la page de connexion)
function ChampSecret({
  nom,
  libelle,
  aide,
  autoComplete,
  erreur,
  onChange,
}: {
  nom: ChampMotDePasse;
  libelle: string;
  aide?: string;
  autoComplete: string;
  erreur?: CodeErreurMotDePasse;
  onChange: (valeur: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const id = `securite-${nom}`;
  const decrit = [aide && `${id}-aide`, erreur && `${id}-erreur`].filter(Boolean).join(" ") || undefined;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="text-petit font-bold">
        {libelle}
      </Label>
      {aide && (
        <p id={`${id}-aide`} className="text-petit text-muted-foreground">
          {aide}
        </p>
      )}
      <div className="relative max-w-md">
        <Input
          id={id}
          name={nom}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          maxLength={nom === "actuel" ? 200 : LONGUEUR_MAX_MOT_DE_PASSE}
          required
          spellCheck={false}
          autoCapitalize="none"
          className="pr-14"
          aria-invalid={erreur ? true : undefined}
          aria-describedby={decrit}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? t.masquer : t.afficher}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {visible ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
        </button>
      </div>
      {erreur && (
        <p id={`${id}-erreur`} className="flex items-center gap-1.5 text-petit text-erreur">
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          {texteErreur(erreur)}
        </p>
      )}
    </div>
  );
}
