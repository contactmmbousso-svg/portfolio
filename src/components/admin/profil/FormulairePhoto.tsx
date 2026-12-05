"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import Image from "next/image";
import imageCompression from "browser-image-compression";
import { CircleAlert, CircleCheck, ImageUp, LoaderCircle } from "lucide-react";
import { changerPhoto, type EtatProfil } from "@/app/admin/(protege)/profil/actions";
import { messageErreur } from "@/components/admin/Champs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { TYPES_PHOTO, verifierPhoto } from "@/lib/validations/schema-profil";

const t = textesAdmin.profil.photo;
const ETAT_INITIAL: EtatProfil = { statut: "repos" };

// Remplacement de la photo du Hero : l'image choisie est vérifiée (type, 2 Mo max), convertie en WebP
// et allégée sous 300 Ko dans le navigateur (REGLES_DESIGN.md, section 8), puis envoyée au serveur.
export function FormulairePhoto({ photoActuelle, alt }: { photoActuelle?: string; alt: string }) {
  const [etat, envoyer, enCours] = useActionState(changerPhoto, ETAT_INITIAL);
  const [fichier, setFichier] = useState<File | null>(null);
  const [apercu, setApercu] = useState<string | null>(null);
  const [erreurLocale, setErreurLocale] = useState<string | null>(null);
  const [preparation, setPreparation] = useState(false);

  // Libère l'aperçu (adresse temporaire en mémoire) quand il change
  useEffect(() => () => void (apercu && URL.revokeObjectURL(apercu)), [apercu]);

  const choisir = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const choisi = e.target.files?.[0];
    setErreurLocale(null);
    setFichier(null);
    setApercu(null);
    if (!choisi) return;
    const probleme = verifierPhoto(choisi);
    if (probleme) return setErreurLocale(probleme);

    setPreparation(true);
    try {
      const allegee = await imageCompression(choisi, { maxSizeMB: 0.29, maxWidthOrHeight: 1200, fileType: "image/webp", useWebWorker: true });
      const webp = new File([allegee], "portrait.webp", { type: "image/webp" });
      setFichier(webp);
      setApercu(URL.createObjectURL(webp));
    } catch {
      setErreurLocale("typePhoto");
    } finally {
      setPreparation(false);
    }
  };

  const soumettre = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!fichier) return setErreurLocale("photoVide");
    const formulaire = new FormData();
    formulaire.set("photo", fichier);
    startTransition(() => envoyer(formulaire));
  };

  // Après un envoi réussi, on repart de zéro (la nouvelle photo devient la « photo actuelle »)
  const [dernierSucces, setDernierSucces] = useState<number | undefined>();
  if (etat.statut === "succes" && etat.horodatage !== dernierSucces) {
    setDernierSucces(etat.horodatage);
    setFichier(null);
    setApercu(null);
  }

  const codeErreur = erreurLocale ?? (etat.statut === "erreur" ? etat.code : null);

  return (
    <form onSubmit={soumettre} className="flex flex-col gap-6 rounded-3xl border bg-card p-6 sm:p-8">
      <h2 className="text-h3">{t.titre}</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {[
          { titre: t.actuelle, src: photoActuelle, alt },
          ...(apercu ? [{ titre: t.apercu, src: apercu, alt: t.apercu }] : []),
        ].map((img) => (
          <figure key={img.titre} className="flex flex-col gap-2">
            <figcaption className="text-petit font-bold">{img.titre}</figcaption>
            <div className="relative aspect-[4/5] w-full max-w-64 overflow-hidden rounded-2xl border bg-muted">
              {img.src ? (
                <Image src={img.src} alt={img.alt} fill sizes="256px" className="object-cover object-top" unoptimized={img.src.startsWith("blob:")} />
              ) : (
                <p className="flex h-full items-center justify-center p-4 text-center text-petit text-muted-foreground">{t.aucune}</p>
              )}
            </div>
          </figure>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="champ-photo" className="text-petit font-bold">
          {t.choisir}
        </Label>
        {/* La clé change après chaque envoi réussi : React recrée le champ, vide */}
        <input
          key={dernierSucces}
          id="champ-photo"
          type="file"
          accept={TYPES_PHOTO.join(",")}
          onChange={choisir}
          aria-describedby="champ-photo-aide"
          className="block w-full cursor-pointer rounded-xl border border-input bg-background text-petit file:mr-4 file:h-12 file:cursor-pointer file:rounded-l-xl file:border-0 file:bg-muted file:px-4 file:font-medium file:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        />
        <p id="champ-photo-aide" className="text-petit text-muted-foreground">
          {t.aide}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={enCours || preparation || !fichier}>
          {enCours || preparation ? <LoaderCircle className="animate-spin" aria-hidden /> : <ImageUp aria-hidden />}
          {preparation ? t.compression : enCours ? t.envoi : t.envoyer}
        </Button>
        <p role="status" aria-live="polite" className="flex items-center gap-1.5 text-petit font-medium">
          {codeErreur && (
            <span className="flex items-center gap-1.5 text-erreur">
              <CircleAlert className="size-4 shrink-0" aria-hidden />
              {messageErreur(codeErreur)}
            </span>
          )}
          {!codeErreur && etat.statut === "succes" && !fichier && (
            <>
              <CircleCheck className="size-4 shrink-0 text-succes" aria-hidden />
              {t.succes}
            </>
          )}
        </p>
      </div>
    </form>
  );
}
