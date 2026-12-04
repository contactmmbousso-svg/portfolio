import type { Metadata } from "next";
import { SalleCinema, type ChapitreCinema } from "@/components/public/cinema/SalleCinema";
import { langueCourante } from "@/i18n/dictionnaires";
import { formaterPeriode } from "@/lib/dates";
import { parcoursTemporaire } from "@/lib/donnees-temporaires";

export async function generateMetadata(): Promise<Metadata> {
  const t = parcoursTemporaire[await langueCourante()];
  return { title: `${t.titrePage} — Mame Bousso THIOUNE`, description: t.introduction };
}

// Page Parcours : l'histoire racontée comme un film, une année par chapitre, du plus ancien au plus récent.
export default async function PageParcours() {
  const langue = await langueCourante();
  const textes = parcoursTemporaire[langue];
  const annees = [...parcoursTemporaire.annees].sort((a, b) => a.annee.localeCompare(b.annee));
  const derniereAnnee = annees[annees.length - 1].annee;

  const chapitres: ChapitreCinema[] = annees.map((a) => {
    const t = a[langue];
    const altImages = t.altImages as readonly string[];
    // Une étape apparaît dans chaque année où elle a eu lieu (de son début à sa fin, ou jusqu'à aujourd'hui)
    const details = [...parcoursTemporaire.elements]
      .filter((e) => e.debut.slice(0, 4) <= a.annee && (e.fin ?? derniereAnnee).slice(0, 4) >= a.annee)
      .sort((x, y) => x.debut.localeCompare(y.debut))
      .map((e) => ({
        intitule: e[langue].intitule,
        organisation: e.organisation,
        lieu: e.lieu,
        periode: formaterPeriode(e.debut, e.fin, langue, textes.aujourdhui),
        description: e[langue].description,
        enCours: e.fin === null,
      }));
    return {
      annee: a.annee,
      titre: t.titre,
      recit: t.recit,
      images: (a.images as readonly string[]).map((src, i) => ({ src, alt: altImages[i] ?? "" })),
      details,
    };
  });

  return <SalleCinema chapitres={chapitres} textes={textes} lienContact={`/${langue}#contact`} lienAccueil={`/${langue}`} />;
}
