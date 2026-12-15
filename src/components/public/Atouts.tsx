import type { CSSProperties } from "react";
import { Compteur } from "@/components/public/Compteur";
import { Section } from "@/components/public/Section";
import { langueCourante } from "@/i18n/dictionnaires";
import { lireAPropos } from "@/lib/data/contenu";
import { cn } from "@/lib/utils";

// Section « Ce que j'apporte » (REGLES_DESIGN.md), juste après « À propos », pour donner de l'espace :
// à gauche, les atouts en étapes numérotées (inspiration blackbuur.pro) ;
// à droite, les chiffres clés animés (inspiration bachirjeeng.netlify.app).
// Contenus modifiables dans Admin › À propos (atouts, chiffres) et Admin › Textes (titre).
export async function Atouts() {
  const langue = await langueCourante();
  const { t, chiffres } = await lireAPropos(langue);

  return (
    <Section id="atouts" titre={t.atoutsTitre}>
      <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <ol className="flex flex-col">
          {t.atouts.map((a, i) => (
            <li key={a.titre} className="apparition-defilement flex items-start gap-4 border-t py-6 last:border-b">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-petit font-extrabold text-primary-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex flex-col gap-1">
                <span className="font-bold">{a.titre}</span>
                <span className="text-muted-foreground">{a.texte}</span>
              </span>
            </li>
          ))}
        </ol>

        {/* --- Chiffres clés : une tuile orange pleine, les autres blanches --- */}
        <ul className="grid grid-cols-2 content-start gap-4 *:apparition-defilement">
          {chiffres.map((c, i) => {
            const accent = i === 1;
            return (
              <li
                key={c.libelle}
                style={{ "--i": i % 2 } as CSSProperties}
                className={cn(
                  "flex flex-col gap-2 rounded-3xl border p-4 sm:p-6 lg:p-8",
                  accent ? "border-transparent bg-primary text-primary-foreground" : "bg-card",
                )}
              >
                {!accent && <span aria-hidden className="h-1 w-8 rounded-full bg-primary" />}
                <span className="font-heading text-h1 font-extrabold">
                  <Compteur valeur={c.valeur} suffixe={c.suffixe} />
                </span>
                <span className={cn("text-petit font-medium", !accent && "text-muted-foreground")}>{c.libelle}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
