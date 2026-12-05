"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertDialog } from "radix-ui";
import { ArrowDown, ArrowUp, ArrowUpRight, CircleAlert, Eye, EyeOff, ImageOff, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import { changerPublication, deplacerProjet, supprimerProjet } from "@/app/admin/(protege)/projets/actions";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { DonneesProjetsAdmin } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

const t = textesAdmin.projets.liste;
const nouvelOnglet = textesAdmin.menu.nouvelOnglet;

// Liste des projets dans l'Admin. Chaque bouton agit tout de suite (pas de bouton « Enregistrer ») :
// la Server Action écrit dans la base, vide le cache du site et relit la page.
export function ListeProjets({ projets }: { projets: DonneesProjetsAdmin["projets"] }) {
  const [enCours, demarrer] = useTransition();
  const [action, setAction] = useState<string | null>(null); // bouton qui travaille (pour son indicateur)
  const [erreur, setErreur] = useState(false);

  // Bouton à qui rendre le focus clavier une fois la liste relue (ex. après une suppression)
  const focusEnAttente = useRef<string | null>(null);
  useEffect(() => {
    if (!focusEnAttente.current) return;
    document.querySelector<HTMLElement>(focusEnAttente.current)?.focus();
    focusEnAttente.current = null;
  }, [projets]);

  // Les boutons ne sont pas désactivés pendant une action (le focus clavier serait perdu) : un 2e clic est ignoré
  const lancer = (cle: string, travail: () => Promise<{ ok: boolean }>, focusApres?: string) => {
    if (enCours) return;
    setErreur(false);
    setAction(cle);
    focusEnAttente.current = focusApres ?? null;
    demarrer(async () => {
      const { ok } = await travail();
      setErreur(!ok);
      setAction(null);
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

      {projets.length === 0 && <p className="text-muted-foreground">{t.aucun}</p>}

      <ol className="flex flex-col gap-4">
        {projets.map((p, i) => {
          const occupe = (cle: string) => enCours && action === `${cle}-${p.id}`;
          return (
            <li
              key={p.id}
              data-projet={p.id}
              className="flex flex-col gap-4 rounded-2xl border bg-card p-4 sm:flex-row sm:items-center sm:p-6"
            >
              {/* Vignette */}
              <div
                className={cn(
                  "relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:block sm:w-40",
                  !p.image && "hidden",
                )}
              >
                {p.image ? (
                  <Image src={p.image} alt={p.alt} fill sizes="160px" className={cn("object-cover", !p.publie && "opacity-60 grayscale")} />
                ) : (
                  <span className="flex h-full items-center justify-center gap-2 text-petit text-muted-foreground">
                    <ImageOff className="size-4" aria-hidden />
                    {t.sansImage}
                  </span>
                )}
              </div>

              {/* Titre et état */}
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-petit font-extrabold text-primary-foreground">
                    {i + 1}
                  </span>
                  <h3 className="text-corps font-bold">{p.titre}</h3>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full px-3 py-1 text-etiquette font-bold",
                      p.publie ? "bg-primary text-primary-foreground" : "border bg-muted text-muted-foreground",
                    )}
                  >
                    {p.publie ? <Eye className="size-3.5" aria-hidden /> : <EyeOff className="size-3.5" aria-hidden />}
                    {p.publie ? t.publie : t.masque}
                  </span>
                </div>
                <p className="text-petit text-muted-foreground">{[p.categorie, p.annee].filter(Boolean).join(" · ")}</p>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <Button asChild variant="secondary" size="sm">
                  <Link href={`/admin/projets/${p.id}`}>
                    <Pencil aria-hidden />
                    {t.modifier}
                    <span className="sr-only"> : {p.titre}</span>
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  data-action="publication"
                  aria-disabled={enCours || undefined}
                  onClick={() =>
                    lancer(
                      `publication-${p.id}`,
                      () => changerPublication(p.id, !p.publie),
                      `[data-projet="${p.id}"] [data-action="publication"]`,
                    )
                  }
                >
                  {occupe("publication") ? (
                    <LoaderCircle className="animate-spin" aria-hidden />
                  ) : p.publie ? (
                    <EyeOff aria-hidden />
                  ) : (
                    <Eye aria-hidden />
                  )}
                  {p.publie ? t.masquer : t.publier}
                  <span className="sr-only"> : {p.titre}</span>
                </Button>
                {p.publie && (
                  <Button asChild variant="ghost" size="icon-sm">
                    <a
                      href={`/fr/projets/${p.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${t.voir} : ${p.titre} ${nouvelOnglet}`}
                    >
                      <ArrowUpRight aria-hidden />
                    </a>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  data-action="monter"
                  disabled={i === 0}
                  aria-disabled={enCours || undefined}
                  aria-label={`${t.monter} : ${p.titre}`}
                  onClick={() =>
                    lancer(
                      `monter-${p.id}`,
                      () => deplacerProjet(p.id, -1),
                      `[data-projet="${p.id}"] [data-action="${i - 1 === 0 ? "descendre" : "monter"}"]`,
                    )
                  }
                >
                  {occupe("monter") ? <LoaderCircle className="animate-spin" aria-hidden /> : <ArrowUp aria-hidden />}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  data-action="descendre"
                  disabled={i === projets.length - 1}
                  aria-disabled={enCours || undefined}
                  aria-label={`${t.descendre} : ${p.titre}`}
                  onClick={() =>
                    lancer(
                      `descendre-${p.id}`,
                      () => deplacerProjet(p.id, 1),
                      `[data-projet="${p.id}"] [data-action="${i + 1 === projets.length - 1 ? "monter" : "descendre"}"]`,
                    )
                  }
                >
                  {occupe("descendre") ? <LoaderCircle className="animate-spin" aria-hidden /> : <ArrowDown aria-hidden />}
                </Button>
                <ConfirmerSuppression
                  titre={p.titre}
                  onConfirmer={() => lancer(`supprimer-${p.id}`, () => supprimerProjet(p.id), "[data-ajout-projet]")}
                />
              </div>
            </li>
          );
        })}
      </ol>

      <div>
        <Button asChild>
          <Link href="/admin/projets/nouveau" data-ajout-projet>
            <Plus aria-hidden />
            {t.ajouter}
          </Link>
        </Button>
      </div>
    </div>
  );
}

// Suppression définitive : toujours précédée d'une confirmation (REGLES_PROJET.md, section 5)
function ConfirmerSuppression({ titre, onConfirmer }: { titre: string; onConfirmer: () => void }) {
  const c = t.confirmation;
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`${t.supprimer} : ${titre}`} className="text-erreur">
          <Trash2 aria-hidden />
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-secondary/60 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl border bg-background p-6 shadow-lg sm:p-8">
          <AlertDialog.Title className="text-h3">{c.titre}</AlertDialog.Title>
          <AlertDialog.Description className="text-muted-foreground">{c.texte.replace("{titre}", titre)}</AlertDialog.Description>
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
