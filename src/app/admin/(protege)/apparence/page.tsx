import type { Metadata } from "next";
import { FormulaireApparence } from "@/components/admin/apparence/FormulaireApparence";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireApparenceAdmin } from "@/lib/data/admin";
import { APERCUS_POLICES } from "@/lib/polices";

const t = textesAdmin.apparence;

export const metadata: Metadata = { title: `${textesAdmin.modules.apparence.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Apparence » (/admin/apparence) : couleurs, polices, bouton du mode sombre et logo.
export default async function PageApparence() {
  const donnees = await lireApparenceAdmin(); // vérifie aussi que c'est bien l'administratrice

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.apparence.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>
      <FormulaireApparence donnees={donnees} apercusPolices={APERCUS_POLICES} />
    </>
  );
}
