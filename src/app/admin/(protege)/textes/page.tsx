import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireTextes } from "@/components/admin/textes/FormulaireTextes";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireTextesAdmin } from "@/lib/data/admin";

const t = textesAdmin.textes;

export const metadata: Metadata = { title: `${textesAdmin.modules.textes.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Textes des sections » (/admin/textes) : formulaire de contact, salle de cinéma, menu,
// pied de page, pages projet et page 404.
export default async function PageTextes() {
  const valeurs = await lireTextesAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.textes.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireTextes valeurs={valeurs} />
    </>
  );
}
