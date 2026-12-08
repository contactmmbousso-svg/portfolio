"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Velours des rideaux (couleurs du thème uniquement) : plis verticaux profonds, assombris vers le bas
const styleVelours = {
  backgroundImage: [
    "linear-gradient(to bottom, transparent 45%, color-mix(in srgb, var(--background), transparent 25%))",
    "repeating-linear-gradient(90deg, color-mix(in srgb, var(--primary), var(--background) 78%) 0, color-mix(in srgb, var(--primary), var(--background) 40%) 14px, color-mix(in srgb, var(--primary), var(--background) 78%) 28px)",
  ].join(", "),
};

// Entrée dans la salle de cinéma (REGLES_DESIGN.md, page Parcours) : le billet a été coupé sur l'accueil ;
// en arrivant, la salle est cachée derrière deux grands rideaux de velours qui s'ouvrent tout seuls
// (et le lambrequin du haut remonte), puis le film commence. Aucun clic n'est nécessaire.
export function EntreeCinema({ onFini }: { onFini: () => void }) {
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    const ouvrir = setTimeout(() => setOuvert(true), 350);
    const finir = setTimeout(onFini, 350 + 1900);
    return () => {
      clearTimeout(ouvrir);
      clearTimeout(finir);
    };
  }, [onFini]);

  return (
    <div aria-hidden className="dark pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {/* Rideau gauche et rideau droit : ils glissent vers les côtés en se resserrant, comme au théâtre */}
      <div
        className={cn(
          "absolute inset-y-0 left-0 w-[52%] origin-left shadow-[20px_0_50px_-10px_var(--background)] transition-transform duration-[1600ms] ease-in-out",
          ouvert && "-translate-x-full scale-x-50",
        )}
        style={styleVelours}
      />
      <div
        className={cn(
          "absolute inset-y-0 right-0 w-[52%] origin-right shadow-[-20px_0_50px_-10px_var(--background)] transition-transform duration-[1600ms] ease-in-out",
          ouvert && "translate-x-full scale-x-50",
        )}
        style={styleVelours}
      />
      {/* Lambrequin (bandeau de velours en haut) avec un filet de lumière orange ; il remonte à la fin */}
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-20 border-b-2 border-primary shadow-[0_6px_30px_-4px_var(--primary)] transition-transform delay-700 duration-700 ease-in sm:h-28",
          ouvert && "-translate-y-full",
        )}
        style={styleVelours}
      />
    </div>
  );
}
