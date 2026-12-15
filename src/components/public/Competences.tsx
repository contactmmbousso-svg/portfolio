import type { CSSProperties } from "react";
import { Clapperboard, Megaphone, MessagesSquare, Palette, SquareKanban, Workflow } from "lucide-react";
import { Pastille } from "@/components/public/Pastille";
import { Section } from "@/components/public/Section";
import { langueCourante } from "@/i18n/dictionnaires";
import { lireCompetences } from "@/lib/data/contenu";
import { cn } from "@/lib/utils";

const icones = {
  projet: SquareKanban,
  coordination: Workflow,
  communication: Megaphone,
  social: MessagesSquare,
  design: Palette,
  video: Clapperboard,
};

// Section 3 — Compétences (REGLES_DESIGN.md) : fond blanc.
// Une carte par catégorie (6 aujourd'hui, sur 2 colonnes) ; la première (gestion de projet, l'axe principal) est en orange plein.
// La catégorie « Outils » est un bandeau orange qui défile (inspiration bachirjeeng.netlify.app).
export async function Competences() {
  const langue = await langueCourante();
  const { t, outils } = await lireCompetences(langue);

  return (
    <Section
      id="competences"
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
      <ul className="grid gap-4 md:grid-cols-2 lg:gap-6 *:apparition-defilement">
        {t.categories.map((c, i) => {
          const Icone = icones[c.icone];
          const accent = i === 0;
          return (
            <li
              key={c.titre}
              style={{ "--i": i % 2 } as CSSProperties}
              className={cn(
                "flex flex-col gap-6 rounded-3xl border p-6 transition-shadow lg:p-8",
                accent
                  ? "border-transparent bg-primary text-primary-foreground"
                  : "bg-card hover:shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--encre),transparent_70%)]",
              )}
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    "flex size-12 shrink-0 items-center justify-center rounded-full",
                    accent ? "bg-background text-foreground" : "bg-primary text-primary-foreground",
                  )}
                >
                  <Icone className="size-6" aria-hidden />
                </span>
                <div className="flex flex-col gap-1">
                  <h3>{c.titre}</h3>
                  <p className={cn(!accent && "text-muted-foreground")}>{c.texte}</p>
                </div>
              </div>
              <ul className="flex flex-wrap gap-2">
                {c.elements.map((e) => (
                  <li key={e}>
                    <Pastille className={cn(accent && "border-transparent")}>{e}</Pastille>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>

      {/* --- Bandeau des outils --- */}
      <div className="flex flex-col gap-4">
        <h3 className="text-petit font-sans font-medium uppercase tracking-widest text-muted-foreground">{t.outilsTitre}</h3>
        <div className="group overflow-hidden rounded-3xl bg-primary py-6 text-primary-foreground">
          {/* Le contenu est répété 2 fois pour boucler ; la copie est cachée aux lecteurs d'écran.
              Avec « réduire les animations », le bandeau ne bouge pas et passe à la ligne. */}
          <div className="animer-defilement flex w-max group-hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none">
            {[0, 1].map((copie) => (
              <ul
                key={copie}
                aria-hidden={copie === 1 || undefined}
                className={cn(
                  "flex shrink-0 items-center motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-2 motion-reduce:px-6",
                  copie === 1 && "motion-reduce:hidden",
                )}
              >
                {outils.map((o) => (
                  <li key={o} className="flex items-center gap-6 pr-6 font-heading text-h3 font-semibold whitespace-nowrap">
                    {o}
                    <span aria-hidden className="size-2 rounded-full bg-primary-foreground" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
