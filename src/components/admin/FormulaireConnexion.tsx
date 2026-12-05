"use client";

import { useActionState, useState } from "react";
import { CircleAlert, Eye, EyeOff, LoaderCircle, LogIn } from "lucide-react";
import { seConnecter, type EtatConnexion } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import {
  lireChampsConnexion,
  validerConnexion,
  type ChampConnexion,
  type ErreursConnexion,
} from "@/lib/validations/schema-connexion";

const t = textesAdmin.connexion;
const ETAT_INITIAL: EtatConnexion = { statut: "repos" };

// Formulaire de connexion de l'Admin (mêmes règles de design que le formulaire de contact :
// étiquette au-dessus, champs de 48 px, anneau orange au focus, erreur rouge avec icône).
export function FormulaireConnexion() {
  const [etat, envoyer, enCours] = useActionState(seConnecter, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<ErreursConnexion | null>(null);
  const [voirMotDePasse, setVoirMotDePasse] = useState(false);

  const erreurs = erreursNavigateur ?? etat.erreurs ?? {};
  const messageGeneral =
    !erreursNavigateur && etat.statut === "erreur" && etat.code && etat.code !== "invalide" ? t.erreurs[etat.code] : null;

  // Vérification dans le navigateur avant l'envoi
  const verifier = (e: React.FormEvent<HTMLFormElement>) => {
    const { erreurs: trouvees } = validerConnexion(lireChampsConnexion(new FormData(e.currentTarget)));
    if (trouvees) {
      e.preventDefault();
      setErreursNavigateur(trouvees);
      const premier = (["email", "motDePasse"] as const).find((c) => trouvees[c]);
      if (premier) e.currentTarget.querySelector<HTMLElement>(`[name="${premier}"]`)?.focus();
    } else setErreursNavigateur(null);
  };

  const effacer = (champ: ChampConnexion) => {
    if (erreursNavigateur?.[champ]) setErreursNavigateur({ ...erreursNavigateur, [champ]: undefined });
  };

  const aide = (champ: ChampConnexion) => ({
    "aria-invalid": erreurs[champ] ? true : undefined,
    "aria-describedby": erreurs[champ] ? `connexion-${champ}-erreur` : undefined,
    onChange: () => effacer(champ),
  });

  const erreur = (champ: ChampConnexion) => {
    const code = erreurs[champ];
    return code ? (
      <p id={`connexion-${champ}-erreur`} className="flex items-center gap-1.5 text-petit text-erreur">
        <CircleAlert className="size-4 shrink-0" aria-hidden />
        {t.erreurs[code]}
      </p>
    ) : null;
  };

  return (
    <form action={envoyer} onSubmit={verifier} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="connexion-email" className="text-petit font-bold">
          {t.email}
        </Label>
        <Input
          id="connexion-email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={etat.email}
          maxLength={254}
          required
          {...aide("email")}
        />
        {erreur("email")}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="connexion-motDePasse" className="text-petit font-bold">
          {t.motDePasse}
        </Label>
        <div className="relative">
          <Input
            id="connexion-motDePasse"
            name="motDePasse"
            type={voirMotDePasse ? "text" : "password"}
            autoComplete="current-password"
            maxLength={200}
            required
            className="pr-14"
            {...aide("motDePasse")}
          />
          <button
            type="button"
            onClick={() => setVoirMotDePasse((v) => !v)}
            aria-label={voirMotDePasse ? t.masquerMotDePasse : t.afficherMotDePasse}
            aria-pressed={voirMotDePasse}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {voirMotDePasse ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
          </button>
        </div>
        {erreur("motDePasse")}
      </div>

      <p aria-live="polite" className="empty:hidden flex items-center gap-1.5 text-petit font-medium text-erreur">
        {messageGeneral && (
          <>
            <CircleAlert className="size-4 shrink-0" aria-hidden />
            {messageGeneral}
          </>
        )}
      </p>

      <Button type="submit" disabled={enCours} className="w-full">
        {enCours ? <LoaderCircle className="animate-spin" aria-hidden /> : <LogIn aria-hidden />}
        {enCours ? t.enCours : t.bouton}
      </Button>
    </form>
  );
}
