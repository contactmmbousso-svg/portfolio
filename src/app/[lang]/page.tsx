// PAGE TEMPORAIRE — étapes 4 et 5 : vérifie le thème et les composants de base
// (boutons, cartes, sections) avant de construire les vraies sections à l'étape 6.
import { ArrowRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CarteProjet, type DonneesCarteProjet } from "@/components/public/CarteProjet";
import { Section } from "@/components/public/Section";
import { obtenirDictionnaire, langueCourante } from "@/i18n/dictionnaires";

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

export default async function VerificationComposants() {
  const [d] = await Promise.all([obtenirDictionnaire(), langueCourante()]);
  const libelles = { ...d.projets, nouvelOnglet: d.piedDePage.nouvelOnglet };

  return (
    <>
      <Section
        surTitre="Étape 5 · Composants de base"
        titre={<>Boutons <span className="text-primary">&</span> états</>}
        introduction="Survol : légère montée. Clic : léger rétrécissement. Désactivé : opacité 50 %. Focus clavier : anneau orange (touche Tab)."
      >
        <div className="flex flex-wrap items-center gap-4">
          <Button>
            Voir mes projets <ArrowRight aria-hidden />
          </Button>
          <Button variant="outline">Me contacter</Button>
          <Button variant="link">
            Bouton texte <ArrowRight aria-hidden />
          </Button>
          <Button variant="secondary">
            <Download aria-hidden /> Télécharger mon CV
          </Button>
          <Button disabled>Désactivé</Button>
        </div>
      </Section>

      <Section fondDoux surTitre="Cartes" titre="Cartes de projet" introduction="Image 16:10 (emplacement provisoire), catégorie, titre, description, technologies, liens. Arrondi 24 px, ombre au survol.">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projetsExemple.map((p) => (
            <CarteProjet key={p.titre} projet={p} libelles={libelles} />
          ))}
        </div>
      </Section>

      <Section surTitre="Conteneur" titre="Largeur maximale 1200 px">
        <div className="rounded-2xl border border-dashed border-primary p-8 text-center text-muted-foreground">
          Ce cadre occupe toute la largeur du conteneur (marges 16 / 24 / 32 px).
        </div>
      </Section>
    </>
  );
}
