import { Briefcase, GraduationCap } from "lucide-react";
import { Section } from "@/components/public/Section";
import { langueCourante } from "@/i18n/dictionnaires";
import type { Langue } from "@/i18n/config";
import { parcoursTemporaire } from "@/lib/donnees-temporaires";
import { cn } from "@/lib/utils";

type Element = (typeof parcoursTemporaire.elements)[number];

// Affiche une date « AAAA-MM » en « déc. 2025 » (FR) ou « Dec 2025 » (EN) ; « AAAA » reste l'année seule.
function formaterDate(date: string, langue: Langue) {
  const [annee, mois] = date.split("-").map(Number);
  if (!mois) return String(annee);
  return new Intl.DateTimeFormat(langue, { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(annee, mois - 1, 1))
  );
}

// Section 5 — Expériences et formations (REGLES_DESIGN.md) : fond blanc, deux frises chronologiques
// (expériences à gauche, formations à droite ; l'une sous l'autre sur mobile).
// Repères orange sur la ligne ; ce qui est en cours a un repère plein et une pastille « En cours ».
export async function Parcours() {
  const langue = await langueCourante();
  const t = parcoursTemporaire[langue];
  const colonnes = [
    { titre: t.experiencesTitre, Icone: Briefcase, elements: parcoursTemporaire.elements.filter((e) => e.type === "experience") },
    { titre: t.formationsTitre, Icone: GraduationCap, elements: parcoursTemporaire.elements.filter((e) => e.type === "formation") },
  ];

  return (
    <Section
      id="parcours"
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
      <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        {colonnes.map(({ titre, Icone, elements }) => (
          <div key={titre} className="flex flex-col gap-8">
            <h3 className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Icone className="size-6" aria-hidden />
              </span>
              {titre}
            </h3>
            <ol className="ml-6 flex flex-col gap-8 border-l-2 pl-8">
              {elements.map((e: Element) => {
                const enCours = e.fin === null;
                const texte = e[langue];
                return (
                  <li key={e.debut + e.organisation} className="relative flex flex-col gap-2">
                    {/* Repère sur la ligne : plein si en cours, contour sinon */}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-1 -left-[calc(2rem+9px)] size-4 rounded-full border-4 border-primary ring-4 ring-background",
                        enCours ? "bg-primary" : "bg-background"
                      )}
                    />
                    <p className="flex flex-wrap items-center gap-2 text-petit font-medium uppercase tracking-widest text-lien">
                      {formaterDate(e.debut, langue)} — {e.fin ? formaterDate(e.fin, langue) : t.aujourdhui}
                      {enCours && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[0.75rem] tracking-wider text-primary-foreground">
                          {t.enCours}
                        </span>
                      )}
                    </p>
                    <h4 className="font-bold">{texte.intitule}</h4>
                    <p className="text-petit text-muted-foreground">
                      {e.organisation} · {e.lieu}
                    </p>
                    {texte.description && <p className="texte-lisible text-muted-foreground">{texte.description}</p>}
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </Section>
  );
}
