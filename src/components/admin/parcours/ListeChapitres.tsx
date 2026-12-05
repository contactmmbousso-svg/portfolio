"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AlertDialog } from "radix-ui";
import { CircleAlert, Clapperboard, Pencil, Plus, Trash2 } from "lucide-react";
import { supprimerChapitre } from "@/app/admin/(protege)/experiences/actions";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesParcoursAdmin } from "@/lib/data/admin";

const t = textesAdmin.parcours.chapitres;

// Chapitres (années) de la salle de cinéma, du plus ancien au plus récent.
// « Modifier » ouvre la fiche du chapitre ; « Supprimer » agit tout de suite, après confirmation.
export function ListeChapitres({ chapitres }: { chapitres: DonneesParcoursAdmin["chapitres"] }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);

  // Après une suppression, le focus clavier va sur « Ajouter un chapitre » (le bouton utilisé n'existe plus)
  const focusApres = useRef(false);
  useEffect(() => {
    if (!focusApres.current) return;
    document.querySelector<HTMLElement>("[data-ajout-chapitre]")?.focus();
    focusApres.current = false;
  }, [chapitres]);

  const supprimer = (id: number) => {
    if (enCours) return;
    setErreur(false);
    focusApres.current = true;
    demarrer(async () => {
      const { ok } = await supprimerChapitre(id);
      setErreur(!ok);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <p role="status" aria-live="polite" className="text-petit font-medium text-erreur empty:hidden">
        {erreur && (
          <span className="flex items-center gap-1.5">
            <CircleAlert className="size-4 shrink-0" aria-hidden />
            {t.erreur}
          </span>
        )}
      </p>
      {chapitres.length === 0 && <p className="text-muted-foreground">{t.aucun}</p>}
      <ul className="grid gap-4 md:grid-cols-2">
        {chapitres.map((c) => (
          <li key={c.id} className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:p-6">
            <div className="flex items-start gap-4">
              <span className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-secondary px-4 font-heading font-extrabold text-secondary-foreground">
                <Clapperboard className="size-4" aria-hidden />
                {c.annee}
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="text-corps font-bold">{c.titre}</h3>
                <p className="text-petit text-muted-foreground">
                  {c.scenes} {c.scenes > 1 ? t.scenes : t.scene} · {c.photos} {c.photos > 1 ? t.photos : t.photo}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="secondary" size="sm">
                <Link href={`/admin/experiences/chapitres/${c.id}`}>
                  <Pencil aria-hidden />
                  {t.modifier}
                  <span className="sr-only"> : {c.annee}</span>
                </Link>
              </Button>
              <ConfirmerSuppression annee={c.annee} onConfirmer={() => supprimer(c.id)} />
            </div>
          </li>
        ))}
      </ul>
      <div>
        <Button asChild>
          <Link href="/admin/experiences/chapitres/nouveau" data-ajout-chapitre>
            <Plus aria-hidden />
            {t.ajouter}
          </Link>
        </Button>
      </div>
    </div>
  );
}

// Suppression définitive : toujours précédée d'une confirmation (REGLES_PROJET.md, section 5)
function ConfirmerSuppression({ annee, onConfirmer }: { annee: string; onConfirmer: () => void }) {
  const c = t.confirmation;
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button type="button" variant="ghost" size="sm" className="text-erreur">
          <Trash2 aria-hidden />
          {t.supprimer}
          <span className="sr-only"> : {annee}</span>
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-secondary/60 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl border bg-background p-6 shadow-lg sm:p-8">
          <AlertDialog.Title className="text-h3">{c.titre}</AlertDialog.Title>
          <AlertDialog.Description className="text-muted-foreground">{c.texte.replace("{annee}", annee)}</AlertDialog.Description>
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
