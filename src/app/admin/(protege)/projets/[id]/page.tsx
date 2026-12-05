import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireProjet } from "@/components/admin/projets/FormulaireProjet";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireProjetAdmin } from "@/lib/data/admin";

const t = textesAdmin.projets;

export const metadata: Metadata = { title: `${textesAdmin.modules.projets.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Fiche d'un projet : /admin/projets/nouveau (création) ou /admin/projets/12 (modification)
export default async function PageProjet({ params, searchParams }: PageProps<"/admin/projets/[id]">) {
  const [{ id }, recherche] = await Promise.all([params, searchParams]);
  const nouveau = id === "nouveau";
  if (!nouveau && !/^\d{1,12}$/.test(id)) notFound();

  const projet = await lireProjetAdmin(nouveau ? null : Number(id)); // vérifie aussi que c'est bien l'administratrice
  if (!projet) notFound();

  return (
    <>
      <div>
        <Link href="/admin/projets" className="inline-flex items-center gap-2 text-petit font-medium">
          <ArrowLeft className="size-4" aria-hidden />
          {t.fiche.retour}
        </Link>
      </div>
      <EnTeteAdmin surTitre={textesAdmin.modules.projets.titre} titre={nouveau ? t.fiche.nouveau : projet.textes.titre.fr}>
        <p>{t.fiche.introduction}</p>
      </EnTeteAdmin>
      {recherche.cree === "1" && (
        <p role="status" className="flex items-center gap-2 rounded-2xl border bg-card p-4 font-medium">
          <CircleCheck className="size-5 shrink-0 text-succes" aria-hidden />
          {t.fiche.cree}
        </p>
      )}
      {/* La clé change d'un projet à l'autre : le formulaire repart de zéro */}
      <FormulaireProjet key={projet.id ?? "nouveau"} projet={projet} />
    </>
  );
}
