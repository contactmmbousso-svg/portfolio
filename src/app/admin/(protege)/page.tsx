import Link from "next/link";
import { ArrowUpRight, LogOut } from "lucide-react";
import { seDeconnecter } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { exigerAdministratrice } from "@/lib/auth-admin";

const t = textesAdmin.accueil;

export const instant = false;

// Page d'accueil provisoire de l'Admin (/admin) : elle prouve que la connexion fonctionne.
// Le vrai tableau de bord (menu latéral, raccourcis) sera construit à l'étape 11.
export default async function AccueilAdmin() {
  const admin = await exigerAdministratrice();

  return (
    <main className="conteneur flex min-h-svh flex-col justify-center gap-8 py-16">
      <div className="flex flex-col gap-3">
        <p className="text-petit font-medium uppercase tracking-widest text-lien">{t.surTitre}</p>
        <h1>{t.titre}</h1>
        <p className="texte-lisible text-muted-foreground">
          {t.connecteeEn} <strong className="text-foreground">{admin.email}</strong>
        </p>
        <p className="texte-lisible text-muted-foreground">{t.texte}</p>
      </div>
      <div className="flex flex-wrap gap-4">
        <Button variant="outline" asChild>
          <Link href="/fr" className="no-underline">
            {t.voirSite} <ArrowUpRight aria-hidden />
          </Link>
        </Button>
        <form action={seDeconnecter}>
          <Button type="submit">
            <LogOut aria-hidden />
            {t.deconnexion}
          </Button>
        </form>
      </div>
    </main>
  );
}
