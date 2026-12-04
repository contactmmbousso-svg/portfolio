// Page d'accueil. Étape 6 : les sections sont ajoutées une par une, dans l'ordre
// du cahier des charges (Hero, À propos, Compétences, Projets, Parcours, Contact).
// Le bloc « Démonstration » ci-dessous (composants de l'étape 5) sera retiré au fur et à mesure.
import { ArrowRight } from "lucide-react";
import { APropos } from "@/components/public/APropos";
import { Button } from "@/components/ui/button";
import { CarteProjet, type DonneesCarteProjet } from "@/components/public/CarteProjet";
import { Competences } from "@/components/public/Competences";
import { Hero } from "@/components/public/Hero";
import { Section } from "@/components/public/Section";
import { obtenirDictionnaire } from "@/i18n/dictionnaires";

// Contenus fictifs (étape 6 du cahier des charges : « contenus fictifs temporaires »)
const projetsExemple: DonneesCarteProjet[] = [
  {
    titre: "IKIGAÏ Market",
    categorie: "Gestion de projet",
    descriptionCourte: "Projet fil rouge mené en Scrumban : backlog, user stories et sprints, de l'étude de marché au site web.",
    technologies: ["Scrumban", "Trello", "Figma"],
    lienDetail: "#",
  },
  {
    titre: "Hackathon ADEPME",
    categorie: "Travail d'équipe",
    descriptionCourte: "2e prix avec l'équipe Belladone, devenue depuis une agence de communication digitale.",
    technologies: ["Brand guidelines", "Landing page"],
    lienDetail: "#",
    lienDemo: "#",
  },
  {
    titre: "Atelier branding",
    categorie: "Formation",
    descriptionCourte: "Une journée de formation à l'identité de marque pour des entrepreneurs et des PME/PMI.",
    technologies: ["Branding", "Pédagogie"],
    lienDetail: "#",
  },
];

export default async function Accueil() {
  const d = await obtenirDictionnaire();
  const libelles = { ...d.projets, nouvelOnglet: d.piedDePage.nouvelOnglet };

  return (
    <>
      <Hero />
      <APropos />
      <Competences />

      {/* --- Démonstration provisoire des composants (étape 5) --- */}
      <Section surTitre="Démonstration · étape 5" titre={<>Boutons <span className="text-lien">&</span> cartes</>}>
        <div className="flex flex-wrap items-center gap-4">
          <Button>
            Voir mes projets <ArrowRight aria-hidden />
          </Button>
          <Button variant="outline">Me contacter</Button>
          <Button variant="link">
            Bouton texte <ArrowRight aria-hidden />
          </Button>
          <Button disabled>Désactivé</Button>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projetsExemple.map((p) => (
            <CarteProjet key={p.titre} projet={p} libelles={libelles} />
          ))}
        </div>
      </Section>

      <Section fond="orange" surTitre="Bande orange" titre="Une bande pleine orange, utilisée ponctuellement">
        <p className="texte-lisible">Texte encre sur orange : lisible (contraste ≈ 6,4:1).</p>
      </Section>
    </>
  );
}
