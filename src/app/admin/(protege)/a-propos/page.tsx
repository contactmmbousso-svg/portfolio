import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireAPropos } from "@/components/admin/apropos/FormulaireAPropos";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireAProposAdmin } from "@/lib/data/admin";

const t = textesAdmin.apropos;

export const metadata: Metadata = { title: `${textesAdmin.modules["a-propos"].titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « À propos » (/admin/a-propos) : toute la section 2 de la page d'accueil se modifie ici.
export default async function PageAPropos() {
  const donnees = await lireAProposAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules["a-propos"].titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireAPropos donnees={donnees} />
    </>
  );
}
