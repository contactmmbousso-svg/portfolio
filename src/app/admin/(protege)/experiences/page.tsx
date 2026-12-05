import type { Metadata } from "next";
import { BlocFormulaire } from "@/components/admin/Champs";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireExperiences } from "@/components/admin/parcours/FormulaireExperiences";
import { ListeChapitres } from "@/components/admin/parcours/ListeChapitres";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireParcoursAdmin } from "@/lib/data/admin";

const t = textesAdmin.parcours;

export const metadata: Metadata = { title: `${textesAdmin.modules.experiences.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Expériences et parcours » (/admin/experiences) : chapitres de la salle de cinéma,
// expériences et formations, titres de la section Parcours.
export default async function PageExperiences() {
  const { titres, experiences, chapitres } = await lireParcoursAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.experiences.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <BlocFormulaire titre={t.chapitres.titre} id="bloc-chapitres">
        <p className="-mt-2 text-petit text-muted-foreground">{t.chapitres.aide}</p>
        <ListeChapitres chapitres={chapitres} />
      </BlocFormulaire>
      <FormulaireExperiences donnees={{ titres, experiences }} />
    </>
  );
}
