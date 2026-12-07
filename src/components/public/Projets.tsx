import { CarteProjet } from "@/components/public/CarteProjet";
import { Section } from "@/components/public/Section";
import { langueCourante, obtenirDictionnaire } from "@/i18n/dictionnaires";
import { lireProjets } from "@/lib/data/contenu";

// Section 4 — Projets (REGLES_DESIGN.md) : fond blanc, 3 cartes de projet (composant CarteProjet).
// Chaque carte mène à sa page de détail /[langue]/projets/[slug] (créée à l'étape 7).
export async function Projets() {
  const langue = await langueCourante();
  const d = await obtenirDictionnaire();
  const { t, liste } = await lireProjets(langue);
  const libelles = { ...d.projets, nouvelOnglet: d.piedDePage.nouvelOnglet };

  return (
    <Section
      id="projets"
      surTitre={t.surTitre}
      introduction={t.introduction}
      titre={
        <>
          {t.titreDebut}{" "}
          <span className="relative isolate inline-block">
            <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.08em] -z-10 -rotate-1 rounded-xl bg-primary" />
            <span className="text-primary-foreground">{t.titreMotCle}</span>
          </span>
          .
        </>
      }
    >
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {liste.map((p) => {
          return (
            <li key={p.slug} className="apparition-defilement flex">
              <CarteProjet
                libelles={libelles}
                projet={{
                  titre: p.titre,
                  categorie: p.categorie,
                  descriptionCourte: p.descriptionCourte,
                  technologies: [...p.technologies],
                  lienDetail: `/${langue}/projets/${p.slug}`,
                  image: p.image ? { src: p.image, alt: p.altImage } : undefined,
                  lienDemo: p.lienDemo ?? undefined,
                  lienCode: p.lienCode ?? undefined,
                }}
              />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
