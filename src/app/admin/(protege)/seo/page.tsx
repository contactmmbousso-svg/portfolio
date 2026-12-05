import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireSeo } from "@/components/admin/seo/FormulaireSeo";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireSeoAdmin } from "@/lib/data/admin";

const t = textesAdmin.seo;

export const metadata: Metadata = { title: `${textesAdmin.modules.seo.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « SEO » (/admin/seo) : titre et description du site (FR/EN) et image de partage.
export default async function PageSeo() {
  const donnees = await lireSeoAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.seo.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireSeo donnees={donnees} />
    </>
  );
}
