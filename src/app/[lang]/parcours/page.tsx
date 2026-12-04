import type { Metadata } from "next";
import { SalleCinema, type ChapitreCinema } from "@/components/public/cinema/SalleCinema";
import { langueCourante } from "@/i18n/dictionnaires";
import { formaterDate, formaterPeriode } from "@/lib/dates";
import { parcoursTemporaire } from "@/lib/donnees-temporaires";

export async function generateMetadata(): Promise<Metadata> {
  const t = parcoursTemporaire[await langueCourante()];
  return { title: `${t.titrePage} — Mame Bousso THIOUNE`, description: t.introduction };
}

// Mois couverts par une scène dans l'année du chapitre (1 à 12), ou null si le mois n'est pas connu
function moisDansAnnee(debut: string | null, fin: string | null, annee: string) {
  if (!debut || debut.length < 7) return null;
  const premier = debut.slice(0, 4) < annee ? 1 : Number(debut.slice(5, 7));
  const finConnue = fin && fin.length >= 7 ? fin : null;
  const dernier = finConnue ? (finConnue.slice(0, 4) > annee ? 12 : Number(finConnue.slice(5, 7))) : fin === null && debut.slice(0, 4) < annee ? 12 : premier;
  return { premier, dernier };
}

// Page Parcours : l'histoire racontée comme un film, une année par chapitre, chaque année découpée en scènes.
export default async function PageParcours() {
  const langue = await langueCourante();
  const textes = parcoursTemporaire[langue];
  const annees = [...parcoursTemporaire.annees].sort((a, b) => a.annee.localeCompare(b.annee));
  const derniereAnnee = annees[annees.length - 1].annee;
  // Initiales des mois (J F M A…) pour la frise de l'année
  const initialesMois = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(langue, { month: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2025, i, 1)))
  );

  const chapitres: ChapitreCinema[] = annees.map((a) => {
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
      titre: a[langue].titre,
      scenes: a.scenes.map((s) => {
        const t = s[langue];
        const altImages = t.altImages as readonly string[];
        return {
          titre: t.titre,
          recit: t.recit,
          // Sans date de fin : un seul mois, sauf si la scène a commencé l'année d'avant (elle continue alors)
          periode: !s.debut
            ? null
            : s.fin || s.debut.slice(0, 4) < a.annee
              ? formaterPeriode(s.debut, s.fin, langue, textes.aujourdhui)
              : formaterDate(s.debut, langue),
          mois: moisDansAnnee(s.debut, s.fin, a.annee),
          images: (s.images as readonly string[]).map((src, i) => ({ src, alt: altImages[i] ?? "" })),
        };
      }),
      details,
    };
  });

  return (
    <SalleCinema
      chapitres={chapitres}
      textes={textes}
      initialesMois={initialesMois}
      lienContact={`/${langue}#contact`}
      lienAccueil={`/${langue}`}
    />
  );
}
