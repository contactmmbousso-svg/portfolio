import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";

const t = textesAdmin.introuvable;

// Page 404 de l'Admin (étape 14) : adresse inconnue (/admin/nimporte-quoi) ou élément supprimé
// (/admin/projets/999). Elle s'affiche dans l'Admin, avec le menu, au lieu de la page anglaise par défaut de Next.js.
export default function AdminIntrouvable() {
  return (
    <>
      {/* Titre de l'onglet : écrit ici, car Next.js ne l'applique pas toujours aux pages 404 */}
      <title>{t.titreOnglet}</title>
      <EnTeteAdmin surTitre={t.surTitre} titre={t.titre}>
        <p>{t.texte}</p>
      </EnTeteAdmin>
      <div className="flex flex-col items-start gap-6 rounded-3xl border border-dashed bg-card p-6 sm:p-8">
        <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <SearchX className="size-7" aria-hidden />
        </span>
        <Button variant="outline" asChild>
          <Link href="/admin" className="no-underline">
            <ArrowLeft aria-hidden /> {t.retour}
          </Link>
        </Button>
      </div>
    </>
  );
}
