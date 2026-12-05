import Link from "next/link";
import { ArrowRight, ArrowUpRight, FolderKanban, Inbox, Route, Sparkles, type LucideIcon } from "lucide-react";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { MODULES } from "@/components/admin/modules";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { lireTableauDeBord } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

const t = textesAdmin.accueil;

export const instant = false;

// Date et heure d'un message, à l'heure de Dakar (ex. « 5 déc. 2026, 14:20 »)
const formatDate = new Intl.DateTimeFormat("fr", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Dakar" });

// Tableau de bord de l'Admin (/admin) : chiffres clés, derniers messages, raccourcis vers les modules.
export default async function TableauDeBord() {
  const admin = await exigerAdministratrice();
  const { prenom, chiffres, derniersMessages } = await lireTableauDeBord();

  const cartesChiffres: { valeur: number; libelle: string; detail?: string; icone: LucideIcon; href: string; enAvant?: boolean }[] = [
    { valeur: chiffres.messagesNonLus, libelle: t.chiffres.messagesNonLus, icone: Inbox, href: "/admin/messages", enAvant: chiffres.messagesNonLus > 0 },
    {
      valeur: chiffres.projetsPublies,
      libelle: t.chiffres.projetsPublies,
      detail: `${t.chiffres.surTotal} ${chiffres.projets}`,
      icone: FolderKanban,
      href: "/admin/projets",
    },
    { valeur: chiffres.competences, libelle: t.chiffres.competences, icone: Sparkles, href: "/admin/competences" },
    { valeur: chiffres.experiences, libelle: t.chiffres.experiences, icone: Route, href: "/admin/experiences" },
  ];

  const raccourcis = MODULES.filter((m) => m.groupe !== "principal");

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={<>{t.bonjour} {prenom || admin.email}<span className="text-primary">.</span></>}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>

      {/* --- Chiffres clés --- */}
      <section aria-labelledby="titre-chiffres" className="flex flex-col gap-4">
        <h2 id="titre-chiffres" className="text-h3">
          {t.chiffres.titre}
        </h2>
        <ul className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {cartesChiffres.map((c) => {
            const Icone = c.icone;
            return (
              <li key={c.href}>
                <Link
                  href={c.href}
                  className={cn(
                    "group flex h-full flex-col gap-4 rounded-3xl border p-4 text-foreground sm:p-6 no-underline transition-[box-shadow,border-color] hover:border-primary hover:shadow-[0_12px_32px_-16px_color-mix(in_srgb,var(--encre),transparent_60%)]",
                    c.enAvant ? "border-primary bg-primary text-primary-foreground" : "bg-card"
                  )}
                >
                  <span
                    className={cn(
                      "flex size-10 items-center justify-center rounded-full",
                      c.enAvant ? "bg-primary-foreground/10" : "bg-primary text-primary-foreground"
                    )}
                  >
                    <Icone className="size-5" aria-hidden />
                  </span>
                  <span className="flex flex-col">
                    <span className="font-heading text-h2 font-extrabold leading-none">{c.valeur}</span>
                    <span className="pt-2 font-medium">{c.libelle}</span>
                    {c.detail && <span className={cn("text-petit", !c.enAvant && "text-muted-foreground")}>{c.detail}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-8 xl:grid-cols-[1fr_22rem]">
        {/* --- Derniers messages --- */}
        <section aria-labelledby="titre-messages" className="flex flex-col gap-4 rounded-3xl border bg-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="titre-messages" className="text-h3">
              {t.messages.titre}
            </h2>
            <Button variant="link" asChild>
              <Link href="/admin/messages">
                {t.messages.voirTout} <ArrowRight aria-hidden />
              </Link>
            </Button>
          </div>
          {derniersMessages.length === 0 ? (
            <p className="text-muted-foreground">{t.messages.aucun}</p>
          ) : (
            <ul className="flex flex-col divide-y">
              {derniersMessages.map((m) => (
                <li key={m.id} className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-bold">{m.nom}</span>
                    {!m.lu && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[0.75rem] font-bold text-primary-foreground">{t.messages.nouveau}</span>
                    )}
                    <time dateTime={m.creeLe} className="ml-auto text-petit text-muted-foreground">
                      {formatDate.format(new Date(m.creeLe))}
                    </time>
                  </div>
                  <span className="text-petit text-muted-foreground">{m.email}</span>
                  <p className="line-clamp-2">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* --- Le site en ligne --- */}
        <section aria-labelledby="titre-site" className="flex flex-col gap-4 self-start rounded-3xl bg-muted p-6 sm:p-8">
          <h2 id="titre-site" className="text-h3">
            {t.site.titre}
          </h2>
          <p className="text-muted-foreground">{t.site.texte}</p>
          <div className="flex flex-col gap-3">
            {[
              { href: "/fr", libelle: t.site.francais },
              { href: "/en", libelle: t.site.anglais },
            ].map((l) => (
              <Button key={l.href} variant="outline" asChild>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="no-underline">
                  {l.libelle} <ArrowUpRight aria-hidden />
                  <span className="sr-only">{textesAdmin.menu.nouvelOnglet}</span>
                </a>
              </Button>
            ))}
          </div>
        </section>
      </div>

      {/* --- Raccourcis vers les modules --- */}
      <section aria-labelledby="titre-raccourcis" className="flex flex-col gap-4">
        <h2 id="titre-raccourcis" className="text-h3">
          {t.raccourcis.titre}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {raccourcis.map((m) => {
            const Icone = m.icone;
            const textes = textesAdmin.modules[m.cle];
            return (
              <li key={m.cle}>
                <Link
                  href={m.href}
                  className="group flex h-full items-start gap-4 rounded-3xl border bg-card p-5 text-foreground no-underline transition-[box-shadow,border-color] hover:border-primary hover:shadow-[0_12px_32px_-16px_color-mix(in_srgb,var(--encre),transparent_60%)]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-lien transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icone className="size-5" aria-hidden />
                  </span>
                  <span className="flex flex-1 flex-col gap-1">
                    <span className="flex items-center gap-2 font-heading font-bold">
                      {textes.titre}
                      {!m.pret && (
                        <span className="rounded-full border px-2 py-0.5 font-sans text-[0.75rem] font-medium text-muted-foreground">
                          {t.raccourcis.bientot}
                        </span>
                      )}
                    </span>
                    <span className="text-petit text-muted-foreground">{textes.description}</span>
                  </span>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-lien transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
