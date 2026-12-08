import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireCreations } from "@/components/admin/creations/FormulaireCreations";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireCreationsAdmin } from "@/lib/data/admin";

const t = textesAdmin.creations;

export const metadata: Metadata = { title: `${textesAdmin.modules.creations.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Créations et publicités » (/admin/creations) : les sections Créations et Publicités de la page d'accueil.
export default async function PageCreations() {
  const donnees = await lireCreationsAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.creations.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireCreations donnees={donnees} />
    </>
  );
}
