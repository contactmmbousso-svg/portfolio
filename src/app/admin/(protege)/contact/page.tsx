import type { Metadata } from "next";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { FormulaireCoordonnees } from "@/components/admin/coordonnees/FormulaireCoordonnees";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireCoordonneesAdmin } from "@/lib/data/admin";

const t = textesAdmin.coordonnees;

export const metadata: Metadata = { title: `${textesAdmin.modules.contact.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Contact et réseaux » (/admin/contact) : e-mail, WhatsApp, réseaux sociaux et textes de la section Contact.
export default async function PageContact() {
  const donnees = await lireCoordonneesAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.contact.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireCoordonnees donnees={donnees} />
    </>
  );
}
