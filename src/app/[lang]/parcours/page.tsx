import type { Metadata } from "next";
import { SalleCinema, type ChapitreCinema, type TextesCinema } from "@/components/public/cinema/SalleCinema";
import { langueCourante } from "@/i18n/dictionnaires";
import { formaterDate, formaterPeriode } from "@/lib/dates";
import { lireParcours, lireProfil } from "@/lib/data/contenu";

export async function generateMetadata(): Promise<Metadata> {
  const langue = await langueCourante();
  const [{ t }, profil] = await Promise.all([lireParcours(langue), lireProfil(langue)]);
  return { title: `${t.titrePage} — ${profil.nomComplet}`, description: t.introduction };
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
  const parcours = await lireParcours(langue);
  const textes = parcours.t as TextesCinema & typeof parcours.t;
  const annees = parcours.annees;
  const derniereAnnee = annees[annees.length - 1]?.annee ?? "";
  // Initiales des mois (J F M A…) pour la frise de l'année
  const initialesMois = Array.from({ length: 12 }, (_, i) =>
    new Intl.DateTimeFormat(langue, { month: "narrow", timeZone: "UTC" }).format(new Date(Date.UTC(2025, i, 1)))
  );

  const chapitres: ChapitreCinema[] = annees.map((a) => {
    // Une étape apparaît dans chaque année où elle a eu lieu (de son début à sa fin, ou jusqu'à aujourd'hui)
    const details = [...parcours.elements]
      .filter((e) => e.debut.slice(0, 4) <= a.annee && (e.fin ?? derniereAnnee).slice(0, 4) >= a.annee)
      .sort((x, y) => x.debut.localeCompare(y.debut))
      .map((e) => ({
        intitule: e.intitule,
        organisation: e.organisation,
        lieu: e.lieu,
        periode: formaterPeriode(e.debut, e.fin, langue, textes.aujourdhui),
        description: e.description,
        enCours: e.fin === null,
      }));
    return {
      annee: a.annee,
      titre: a.titre,
      scenes: a.scenes.map((s) => {
        return {
          titre: s.titre,
          recit: s.recit,
          // Sans date de fin : un seul mois, sauf si la scène a commencé l'année d'avant (elle continue alors)
          periode: !s.debut
            ? null
            : s.fin || s.debut.slice(0, 4) < a.annee
              ? formaterPeriode(s.debut, s.fin, langue, textes.aujourdhui)
              : formaterDate(s.debut, langue),
          mois: moisDansAnnee(s.debut, s.fin, a.annee),
          images: s.images,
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
