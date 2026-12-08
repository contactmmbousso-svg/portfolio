"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle, VideoOff } from "lucide-react";
import { preparerEnvoiVideo } from "@/app/admin/(protege)/creations/actions";
import { messageErreur } from "@/components/admin/Champs";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { clientPublic, urlVideo } from "@/lib/supabase/public";
import { TYPES_VIDEO, verifierVideo } from "@/lib/validations/schema-creations";

const t = textesAdmin.creations.publicites.video;

type Etat = "repos" | "envoi" | "envoyee";

// Champ vidéo d'une publicité. Dès qu'une vidéo est choisie : vérification (MP4/WebM, 50 Mo), autorisation
// d'envoi demandée au serveur, puis envoi direct du navigateur vers Supabase Storage (bucket « videos »).
// Le chemin obtenu est gardé dans un champ caché : il sera écrit dans la base au clic sur « Enregistrer ».
export function ChampVideo({
  nom,
  valeur,
  erreur,
  onModification,
}: {
  nom: string;
  valeur: string;
  erreur?: string;
  onModification?: (nom: string) => void;
}) {
  const [chemin, setChemin] = useState(valeur);
  const [etat, setEtat] = useState<Etat>("repos");
  const [erreurLocale, setErreurLocale] = useState<string | null>(null);
  const id = `champ-${nom}`;
  const code = erreurLocale ?? erreur;
  const occupe = etat === "envoi";

  const choisir = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const choisi = e.target.files?.[0];
    e.target.value = ""; // permet de rechoisir le même fichier après une erreur
    setErreurLocale(null);
    if (!choisi) return;
    const probleme = verifierVideo(choisi);
    if (probleme) return setErreurLocale(probleme);

    try {
      setEtat("envoi");
      const autorisation = await preparerEnvoiVideo({ type: choisi.type, taille: choisi.size });
      if (!autorisation.chemin || !autorisation.jeton) {
        setEtat("repos");
        return setErreurLocale(autorisation.code ?? "inconnue");
      }
      const { error } = await clientPublic()
        .storage.from("videos")
        .uploadToSignedUrl(autorisation.chemin, autorisation.jeton, choisi, { contentType: choisi.type });
      if (error) {
        setEtat("repos");
        return setErreurLocale("inconnue");
      }
      setChemin(autorisation.chemin);
      setEtat("envoyee");
      onModification?.(nom);
    } catch {
      setEtat("repos");
      setErreurLocale("inconnue");
    }
  };

  const src = urlVideo(chemin);

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name={nom} value={chemin} />
      <p className="text-petit font-bold">{t.titre}</p>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl border bg-secondary sm:w-56">
          {src ? (
            <video key={src} src={src} controls preload="metadata" className="h-full w-full object-contain" />
          ) : (
            <span className="flex h-full items-center justify-center gap-2 bg-background text-petit text-muted-foreground">
              <VideoOff className="size-4" aria-hidden />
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
            accept={TYPES_VIDEO.join(",")}
            onChange={choisir}
            disabled={occupe}
            aria-invalid={code ? true : undefined}
            aria-describedby={`${id}-aide${code ? ` ${id}-erreur` : ""}`}
            className="block w-full cursor-pointer rounded-xl border border-input bg-background text-petit file:mr-4 file:h-12 file:cursor-pointer file:rounded-l-xl file:border-0 file:bg-muted file:px-4 file:font-medium file:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-wait"
          />
          <p id={`${id}-aide`} className="text-petit text-muted-foreground">
            {t.aide}
          </p>
          <p role="status" aria-live="polite" className="flex items-center gap-1.5 text-petit font-medium empty:hidden">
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
        </div>
      </div>
    </div>
  );
}
