import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FormulaireConnexion } from "@/components/admin/FormulaireConnexion";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireAdministratrice } from "@/lib/auth-admin";
import { lireProfil } from "@/lib/data/contenu";

const t = textesAdmin.connexion;

export const metadata: Metadata = { title: t.titreOnglet };

// La page lit la session (cookies) à chaque visite : elle n'est pas préparée à l'avance.
export const instant = false;

// Page de connexion de l'Admin : /admin/login (seule adresse /admin accessible sans être connectée).
export default async function PageConnexion() {
  // Déjà connectée en tant qu'administratrice ? Directement au tableau de bord.
  if (await lireAdministratrice()) redirect("/admin");
  const profil = await lireProfil("fr");

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-16">
      {/* Grand cercle orange décoratif, comme sur le site */}
      <span aria-hidden className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-primary/15" />

      <div className="relative flex w-full max-w-md flex-col gap-8">
        <p className="font-heading text-h3 font-extrabold">
          {profil.nomLogo}
          <span className="text-primary">.</span>
        </p>

        <div className="flex flex-col gap-6 rounded-3xl border bg-card p-6 shadow-[0_24px_60px_-32px_color-mix(in_srgb,var(--encre),transparent_60%)] sm:p-8">
          <div className="flex flex-col gap-2">
            <p className="text-petit font-medium uppercase tracking-widest text-lien">{t.surTitre}</p>
            <h1 className="text-h2">{t.titre}</h1>
            <p className="text-muted-foreground">{t.introduction}</p>
          </div>
          <FormulaireConnexion />
        </div>

        <Link href="/fr" className="inline-flex items-center gap-2 self-start font-medium text-muted-foreground no-underline hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden />
          {t.retourSite}
        </Link>
      </div>
    </main>
  );
}
