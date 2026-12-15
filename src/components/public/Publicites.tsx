import type { CSSProperties } from "react";
import { LecteurPublicite } from "@/components/public/LecteurPublicite";
import { Section } from "@/components/public/Section";
import { langueCourante } from "@/i18n/dictionnaires";
import { lirePublicites } from "@/lib/data/contenu";

// Section « Publicités » (REGLES_DESIGN.md) : une carte par vidéo publicitaire.
// La vidéo ne se télécharge qu'au clic sur « Lire » : la page reste légère.
export async function Publicites() {
  const langue = await langueCourante();
  const { t, liste } = await lirePublicites(langue);
  if (liste.length === 0) return null;

  return (
    <Section
      id="publicites"
      surTitre={t.surTitre}
      introduction={t.introduction}
      titre={
        <>
          {t.titreDebut} <span className="text-primary">{t.titreMotCle}</span>.
        </>
      }
    >
      <ul className="grid items-start gap-6 md:grid-cols-2">
        {liste.map((p, i) => (
          <li key={p.id} style={{ "--i": i % 2 } as CSSProperties} className="apparition-defilement flex flex-col overflow-hidden rounded-3xl border bg-background">
            <LecteurPublicite
              video={p.video}
              apercu={p.apercu}
              format={p.format}
              titre={p.titre}
              numero={i + 1}
              libelles={{ lire: t.lire, fermer: t.fermer, pause: t.pause, reprendre: t.reprendre, agrandir: t.agrandir }}
            />
            <div className="flex flex-col gap-1 p-5 sm:p-6">
              <h3 className="text-h3">{p.titre}</h3>
              {p.description && <p className="text-muted-foreground">{p.description}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
