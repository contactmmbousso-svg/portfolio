"use client";

import { useEffect } from "react";

// Boutons vivants (components/ui/button.tsx) : note l'endroit où la souris entre dans un bouton
// ou en sort (--x / --y), pour que le cercle de couleur parte de là et y revienne.
// Un seul écouteur pour toute la page ; ne dessine rien.
export function SourisBoutons() {
  useEffect(() => {
    const noter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
      const bouton = e.target.closest<HTMLElement>('[data-slot="button"]');
      // On ne note que le passage du bord (entrée ou sortie), pas les mouvements à l'intérieur
      if (!bouton || (e.relatedTarget instanceof Node && bouton.contains(e.relatedTarget))) return;
      const zone = bouton.getBoundingClientRect();
      bouton.style.setProperty("--x", `${e.clientX - zone.left}px`);
      bouton.style.setProperty("--y", `${e.clientY - zone.top}px`);
    };
    document.addEventListener("pointerover", noter);
    document.addEventListener("pointerout", noter);
    return () => {
      document.removeEventListener("pointerover", noter);
      document.removeEventListener("pointerout", noter);
    };
  }, []);

  return null;
}
