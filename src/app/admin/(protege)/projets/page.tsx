import type { Metadata } from "next";
import { BlocFormulaire } from "@/components/admin/Champs";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireTitresProjets } from "@/components/admin/projets/FormulaireTitresProjets";
import { ListeProjets } from "@/components/admin/projets/ListeProjets";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireProjetsAdmin } from "@/lib/data/admin";

const t = textesAdmin.projets;

export const metadata: Metadata = { title: `${textesAdmin.modules.projets.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Projets » (/admin/projets) : liste de tous les projets (publiés et masqués) et titres de la section.
export default async function PageProjets() {
  const { titres, projets } = await lireProjetsAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.projets.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <BlocFormulaire titre={t.liste.titre} id="bloc-liste">
        <p className="-mt-2 text-petit text-muted-foreground">{t.liste.aide}</p>
        <ListeProjets projets={projets} />
      </BlocFormulaire>
      <FormulaireTitresProjets titres={titres} />
    </>
  );
}
