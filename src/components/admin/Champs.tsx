"use client";

import { useState, type ReactNode } from "react";
import { CircleAlert } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { cn } from "@/lib/utils";

const tf = textesAdmin.formulaire;

/** Traduit un code d'erreur (« tropLong:80 ») en phrase (« Trop long : 80 caractères maximum. »). */
export function messageErreur(code: string) {
  const [cle, n] = code.split(":");
  const modele = (tf.erreurs as Record<string, string>)[cle] ?? tf.erreurs.invalide;
  return modele.replace("{n}", n ?? "");
}

export function MessageErreurChamp({ id, code }: { id: string; code?: string }) {
  if (!code) return null;
  return (
    <p id={id} className="flex items-center gap-1.5 text-petit text-erreur">
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {messageErreur(code)}
    </p>
  );
}

type PropsChamp = {
  nom: string;
  libelle: string;
  valeur: string;
  max: number;
  erreur?: string;
  aide?: string;
  multiligne?: boolean;
  /** Hauteur d'un champ multiligne, en lignes. */
  lignes?: number;
  langue?: "fr" | "en";
  onModification?: (nom: string) => void;
};

// Champ texte de l'Admin (REGLES_DESIGN.md : étiquette au-dessus, 48 px, anneau orange, erreur rouge avec icône),
// avec un compteur de caractères qui passe en orange foncé près de la limite.
export function ChampTexte({ nom, libelle, valeur, max, erreur, aide, multiligne, lignes = 3, langue, onModification }: PropsChamp) {
  const [longueur, setLongueur] = useState(valeur.length);
  const id = `champ-${nom}`;
  const decrit = [aide && `${id}-aide`, erreur && `${id}-erreur`].filter(Boolean).join(" ") || undefined;
  const commun = {
    id,
    name: nom,
    defaultValue: valeur,
    maxLength: max,
    lang: langue,
    "aria-invalid": erreur ? true : undefined,
    "aria-describedby": decrit,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setLongueur(e.target.value.length);
      onModification?.(nom);
    },
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <Label htmlFor={id} className="text-petit font-bold">
          {libelle}
        </Label>
        <span aria-hidden className={cn("text-[0.75rem] tabular-nums text-muted-foreground", longueur > max * 0.9 && "font-bold text-lien")}>
          {longueur}/{max}
        </span>
      </div>
      {multiligne ? <Textarea {...commun} rows={lignes} /> : <Input {...commun} />}
      {aide && (
        <p id={`${id}-aide`} className="text-petit text-muted-foreground">
          {aide}
        </p>
      )}
      <MessageErreurChamp id={`${id}-erreur`} code={erreur} />
    </div>
  );
}

// Deux champs côte à côte : version française et version anglaise d'un même texte
export function ChampBilingue({
  base,
  libelle,
  valeurs,
  max,
  erreurs,
  aide,
  multiligne,
  lignes,
  onModification,
}: {
  base: string;
  libelle: string;
  valeurs: { fr: string; en: string };
  max: number;
  erreurs: Record<string, string>;
  aide?: string;
  multiligne?: boolean;
  lignes?: number;
  onModification?: (nom: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="pb-3 font-bold">{libelle}</legend>
      <div className="grid gap-4 md:grid-cols-2">
        {(["fr", "en"] as const).map((l) => (
          <ChampTexte
            key={l}
            nom={`${base}_${l}`}
            libelle={l === "fr" ? tf.francais : tf.anglais}
            valeur={valeurs[l]}
            max={max}
            erreur={erreurs[`${base}_${l}`]}
            aide={aide}
            multiligne={multiligne}
            lignes={lignes}
            langue={l}
            onModification={onModification}
          />
        ))}
      </div>
    </fieldset>
  );
}

// Case à cocher accessible (grande zone cliquable, couleur du thème)
export function CaseACocher({ nom, libelle, aide, coche }: { nom: string; libelle: string; aide?: string; coche: boolean }) {
  const id = `champ-${nom}`;
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        name={nom}
        type="checkbox"
        defaultChecked={coche}
        aria-describedby={aide ? `${id}-aide` : undefined}
        className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-primary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className="cursor-pointer font-medium">
          {libelle}
        </label>
        {aide && (
          <p id={`${id}-aide`} className="text-petit text-muted-foreground">
            {aide}
          </p>
        )}
      </div>
    </div>
  );
}

// Bloc d'un formulaire Admin : carte arrondie avec un titre
export function BlocFormulaire({ titre, children, id }: { titre: string; children: ReactNode; id?: string }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6 rounded-3xl border bg-card p-6 sm:p-8">
      <h2 id={id} className="text-h3">
        {titre}
      </h2>
      {children}
    </section>
  );
}
