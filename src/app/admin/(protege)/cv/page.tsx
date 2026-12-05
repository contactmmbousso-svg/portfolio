import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireCv } from "@/components/admin/cv/FormulaireCv";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireCvAdmin } from "@/lib/data/admin";

const t = textesAdmin.cv;

export const metadata: Metadata = { title: `${textesAdmin.modules.cv.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « CV » (/admin/cv) : fichier PDF du CV et textes des liens de téléchargement.
export default async function PageCv() {
  const donnees = await lireCvAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.cv.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireCv donnees={donnees} />
    </>
  );
}
