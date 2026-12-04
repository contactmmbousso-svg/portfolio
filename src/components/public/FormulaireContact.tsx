"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, Send } from "lucide-react";
import { envoyerMessage, type EtatContact } from "@/app/[lang]/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { contactTemporaire } from "@/lib/donnees-temporaires";
import { lireChamps, validerContact, type ChampContact, type ErreursContact } from "@/lib/schema-contact";

type TextesContact = (typeof contactTemporaire)["fr"] | (typeof contactTemporaire)["en"];

const ETAT_INITIAL: EtatContact = { statut: "repos" };

// Formulaire de contact (REGLES_DESIGN.md : étiquette au-dessus, champs de 48 px, anneau orange au focus,
// erreur rouge sous le champ avec une icône). Vérifié dans le navigateur avant l'envoi, puis sur le serveur.
export function FormulaireContact({ textes }: { textes: TextesContact }) {
  const [etat, envoyer, enCours] = useActionState(envoyerMessage, ETAT_INITIAL);
  const [erreursNavigateur, setErreursNavigateur] = useState<ErreursContact | null>(null);
  const heureAffichage = useRef(0);

  // Heure d'affichage du formulaire (sert au délai minimal anti-robot vérifié par le serveur).
  // Gardée en mémoire plutôt que dans un champ caché, car React vide le formulaire après chaque réponse.
  useEffect(() => {
    heureAffichage.current = Date.now();
  }, []);
  const envoyerAvecHeure = (formulaire: FormData) => {
    formulaire.set("debut", String(heureAffichage.current));
    envoyer(formulaire);
  };

  const erreurs = erreursNavigateur ?? etat.erreurs ?? {};
  const messageGeneral =
    etat.statut === "erreur" && etat.code && !erreursNavigateur ? textes.erreurs[etat.code] : erreursNavigateur ? textes.erreurs.invalide : null;

  // Vérification dans le navigateur : si un champ est faux, on n'envoie rien et on l'indique tout de suite
  const verifier = (e: React.FormEvent<HTMLFormElement>) => {
    const { erreurs: trouvees } = validerContact(lireChamps(new FormData(e.currentTarget)));
    if (trouvees) {
      e.preventDefault();
      setErreursNavigateur(trouvees);
      const premier = (["nom", "email", "message"] as const).find((c) => trouvees[c]);
      if (premier) e.currentTarget.querySelector<HTMLElement>(`[name="${premier}"]`)?.focus();
    } else setErreursNavigateur(null);
  };

  // Dès que le visiteur corrige un champ, son erreur disparaît
  const effacer = (champ: ChampContact) => {
    if (erreursNavigateur?.[champ]) setErreursNavigateur({ ...erreursNavigateur, [champ]: undefined });
  };

  const champ = (nom: ChampContact) => ({
    id: `contact-${nom}`,
    name: nom,
    defaultValue: etat.valeurs?.[nom],
    "aria-invalid": erreurs[nom] ? true : undefined,
    "aria-describedby": erreurs[nom] ? `contact-${nom}-erreur` : undefined,
    onChange: () => effacer(nom),
  });

  const erreur = (nom: ChampContact) =>
    erreurs[nom] ? (
      <p id={`contact-${nom}-erreur`} className="flex items-center gap-1.5 text-petit text-erreur">
        <CircleAlert className="size-4 shrink-0" aria-hidden />
        {textes.erreurs[erreurs[nom]]}
      </p>
    ) : null;

  const etiquette = (nom: ChampContact, texte: string) => (
    <Label htmlFor={`contact-${nom}`} className="text-petit font-bold">
      {texte}
      <span aria-hidden className="text-lien">
        *
      </span>
      <span className="sr-only">({textes.obligatoire})</span>
    </Label>
  );

  if (etat.statut === "succes") {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-3xl border bg-card p-8 text-center sm:p-10">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CircleCheck className="size-7" aria-hidden />
        </span>
        <p className="font-heading text-h3">{textes.succes}</p>
      </div>
    );
  }

  return (
    <form action={envoyerAvecHeure} onSubmit={verifier} noValidate className="flex flex-col gap-5 rounded-3xl border bg-card p-6 sm:p-8">
      <h3 className="text-h3">{textes.titreFormulaire}</h3>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          {etiquette("nom", textes.nom)}
          <Input {...champ("nom")} autoComplete="name" placeholder={textes.exempleNom} maxLength={80} required />
          {erreur("nom")}
        </div>
        <div className="flex flex-col gap-2">
          {etiquette("email", textes.email)}
          <Input {...champ("email")} type="email" autoComplete="email" placeholder={textes.exempleEmail} maxLength={254} required />
          {erreur("email")}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {etiquette("message", textes.message)}
        <Textarea {...champ("message")} placeholder={textes.exempleMessage} maxLength={2000} required />
        {erreur("message")}
      </div>

      {/* Champ piège (honeypot) : invisible pour les visiteurs, seuls les robots le remplissent */}
      <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="contact-site">{textes.piege}</label>
        <input id="contact-site" name="site" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <p aria-live="polite" className="empty:hidden flex items-center gap-1.5 text-petit font-medium text-erreur">
        {messageGeneral && (
          <>
            <CircleAlert className="size-4 shrink-0" aria-hidden />
            {messageGeneral}
          </>
        )}
      </p>

      <Button type="submit" disabled={enCours} className="self-start">
        {enCours ? <LoaderCircle className="animate-spin" aria-hidden /> : <Send aria-hidden />}
        {enCours ? textes.envoi : textes.bouton}
      </Button>
    </form>
  );
}
