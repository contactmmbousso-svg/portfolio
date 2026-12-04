"use client";

import { useEffect, useRef } from "react";

// Compteur chiffré animé (REGLES_DESIGN.md, section 7 : inspiration bachirjeeng.netlify.app).
// - Le serveur affiche directement la valeur finale (lisible sans JavaScript et par Google).
// - Quand le compteur arrive à l'écran, il compte de 0 à la valeur en 600 ms maximum.
// - Si « réduire les animations » est activé, rien ne bouge.
export function Compteur({ valeur, suffixe = "" }: { valeur: number; suffixe?: string }) {
  const nombre = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = nombre.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let image = 0;
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (!entree.isIntersecting) return;
        observateur.disconnect();
        const debut = performance.now();
        const duree = 600;
        const etape = (maintenant: number) => {
          const progression = Math.min((maintenant - debut) / duree, 1);
          const adouci = 1 - Math.pow(1 - progression, 3); // ralentit à la fin
          element.textContent = String(Math.round(valeur * adouci));
          if (progression < 1) image = requestAnimationFrame(etape);
        };
        element.textContent = "0";
        image = requestAnimationFrame(etape);
      },
      { threshold: 0.6 }
    );
    observateur.observe(element);

    return () => {
      observateur.disconnect();
      cancelAnimationFrame(image);
    };
  }, [valeur]);

  return (
    <>
      {/* Les lecteurs d'écran lisent la valeur finale, pas le défilement des chiffres */}
      <span aria-hidden>
        <span ref={nombre}>{valeur}</span>
        {suffixe}
      </span>
      <span className="sr-only">
        {valeur}
        {suffixe}
      </span>
    </>
  );
}
