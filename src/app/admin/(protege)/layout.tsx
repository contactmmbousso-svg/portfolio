import { MenuAdmin } from "@/components/admin/MenuAdmin";
import { exigerAdministratrice } from "@/lib/auth-admin";
import { compterMessagesNonLus } from "@/lib/data/admin";
import { lireProfil } from "@/lib/data/contenu";

// Toutes les pages Admin protégées passent par ici. Le proxy a déjà filtré les visiteurs
// non connectés ; on revérifie ici, côté serveur, que c'est bien l'administratrice
// (REGLES_PROJET.md, règle de sécurité n°5), puis on affiche le menu latéral.
export const instant = false;

export default async function LayoutAdminProtege({ children }: LayoutProps<"/admin">) {
  const admin = await exigerAdministratrice();
  const [profil, nonLus] = await Promise.all([lireProfil("fr"), compterMessagesNonLus()]);

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_1fr]">
      <MenuAdmin nomLogo={profil.nomLogo} email={admin.email} nonLus={nonLus} />
      <main id="contenu-admin" className="min-w-0 px-4 py-8 sm:px-6 lg:px-12 lg:py-12">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">{children}</div>
      </main>
    </div>
  );
}
