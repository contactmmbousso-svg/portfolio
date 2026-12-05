import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireChapitre } from "@/components/admin/parcours/FormulaireChapitre";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireChapitreAdmin } from "@/lib/data/admin";

const t = textesAdmin.parcours.chapitre;

export const metadata: Metadata = { title: `${textesAdmin.modules.experiences.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Fiche d'un chapitre de la salle de cinéma : /admin/experiences/chapitres/nouveau ou /admin/experiences/chapitres/3
export default async function PageChapitre({ params, searchParams }: PageProps<"/admin/experiences/chapitres/[id]">) {
  const [{ id }, recherche] = await Promise.all([params, searchParams]);
  const nouveau = id === "nouveau";
  if (!nouveau && !/^\d{1,12}$/.test(id)) notFound();

  const chapitre = await lireChapitreAdmin(nouveau ? null : Number(id)); // vérifie aussi que c'est bien l'administratrice
  if (!chapitre) notFound();

  return (
    <>
      <div>
        <Link href="/admin/experiences" className="inline-flex items-center gap-2 text-petit font-medium">
          <ArrowLeft className="size-4" aria-hidden />
          {t.retour}
        </Link>
      </div>
      <EnTeteAdmin
        surTitre={textesAdmin.modules.experiences.titre}
        titre={nouveau ? t.nouveau : `${chapitre.annee} — ${chapitre.titre.fr}`}
      >
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      {recherche.cree === "1" && (
        <p role="status" className="flex items-center gap-2 rounded-2xl border bg-card p-4 font-medium">
          <CircleCheck className="size-5 shrink-0 text-succes" aria-hidden />
          {t.cree}
        </p>
      )}
      {/* La clé change d'un chapitre à l'autre : le formulaire repart de zéro */}
      <FormulaireChapitre key={chapitre.id ?? "nouveau"} chapitre={chapitre} />
    </>
  );
}
