import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulairePhoto } from "@/components/admin/profil/FormulairePhoto";
import { FormulaireProfil } from "@/components/admin/profil/FormulaireProfil";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireProfilAdmin } from "@/lib/data/admin";
import { urlImage } from "@/lib/supabase/public";

const t = textesAdmin.profil;

export const metadata: Metadata = { title: `${textesAdmin.modules.profil.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Profil et Hero » (/admin/profil) : tout le haut de la page d'accueil se modifie ici.
export default async function PageProfil() {
  const donnees = await lireProfilAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.profil.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulairePhoto photoActuelle={urlImage(donnees.profil.photo_url)} alt={donnees.profil.alt_photo_fr} />
      <FormulaireProfil donnees={donnees} />
    </>
  );
}
