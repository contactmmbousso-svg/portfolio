import Link from "next/link";
import { ArrowRight, Clapperboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/public/Section";
import { langueCourante } from "@/i18n/dictionnaires";
import { parcoursTemporaire } from "@/lib/donnees-temporaires";

// Perforations orange de la petite pellicule décorative
const stylePerforations = {
  backgroundImage:
    "linear-gradient(90deg, var(--primary) 0 10px, transparent 10px), linear-gradient(90deg, var(--primary) 0 10px, transparent 10px)",
  backgroundSize: "20px 6px, 20px 6px",
  backgroundPosition: "0 6px, 0 calc(100% - 6px)",
  backgroundRepeat: "repeat-x",
};

// Section 5 de l'accueil — Parcours, en bande orange : une accroche et un bouton qui mène
// à la page « salle de cinéma » (/[langue]/parcours), où le parcours est raconté comme un film.
export async function Parcours() {
  const langue = await langueCourante();
  const t = parcoursTemporaire[langue];
  // Années des chapitres, du plus ancien au plus récent, pour la pellicule décorative
  const annees = [...new Set(parcoursTemporaire.elements.map((e) => e.debut.slice(0, 4)))].sort();

  return (
    <Section
      id="parcours"
      fond="orange"
      surTitre={t.surTitre}
      introduction={t.introduction}
      titre={
        <>
          {t.titreDebut}{" "}
          <span className="relative isolate inline-block">
            <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.08em] -z-10 -rotate-1 rounded-xl bg-background" />
            <span className="text-foreground">{t.titreMotCle}</span>
          </span>
          .
        </>
      }
    >
      {/* Petite pellicule décorative : les années du parcours */}
      <div aria-hidden className="-rotate-1 overflow-hidden rounded-xl bg-background px-4 py-6" style={stylePerforations}>
        <div className="flex gap-3">
          {annees.map((a) => (
            <span
              key={a}
              className="flex h-20 min-w-32 flex-1 items-center justify-center rounded-md border-2 border-primary font-heading text-h3 font-extrabold text-foreground"
            >
              {a}
            </span>
          ))}
          <span className="flex h-20 min-w-32 flex-1 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Clapperboard className="size-8" />
          </span>
        </div>
      </div>

      <div>
        <Button asChild size="lg" className="bg-background text-foreground hover:bg-background">
          <Link href={`/${langue}/parcours`} className="no-underline">
            <Clapperboard aria-hidden /> {t.boutonEntrer} <ArrowRight aria-hidden />
          </Link>
        </Button>
      </div>
    </Section>
  );
}
