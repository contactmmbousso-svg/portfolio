import { GalerieCreations } from "@/components/public/GalerieCreations";
import { Section } from "@/components/public/Section";
import { langueCourante } from "@/i18n/dictionnaires";
import { lireCreations } from "@/lib/data/contenu";

// Section « Créations » (REGLES_DESIGN.md) : un classeur par type (affiches, logos, brochures et supports) ;
// au clic, ses cartes se distribuent sur la table.
// Contenu : module Admin « Créations et publicités » ; textes : module « Textes des sections ».
export async function Creations() {
  const langue = await langueCourante();
  const { t, liste } = await lireCreations(langue);
  if (liste.length === 0) return null;

  return (
    <Section
      id="creations"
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
      <GalerieCreations
        liste={liste}
        libelles={{
          affiches: t.filtreAffiches,
          logos: t.filtreLogos,
          brochures: t.filtreBrochures,
          filtres: t.filtres,
          visuels: t.visuels,
          ouvrir: t.ouvrir,
          refermer: t.refermer,
          agrandir: t.agrandir,
          fermer: t.fermer,
          precedente: t.precedente,
          suivante: t.suivante,
        }}
      />
    </Section>
  );
}
