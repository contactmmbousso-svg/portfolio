"use client";

import { useEffect, useState } from "react";
import { CLE_CHARGEMENT } from "@/lib/chargement";

const DUREE_MIN = 1500; // durée minimale du compteur 0 → 100 %, en millisecondes

// Écran de chargement (REGLES_DESIGN.md) : à la première page vue pendant une visite, « Mame Bousso. »
// s'écrit de gauche à droite, un grand compteur monte de 0 à 100 % avec une fine barre orange,
// puis l'écran glisse vers le haut et dévoile la page. Il attend aussi que la page soit chargée.
export function EcranChargement({ nom, sousTitre, texte }: { nom: string; sousTitre: string; texte: string }) {
  const [pourcentage, setPourcentage] = useState(0);
  const [fini, setFini] = useState(false);
  const [retire, setRetire] = useState(false);

  useEffect(() => {
    // Déjà vu pendant cette visite (ou animations réduites) : l'écran est masqué par le style, rien à animer
    if (document.documentElement.hasAttribute("data-sans-chargement")) return;
    let pageChargee = document.readyState === "complete";
    const surChargement = () => (pageChargee = true);
    window.addEventListener("load", surChargement);

    const debut = performance.now();
    let image = 0;
    const avancer = (maintenant: number) => {
      const progression = Math.min(1, (maintenant - debut) / DUREE_MIN);
      // Tant que la page n'est pas chargée, le compteur s'arrête à 90 %
      const cible = pageChargee ? progression : Math.min(progression, 0.9);
      // Démarrage rapide puis ralentissement (courbe douce)
      setPourcentage(Math.round((1 - Math.pow(1 - cible, 3)) * 100));
      if (cible < 1) image = requestAnimationFrame(avancer);
      else {
        setFini(true);
        try {
          sessionStorage.setItem(CLE_CHARGEMENT, "1");
        } catch {
          // stockage indisponible (navigation privée) : l'écran pourra revenir à la prochaine page
        }
        window.setTimeout(() => setRetire(true), 900);
      }
    };
    image = requestAnimationFrame(avancer);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("load", surChargement);
    };
  }, []);

  if (retire) return null;

  return (
    <div
      className={`ecran-chargement fixed inset-0 z-[100] bg-background text-foreground transition-transform duration-700 ease-[cubic-bezier(0.7,0,0.3,1)] ${fini ? "-translate-y-full" : ""}`}
    >
      <p className="sr-only" role="status">
        {texte}
      </p>
      <div aria-hidden className="flex h-full items-center justify-center px-6">
        <span className="animer-ecriture-nom font-heading text-5xl font-extrabold tracking-tight sm:text-7xl">
          {nom}
          <span className="text-primary">.</span>
        </span>
      </div>
      <div aria-hidden className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4 sm:inset-x-10 sm:bottom-8">
        <p className="text-petit font-medium tracking-widest text-muted-foreground uppercase">
          {nom} · {sousTitre}
        </p>
        <p className="font-heading text-6xl leading-none font-extrabold tabular-nums sm:text-8xl">
          {pourcentage}
          <span className="text-2xl text-primary sm:text-4xl">%</span>
        </p>
      </div>
      <div aria-hidden className="absolute bottom-0 left-0 h-1 bg-primary" style={{ width: `${pourcentage}%` }} />
    </div>
  );
}
