import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireCompetences } from "@/components/admin/competences/FormulaireCompetences";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireCompetencesAdmin } from "@/lib/data/admin";

const t = textesAdmin.competences;

export const metadata: Metadata = { title: `${textesAdmin.modules.competences.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Compétences » (/admin/competences) : toute la section 3 de la page d'accueil se modifie ici.
export default async function PageCompetences() {
  const donnees = await lireCompetencesAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.competences.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireCompetences donnees={donnees} />
    </>
  );
}
