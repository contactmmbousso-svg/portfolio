"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// Transition entre deux pages (REGLES_DESIGN.md) : quand on change de page, un panneau sombre couvre
// la nouvelle page, affiche « Mame Bousso. » et le nom de la page (son grand titre), puis s'envole vers le haut.
// Pas de panneau : au premier affichage, vers la page Parcours (elle a déjà ses rideaux de cinéma),
// ni si le visiteur préfère réduire les animations.
export function TransitionPages({ nom, accueil }: { nom: string; accueil: string }) {
  const chemin = usePathname();
  const [cheminVu, setCheminVu] = useState(chemin);
  const [passage, setPassage] = useState<number | null>(null);
  const titre = useRef<HTMLSpanElement>(null);

  // Nouvelle adresse : on lance le panneau pendant l'affichage même (pas d'effet en cascade)
  if (cheminVu !== chemin) {
    setCheminVu(chemin);
    const sansPanneau = /\/parcours\/?$/.test(chemin) || matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPassage(sansPanneau ? null : (passage ?? 0) + 1);
  }

  // Le nom de la page = son grand titre, lu une fois la nouvelle page affichée (accueil : « Accueil »)
  useLayoutEffect(() => {
    if (passage === null || !titre.current) return;
    const surAccueil = chemin.split("/").filter(Boolean).length <= 1;
    titre.current.textContent = surAccueil ? accueil : (document.querySelector("main h1")?.textContent?.trim() ?? "");
  }, [passage, chemin, accueil]);

  if (passage === null) return null;

  return (
    <div
      key={passage}
      aria-hidden
      onAnimationEnd={(e) => e.target === e.currentTarget && setPassage(null)}
      className="animer-passage-panneau dark fixed inset-0 z-[90] flex flex-col items-center justify-center gap-3 bg-background px-6 text-center text-foreground"
    >
      <span className="animer-nom-page font-heading text-2xl font-extrabold tracking-tight">
        {nom}
        <span className="text-primary">.</span>
      </span>
      <span ref={titre} className="animer-nom-page max-w-2xl font-heading text-h3 text-primary [animation-delay:120ms]" />
    </div>
  );
}
