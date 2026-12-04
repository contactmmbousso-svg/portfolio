import type { Metadata } from "next";
import { SalleCinema, type ChapitreCinema } from "@/components/public/cinema/SalleCinema";
import { langueCourante } from "@/i18n/dictionnaires";
import { anneeAffichee, formaterPeriode } from "@/lib/dates";
import { parcoursTemporaire } from "@/lib/donnees-temporaires";

export async function generateMetadata(): Promise<Metadata> {
  const t = parcoursTemporaire[await langueCourante()];
  return { title: `${t.titrePage} — Mame Bousso THIOUNE`, description: t.introduction };
}

// Page Parcours : l'histoire racontée comme un film, du plus ancien au plus récent.
export default async function PageParcours() {
  const langue = await langueCourante();
  const textes = parcoursTemporaire[langue];

  const chapitres: ChapitreCinema[] = [...parcoursTemporaire.elements]
    .sort((a, b) => a.debut.localeCompare(b.debut))
    .map((e) => {
      const t = e[langue];
      const altImages = t.altImages as readonly string[];
      return {
        annee: anneeAffichee(e.debut, e.fin),
        periode: formaterPeriode(e.debut, e.fin, langue, textes.aujourdhui),
        intitule: t.intitule,
        organisation: e.organisation,
        lieu: e.lieu,
        recit: t.recit,
        enCours: e.fin === null,
        images: (e.images as readonly string[]).map((src, i) => ({ src, alt: altImages[i] ?? "" })),
      };
    });

  return (
    <SalleCinema
      chapitres={chapitres}
      textes={textes}
      langue={langue}
      lienContact={`/${langue}#contact`}
      lienAccueil={`/${langue}`}
    />
  );
}
