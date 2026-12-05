import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { ListeMessages } from "@/components/admin/messages/ListeMessages";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireMessagesAdmin } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

const t = textesAdmin.boiteMessages;

export const metadata: Metadata = { title: `${textesAdmin.modules.messages.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Messages » (/admin/messages) : messages du formulaire de contact.
// Adresse : ?filtre=non-lus pour les non lus seulement, ?page=2 pour la page suivante.
export default async function PageMessages({ searchParams }: PageProps<"/admin/messages">) {
  const recherche = await searchParams;
  const nonLusSeulement = recherche.filtre === "non-lus";
  const pageDemandee = Math.max(1, Math.min(1000, Number.parseInt(String(recherche.page ?? "1"), 10) || 1));
  const { messages, page, pages, total, nonLus } = await lireMessagesAdmin({ nonLusSeulement, page: pageDemandee }); // vérifie aussi que c'est bien l'administratrice

  const adresse = (p: number) =>
    `/admin/messages?${new URLSearchParams({ ...(nonLusSeulement ? { filtre: "non-lus" } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;
  const filtres = [
    { href: "/admin/messages", libelle: t.filtres.tous.replace("{n}", String(total)), actif: !nonLusSeulement },
    { href: "/admin/messages?filtre=non-lus", libelle: t.filtres.nonLus.replace("{n}", String(nonLus)), actif: nonLusSeulement },
  ];

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.messages.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>

      <nav aria-label={t.filtres.nom} data-filtres className="flex flex-wrap gap-2">
        {filtres.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            aria-current={f.actif ? "page" : undefined}
            className={cn(
              "rounded-full border px-4 py-2 text-petit font-medium no-underline",
              f.actif ? "border-secondary bg-secondary text-secondary-foreground" : "bg-background text-foreground hover:bg-muted",
            )}
          >
            {f.libelle}
          </Link>
        ))}
      </nav>

      <ListeMessages messages={messages} nonLus={nonLus} messageVide={nonLusSeulement ? t.aucunNonLu : t.aucun} />

      {pages > 1 && (
        <nav aria-label={t.pagination.nom} className="flex flex-wrap items-center justify-between gap-4">
          {page > 1 ? (
            <Button asChild variant="ghost" size="sm">
              <Link href={adresse(page - 1)}>
                <ChevronLeft aria-hidden />
                {t.pagination.precedente}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          <p className="text-petit text-muted-foreground">
            {t.pagination.page.replace("{page}", String(page)).replace("{pages}", String(pages))}
          </p>
          {page < pages ? (
            <Button asChild variant="ghost" size="sm">
              <Link href={adresse(page + 1)}>
                {t.pagination.suivante}
                <ChevronRight aria-hidden />
              </Link>
            </Button>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}
