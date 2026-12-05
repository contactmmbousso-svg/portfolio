"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { AlertDialog } from "radix-ui";
import { CheckCheck, CircleAlert, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { marquerMessage, supprimerMessage, toutMarquerLu } from "@/app/admin/(protege)/messages/actions";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import type { ApercuMessage } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

const t = textesAdmin.boiteMessages;
const formatDate = new Intl.DateTimeFormat("fr", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Dakar" });

// Messages reçus : lecture, réponse par e-mail, lu / non lu, suppression (toujours confirmée).
// Le contenu vient des visiteurs : il est affiché comme du texte, jamais interprété.
export function ListeMessages({ messages, nonLus, messageVide }: { messages: ApercuMessage[]; nonLus: number; messageVide: string }) {
  const [enCours, demarrer] = useTransition();
  const [erreur, setErreur] = useState(false);

  // Après une suppression, le focus clavier va sur le message suivant (ou sur le filtre s'il n'en reste plus)
  const focusApres = useRef<number | null>(null);
  useEffect(() => {
    if (focusApres.current === null) return;
    const articles = document.querySelectorAll<HTMLElement>("[data-message]");
    const cible = articles[Math.min(focusApres.current, articles.length - 1)] ?? document.querySelector<HTMLElement>("[data-filtres] a");
    cible?.focus();
    focusApres.current = null;
  }, [messages]);

  const agir = (action: () => Promise<{ ok: boolean }>) => {
    if (enCours) return;
    setErreur(false);
    demarrer(async () => {
      const { ok } = await action();
      setErreur(!ok);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p role="status" aria-live="polite" className="text-petit font-medium text-erreur empty:hidden">
          {erreur && (
            <span className="flex items-center gap-1.5">
              <CircleAlert className="size-4 shrink-0" aria-hidden />
              {t.erreur}
            </span>
          )}
        </p>
        {nonLus > 0 && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="ml-auto"
            aria-disabled={enCours}
            onClick={() => agir(toutMarquerLu)}
          >
            <CheckCheck aria-hidden />
            {t.toutMarquerLu}
          </Button>
        )}
      </div>

      {messages.length === 0 && <p className="rounded-3xl border bg-card p-6 text-muted-foreground sm:p-8">{messageVide}</p>}

      <ul className="flex flex-col gap-4">
        {messages.map((m, i) => (
          <li key={m.id}>
            <article
              data-message
              tabIndex={-1}
              aria-labelledby={`message-${m.id}`}
              className={cn(
                "flex flex-col gap-4 rounded-3xl border bg-card p-6 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:p-8",
                !m.lu && "border-primary",
              )}
            >
              <header className="flex flex-wrap items-start gap-x-4 gap-y-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 id={`message-${m.id}`} className="flex flex-wrap items-center gap-2 text-corps font-bold">
                    {m.nom}
                    {!m.lu && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-etiquette font-bold text-primary-foreground">
                        {t.nouveau}
                      </span>
                    )}
                  </h2>
                  <a href={`mailto:${m.email}`} className="text-petit break-all">
                    {m.email}
                  </a>
                </div>
                <p className="ml-auto text-petit text-muted-foreground">
                  <span className="sr-only">{t.recuLe} </span>
                  <time dateTime={m.creeLe}>{formatDate.format(new Date(m.creeLe))}</time>
                </p>
              </header>

              <p className="texte-lisible whitespace-pre-line break-words">{m.message}</p>

              <div className="flex flex-wrap items-center gap-2">
                <Button asChild size="sm">
                  <a href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(t.objetReponse)}`} className="no-underline">
                    <Reply aria-hidden />
                    {t.repondre}
                    <span className="sr-only"> ({t.de.replace("{nom}", m.nom)})</span>
                  </a>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-disabled={enCours}
                  onClick={() => agir(() => marquerMessage(m.id, !m.lu))}
                >
                  {m.lu ? <Mail aria-hidden /> : <MailOpen aria-hidden />}
                  {m.lu ? t.marquerNonLu : t.marquerLu}
                  <span className="sr-only"> ({t.de.replace("{nom}", m.nom)})</span>
                </Button>
                <ConfirmerSuppression
                  nom={m.nom}
                  onConfirmer={() => {
                    focusApres.current = i;
                    agir(() => supprimerMessage(m.id));
                  }}
                />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Suppression définitive : toujours précédée d'une confirmation (REGLES_PROJET.md, section 5)
function ConfirmerSuppression({ nom, onConfirmer }: { nom: string; onConfirmer: () => void }) {
  const c = t.confirmation;
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <Button type="button" variant="ghost" size="sm" className="text-erreur">
          <Trash2 aria-hidden />
          {t.supprimer}
          <span className="sr-only"> ({t.de.replace("{nom}", nom)})</span>
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-secondary/60 backdrop-blur-sm" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-3xl border bg-background p-6 shadow-lg sm:p-8">
          <AlertDialog.Title className="text-h3">{c.titre}</AlertDialog.Title>
          <AlertDialog.Description className="text-muted-foreground">{c.texte.replace("{nom}", nom)}</AlertDialog.Description>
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
