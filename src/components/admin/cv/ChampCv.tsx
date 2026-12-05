"use client";

import { useState } from "react";
import { AlertDialog } from "radix-ui";
import { CircleAlert, CircleCheck, ExternalLink, FileText, LoaderCircle, Trash2 } from "lucide-react";
import { preparerEnvoiCv } from "@/app/admin/(protege)/cv/actions";
import { messageErreur } from "@/components/admin/Champs";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { clientPublic, urlDocument } from "@/lib/supabase/public";
import { verifierPdf } from "@/lib/validations/schema-cv";

const t = textesAdmin.cv.fichier;

type Etat = "repos" | "envoi" | "envoye" | "retire";

/** Date d'envoi, lue dans le nom du fichier (cv/<horodatage>-<hasard>.pdf). */
function dateEnvoi(chemin: string) {
  const horodatage = Number(/^cv\/(\d+)-/.exec(chemin)?.[1]);
  if (!horodatage) return null;
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(horodatage));
}

// Champ du CV. Dès qu'un PDF est choisi : vérification (type, 5 Mo), puis envoi direct dans Supabase Storage
// avec une autorisation à usage unique donnée par le serveur. Le chemin obtenu est gardé dans un champ caché :
// il sera écrit dans la base (après une nouvelle vérification sur le serveur) au clic sur « Enregistrer ».
export function ChampCv({ valeur, erreur, onModification }: { valeur: string; erreur?: string; onModification?: (nom: string) => void }) {
  const [chemin, setChemin] = useState(valeur);
  const [etat, setEtat] = useState<Etat>("repos");
  const [erreurLocale, setErreurLocale] = useState<string | null>(null);
  const id = "champ-cv_url";
  const code = erreurLocale ?? erreur;
  const occupe = etat === "envoi";

  const choisir = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const choisi = e.target.files?.[0];
    e.target.value = ""; // permet de rechoisir le même fichier après une erreur
    setErreurLocale(null);
    if (!choisi) return;
    const probleme = verifierPdf(choisi);
    if (probleme) return setErreurLocale(probleme);

    try {
      setEtat("envoi");
      const { chemin: reserve, jeton } = await preparerEnvoiCv();
      if (!reserve || !jeton) throw new Error();
      const { error } = await clientPublic().storage.from("documents").uploadToSignedUrl(reserve, jeton, choisi, {
        contentType: "application/pdf",
        // Copie gardée 5 min par le CDN (1 h par défaut) : un CV retiré ou remplacé disparaît vite
        cacheControl: "300",
      });
      if (error) throw error;
      setChemin(reserve);
      setEtat("envoye");
      onModification?.("cv_url");
    } catch {
      setEtat("repos");
      setErreurLocale("inconnue");
    }
  };

  const retirer = () => {
    setChemin("");
    setEtat("retire");
    setErreurLocale(null);
    onModification?.("cv_url");
  };

  const lien = urlDocument(chemin);
  const date = dateEnvoi(chemin);

  return (
    <div className="flex flex-col gap-4">
      <input type="hidden" name="cv_url" value={chemin} />

      <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-background p-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted">
          {occupe ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <FileText className="size-5" aria-hidden />}
        </span>
        {lien ? (
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="font-bold">
              {t.actuel}
              {date && <span className="font-normal text-muted-foreground"> · {t.envoyeLe.replace("{date}", date)}</span>}
            </p>
            <a href={lien} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 self-start text-petit">
              {t.ouvrir}
              <ExternalLink className="size-4" aria-hidden />
              <span className="sr-only"> {textesAdmin.menu.nouvelOnglet}</span>
            </a>
          </div>
        ) : (
          <p className="min-w-0 flex-1 text-muted-foreground">{t.aucun}</p>
        )}
        {lien && <ConfirmerRetrait desactive={occupe} onConfirmer={retirer} />}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-petit font-medium">
          {chemin ? t.changer : t.choisir}
        </label>
        <input
          id={id}
          type="file"
          accept="application/pdf,.pdf"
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
          {(etat === "envoye" || etat === "retire") && !code && (
            <>
              <CircleCheck className="size-4 shrink-0 text-succes" aria-hidden />
              {etat === "envoye" ? t.envoye : t.retire}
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
  );
}

// Retrait du CV : toujours précédé d'une confirmation (REGLES_PROJET.md, section 5)
function ConfirmerRetrait({ desactive, onConfirmer }: { desactive: boolean; onConfirmer: () => void }) {
  const c = t.confirmation;
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button type="button" variant="ghost" size="sm" className="text-erreur" disabled={desactive}>
          <Trash2 aria-hidden />
          {t.retirer}
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-secondary/60 backdrop-blur-sm" />
        <AlertDialog.Content
          onCloseAutoFocus={(e) => {
            // Le bouton « Retirer » disparaît : le focus va sur le choix d'un nouveau fichier
            e.preventDefault();
            document.getElementById("champ-cv_url")?.focus();
          }}
          className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl border bg-background p-6 shadow-lg sm:p-8"
        >
          <AlertDialog.Title className="text-h3">{c.titre}</AlertDialog.Title>
          <AlertDialog.Description className="text-muted-foreground">{c.texte}</AlertDialog.Description>
          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <AlertDialog.Cancel asChild>
              <Button type="button" variant="ghost">
                {c.annuler}
              </Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button type="button" variant="destructive" onClick={onConfirmer}>
                {c.confirmer}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
