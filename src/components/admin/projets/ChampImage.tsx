"use client";

import { useState } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import { CircleAlert, CircleCheck, ImageOff, LoaderCircle, Trash2 } from "lucide-react";
import { envoyerImageProjet } from "@/app/admin/(protege)/projets/actions";
import { messageErreur } from "@/components/admin/Champs";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { urlImage } from "@/lib/supabase/public";
import { TYPES_PHOTO, verifierPhoto } from "@/lib/validations/schema-profil";

const t = textesAdmin.projets.fiche.image;

type Etat = "repos" | "preparation" | "envoi" | "envoyee";

// Champ image d'un projet. Dès qu'une image est choisie : vérification (type, 2 Mo), conversion en WebP
// sous 300 Ko dans le navigateur (REGLES_DESIGN.md, section 8), puis envoi dans Supabase Storage.
// Le chemin obtenu est gardé dans un champ caché : il sera écrit dans la base au clic sur « Enregistrer ».
export function ChampImage({
  nom,
  libelle,
  valeur,
  alt,
  erreur,
  retirable = false,
  onModification,
  envoyer = envoyerImageProjet,
  contenir = false,
  format = "image/webp",
  aide = t.aide,
  onChemin,
}: {
  nom: string;
  libelle: string;
  valeur: string;
  alt: string;
  erreur?: string;
  retirable?: boolean;
  onModification?: (nom: string) => void;
  /** Server Action qui range l’image dans Storage (par défaut : dossier des projets). */
  envoyer?: (formulaire: FormData) => Promise<{ chemin?: string; code?: string }>;
  /** Vrai : image affichée en entier dans l'aperçu, sans être recadrée (ex. un logo). */
  contenir?: boolean;
  /** Format de l'image envoyée (WebP par défaut ; JPEG pour l'image de partage, lue par tous les réseaux). */
  format?: "image/webp" | "image/jpeg";
  /** Texte d'aide sous le champ (par défaut : règles des images de projets). */
  aide?: string;
  /** Appelé avec le nouveau chemin (image envoyée ou retirée), par exemple pour un aperçu. */
  onChemin?: (chemin: string) => void;
}) {
  const [chemin, setChemin] = useState(valeur);
  const [etat, setEtat] = useState<Etat>("repos");
  const [erreurLocale, setErreurLocale] = useState<string | null>(null);
  const id = `champ-${nom}`;
  const code = erreurLocale ?? erreur;
  const occupe = etat === "preparation" || etat === "envoi";

  const choisir = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const choisi = e.target.files?.[0];
    e.target.value = ""; // permet de rechoisir le même fichier après une erreur
    setErreurLocale(null);
    if (!choisi) return;
    const probleme = verifierPhoto(choisi);
    if (probleme) return setErreurLocale(probleme);

    try {
      setEtat("preparation");
      const allegee = await imageCompression(choisi, {
        maxSizeMB: 0.29,
        maxWidthOrHeight: 1600,
        fileType: format,
        useWebWorker: true,
      });
      setEtat("envoi");
      const formulaire = new FormData();
      formulaire.set("image", new File([allegee], format === "image/jpeg" ? "image.jpg" : "image.webp", { type: format }));
      const reponse = await envoyer(formulaire);
      if (!reponse.chemin) {
        setEtat("repos");
        return setErreurLocale(reponse.code ?? "inconnue");
      }
      setChemin(reponse.chemin);
      onChemin?.(reponse.chemin);
      setEtat("envoyee");
      onModification?.(nom);
    } catch {
      setEtat("repos");
      setErreurLocale("inconnue");
    }
  };

  const src = urlImage(chemin);

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={nom} value={chemin} />
      <p className="text-petit font-bold">{libelle}</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border bg-background sm:w-56">
          {src ? (
            <Image src={src} alt={alt} fill sizes="224px" className={contenir ? "object-contain p-4" : "object-cover"} />
          ) : (
            <span className="flex h-full items-center justify-center gap-2 text-petit text-muted-foreground">
              <ImageOff className="size-4" aria-hidden />
              {t.aucune}
            </span>
          )}
          {occupe && (
            <span className="absolute inset-0 flex items-center justify-center bg-background/70">
              <LoaderCircle className="size-6 animate-spin" aria-hidden />
            </span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label htmlFor={id} className="text-petit font-medium">
            {chemin ? t.changer : t.choisir}
          </label>
          <input
            id={id}
            type="file"
            accept={TYPES_PHOTO.join(",")}
            onChange={choisir}
            disabled={occupe}
            aria-invalid={code ? true : undefined}
            aria-describedby={`${id}-aide${code ? ` ${id}-erreur` : ""}`}
            className="block w-full cursor-pointer rounded-xl border border-input bg-background text-petit file:mr-4 file:h-12 file:cursor-pointer file:rounded-l-xl file:border-0 file:bg-muted file:px-4 file:font-medium file:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-wait"
          />
          <p id={`${id}-aide`} className="text-petit text-muted-foreground">
            {aide}
          </p>
          <p role="status" aria-live="polite" className="flex items-center gap-1.5 text-petit font-medium empty:hidden">
            {etat === "preparation" && t.preparation}
            {etat === "envoi" && t.envoi}
            {etat === "envoyee" && !code && (
              <>
                <CircleCheck className="size-4 shrink-0 text-succes" aria-hidden />
                {t.envoyee}
              </>
            )}
          </p>
          {code && (
            <p id={`${id}-erreur`} className="flex items-center gap-1.5 text-petit text-erreur">
              <CircleAlert className="size-4 shrink-0" aria-hidden />
              {messageErreur(code)}
            </p>
          )}
          {retirable && chemin && (
            <div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-erreur"
                disabled={occupe}
                onClick={() => {
                  setChemin("");
                  onChemin?.("");
                  setEtat("repos");
                  onModification?.(nom);
                }}
              >
                <Trash2 aria-hidden />
                {t.retirer}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
