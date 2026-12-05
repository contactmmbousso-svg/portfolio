import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Construction } from "lucide-react";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { MODULES } from "@/components/admin/modules";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { exigerAdministratrice } from "@/lib/auth-admin";

const t = textesAdmin.enConstruction;

// Page provisoire des modules pas encore construits (/admin/projets, /admin/seo…).
// Quand un module est créé à l'étape 12, son propre dossier (ex. admin/(protege)/projets/) prend le relais
// et cette page ne s'affiche plus pour lui. Une adresse inconnue renvoie une 404.
export const instant = false;

function trouverModule(cle: string) {
  return MODULES.find((m) => m.href === `/admin/${cle}` && !m.pret);
}

export async function generateMetadata({ params }: PageProps<"/admin/[module]">): Promise<Metadata> {
  const fiche = trouverModule((await params).module);
  return fiche ? { title: `${textesAdmin.modules[fiche.cle].titre} — ${textesAdmin.titreOnglet}` } : {};
}

export default async function ModuleAVenir({ params }: PageProps<"/admin/[module]">) {
  await exigerAdministratrice();
  const fiche = trouverModule((await params).module);
  if (!fiche) notFound();
  const textes = textesAdmin.modules[fiche.cle];
  const Icone = fiche.icone;

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textes.titre}>
        <p>{textes.description}</p>
      </EnTeteAdmin>
      <div className="flex flex-col items-start gap-6 rounded-3xl border border-dashed bg-card p-6 sm:p-8">
        <span className="relative flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Icone className="size-7" aria-hidden />
          <Construction className="absolute -right-1 -bottom-1 size-6 rounded-full bg-card p-1 text-lien" aria-hidden />
        </span>
        <p className="texte-lisible">{t.texte}</p>
        <Button variant="outline" asChild>
          <Link href="/admin" className="no-underline">
            <ArrowLeft aria-hidden /> {t.retour}
          </Link>
        </Button>
      </div>
    </>
  );
}
