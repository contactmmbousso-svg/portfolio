"use client";

import { useEffect, useRef } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

export type TextesEntree = {
  presente: string;
  titrePage: string;
  billetSeance: string;
  billetDebut: string;
  billetChapitres: string;
  billetFin: string;
  fin: string;
  boutonEntrer: string;
  passerIntro: string;
};

// Velours des portes capitonnées (couleurs du thème uniquement) : plis verticaux + boutons de capiton
const styleVelours = {
  backgroundImage: [
    "radial-gradient(circle at center, color-mix(in srgb, var(--primary), var(--background) 30%) 0 2px, transparent 3px)",
    "linear-gradient(to bottom, transparent 50%, color-mix(in srgb, var(--background), transparent 20%))",
    "repeating-linear-gradient(90deg, color-mix(in srgb, var(--primary), var(--background) 74%) 0, color-mix(in srgb, var(--primary), var(--background) 42%) 11px, color-mix(in srgb, var(--primary), var(--background) 74%) 22px)",
  ].join(", "),
  backgroundSize: "56px 56px, auto, auto",
};

// Entrée de la salle de cinéma (REGLES_DESIGN.md, page Parcours) : le visiteur arrive devant deux portes
// de velours avec un billet à son nom. Un clic sur « Entrer dans la salle » déchire le talon du billet,
// les portes s'ouvrent sur la salle, puis le film commence (compte à rebours). « Échap » ou « Passer » entre tout de suite.
// Le clic sur le billet permet aussi au navigateur de lancer l'ambiance sonore.
export function EntreeCinema({
  textes,
  premiereAnnee,
  nombreChapitres,
  ouverture,
  onEntrer,
  onPasser,
}: {
  textes: TextesEntree;
  premiereAnnee: string;
  nombreChapitres: number;
  ouverture: boolean; // vrai pendant l'ouverture des portes
  onEntrer: () => void;
  onPasser: () => void;
}) {
  const bouton = useRef<HTMLButtonElement>(null);

  // Le bouton reçoit le focus (clavier) et la page ne défile pas tant que les portes sont fermées
  useEffect(() => {
    bouton.current?.focus({ preventScroll: true });
    const ancien = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const auClavier = (e: KeyboardEvent) => e.key === "Escape" && onPasser();
    window.addEventListener("keydown", auClavier);
    return () => {
      document.body.style.overflow = ancien;
      window.removeEventListener("keydown", auClavier);
    };
  }, [onPasser]);

  const infos = [
    { libelle: textes.billetDebut, valeur: premiereAnnee },
    { libelle: textes.billetChapitres, valeur: String(nombreChapitres) },
    { libelle: textes.billetFin, valeur: textes.fin },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titre-billet"
      className={cn("dark fixed inset-0 z-[60] overflow-hidden text-foreground", ouverture && "pointer-events-none")}
    >
      {/* Les deux portes capitonnées, avec leur poignée ; elles s'ouvrent vers les côtés */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-y-0 left-0 w-1/2 border-r-2 border-background shadow-[inset_-30px_0_60px_-30px_var(--background)] transition-transform duration-[1100ms] ease-in-out",
          ouverture && "-translate-x-full delay-300",
        )}
        style={styleVelours}
      >
        <span className="absolute top-1/2 right-5 h-24 w-2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_16px_var(--primary)]" />
      </div>
      <div
        aria-hidden
        className={cn(
          "absolute inset-y-0 right-0 w-1/2 border-l-2 border-background shadow-[inset_30px_0_60px_-30px_var(--background)] transition-transform duration-[1100ms] ease-in-out",
          ouverture && "translate-x-full delay-300",
        )}
        style={styleVelours}
      >
        <span className="absolute top-1/2 left-5 h-24 w-2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_16px_var(--primary)]" />
      </div>
      {/* Halo de lumière au-dessus des portes, comme l'enseigne d'une salle */}
      <div
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--primary),transparent_70%),transparent_70%)] transition-opacity duration-500",
          ouverture && "opacity-0",
        )}
      />

      {/* Le billet */}
      <div
        className={cn(
          "absolute inset-0 flex flex-col items-center justify-center gap-6 p-5 transition-[opacity,transform] duration-500",
          ouverture && "scale-95 opacity-0 delay-200",
        )}
      >
        <p className="text-petit font-bold uppercase tracking-[0.3em] text-lien [text-shadow:0_0_20px_var(--primary)]">{textes.presente}</p>
        <div className="flex w-full max-w-2xl -rotate-2 flex-col rounded-3xl bg-foreground text-background shadow-[0_30px_80px_-20px_var(--background)] sm:flex-row">
          <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
            <p className="text-petit font-bold uppercase tracking-[0.25em] text-[color-mix(in_srgb,var(--primary),var(--background)_35%)]">
              {textes.billetSeance}
            </p>
            <h2 id="titre-billet" className="font-heading text-h1 leading-none font-extrabold">
              {textes.titrePage}
            </h2>
            <dl className="grid grid-cols-3 gap-4 border-t-2 border-dashed border-background/25 pt-4">
              {infos.map((i) => (
                <div key={i.libelle} className="flex flex-col gap-1">
                  <dt className="text-etiquette font-bold uppercase tracking-widest opacity-60">{i.libelle}</dt>
                  <dd className="font-heading text-corps font-extrabold">{i.valeur}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Talon : il se détache quand on entre */}
          <div
            className={cn(
              "relative border-t-2 border-dashed border-background/25 transition-[transform,opacity] duration-500 ease-in sm:w-48 sm:border-t-0 sm:border-l-2",
              ouverture && "translate-y-6 rotate-12 opacity-0 sm:translate-x-10 sm:translate-y-4",
            )}
          >
            <span aria-hidden className="absolute -top-4 -left-4 hidden size-8 rounded-full bg-background sm:block" />
            <span aria-hidden className="absolute -bottom-4 -left-4 hidden size-8 rounded-full bg-background sm:block" />
            <button
              ref={bouton}
              type="button"
              onClick={onEntrer}
              className="group flex size-full items-center justify-center gap-4 rounded-b-3xl p-6 focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-primary sm:flex-col sm:rounded-r-3xl sm:rounded-bl-none sm:p-8"
            >
              <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-110">
                <Play className="size-7 translate-x-0.5 fill-current" aria-hidden />
              </span>
              <span className="font-heading text-corps leading-tight font-extrabold sm:text-center">{textes.boutonEntrer}</span>
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={onPasser}
          className="rounded-full border border-foreground/30 bg-background/40 px-4 py-2 text-petit text-foreground backdrop-blur transition-colors hover:border-primary"
        >
          {textes.passerIntro}
        </button>
      </div>
    </div>
  );
}
