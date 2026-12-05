"use client";

import { useState, useTransition } from "react";
import { AlertDialog } from "radix-ui";
import { CircleAlert, LoaderCircle, LogOut } from "lucide-react";
import { deconnecterPartout } from "@/app/admin/(protege)/securite/actions";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";

const t = textesAdmin.pageSecurite.partout;

// Bouton « Déconnecter tous les appareils », toujours précédé d'une confirmation.
// En cas de réussite, le serveur renvoie directement vers la page de connexion.
export function DeconnexionPartout() {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);
  const c = t.confirmation;

  const confirmer = () => {
    setErreur(false);
    demarrer(async () => {
      const { ok } = await deconnecterPartout();
      if (!ok) setErreur(true);
    });
  };

  return (
    <div className="flex flex-col items-start gap-4">
      <AlertDialog.Root>
        <AlertDialog.Trigger asChild>
          <Button type="button" variant="destructive" aria-disabled={enCours} onClick={(e) => enCours && e.preventDefault()}>
            {enCours ? <LoaderCircle className="animate-spin" aria-hidden /> : <LogOut aria-hidden />}
            {t.bouton}
          </Button>
        </AlertDialog.Trigger>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-secondary/60 backdrop-blur-sm" />
          <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl border bg-background p-6 shadow-lg sm:p-8">
            <AlertDialog.Title className="text-h3">{c.titre}</AlertDialog.Title>
            <AlertDialog.Description className="text-muted-foreground">{c.texte}</AlertDialog.Description>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <AlertDialog.Cancel asChild>
                <Button type="button" variant="ghost">
                  {c.annuler}
                </Button>
              </AlertDialog.Cancel>
              <AlertDialog.Action asChild>
                <Button type="button" variant="destructive" onClick={confirmer}>
                  {c.confirmer}
                </Button>
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
      <p role="status" className="text-petit font-medium text-erreur empty:hidden">
        {erreur && (
          <span className="flex items-center gap-1.5">
            <CircleAlert className="size-4 shrink-0" aria-hidden />
            {t.erreur}
          </span>
        )}
      </p>
    </div>
  );
}
