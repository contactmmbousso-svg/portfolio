"use client";

import { useEffect, useRef } from "react";

// Encre orange qui suit la souris dans le Hero (REGLES_DESIGN.md, section 7).
// Inspiré de l'encre colorée du portfolio Montana, mais adapté au site : une traînée de fumée
// orange (couleur principale choisie dans Admin › Apparence), douce et légère.
// Fonctionnement : à chaque mouvement, de petites « gouttes » naissent sous la souris, grossissent,
// dérivent un peu et s'effacent en moins d'une seconde. Dessinées dans un « canvas » (une zone
// de dessin), sous les textes, sans bloquer les clics.
// Économe : rien ne tourne quand la souris ne bouge pas ; désactivé au doigt (mobile)
// et avec « réduire les animations ».

type Goutte = { x: number; y: number; vx: number; vy: number; rayon: number; vie: number };

const DUREE_VIE = 900; // ms
const MAX_GOUTTES = 140;

export function EncreSouris() {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = toile.current;
    const zone = canvas?.parentElement;
    if (!canvas || !zone) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let gouttes: Goutte[] = [];
    let image = 0; // identifiant de l'animation en cours (0 = arrêtée)
    let precedent = 0;
    let derniere: { x: number; y: number } | null = null;
    let couleur = "";

    // Taille du canvas = taille du Hero (net sur les écrans haute définition)
    const redimensionner = () => {
      const r = zone.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * ratio);
      canvas.height = Math.round(r.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    redimensionner();
    const observateurTaille = new ResizeObserver(redimensionner);
    observateurTaille.observe(zone);

    // Couleur principale du site (suit le mode clair / sombre et les réglages de l'Admin)
    const lireCouleur = () => {
      couleur = getComputedStyle(zone).getPropertyValue("--primary").trim() || "currentColor";
    };
    lireCouleur();

    const dessiner = (temps: number) => {
      const ecart = precedent ? Math.min(temps - precedent, 50) : 16;
      precedent = temps;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      gouttes = gouttes.filter((g) => (g.vie -= ecart) > 0);
      for (const g of gouttes) {
        const progression = 1 - g.vie / DUREE_VIE; // 0 → 1
        g.x += g.vx * ecart;
        g.y += g.vy * ecart;
        g.vx *= 0.96;
        g.vy = g.vy * 0.96 - 0.0006 * ecart; // la fumée monte doucement
        const rayon = g.rayon * (0.6 + progression * 1.4);
        const degrade = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, rayon);
        degrade.addColorStop(0, couleur);
        degrade.addColorStop(1, "transparent");
        ctx.globalAlpha = 0.22 * (1 - progression) ** 1.5;
        ctx.fillStyle = degrade;
        ctx.beginPath();
        ctx.arc(g.x, g.y, rayon, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (gouttes.length) {
        image = requestAnimationFrame(dessiner);
      } else {
        image = 0;
        precedent = 0;
      }
    };

    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = zone.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) {
        derniere = null;
        return;
      }
      // Quelques gouttes réparties entre l'ancienne et la nouvelle position : traînée continue
      const depart = derniere ?? { x, y };
      const distance = Math.hypot(x - depart.x, y - depart.y);
      const nombre = Math.min(4, 1 + Math.floor(distance / 24));
      for (let i = 1; i <= nombre; i++) {
        const t = i / nombre;
        gouttes.push({
          x: depart.x + (x - depart.x) * t,
          y: depart.y + (y - depart.y) * t,
          vx: (x - depart.x) * 0.002 + (Math.random() - 0.5) * 0.04,
          vy: (y - depart.y) * 0.002 + (Math.random() - 0.5) * 0.04,
          rayon: 28 + Math.random() * 26,
          vie: DUREE_VIE * (0.7 + Math.random() * 0.3),
        });
      }
      if (gouttes.length > MAX_GOUTTES) gouttes = gouttes.slice(-MAX_GOUTTES);
      derniere = { x, y };
      if (!image) {
        lireCouleur();
        image = requestAnimationFrame(dessiner);
      }
    };

    window.addEventListener("pointermove", bouger, { passive: true });
    return () => {
      window.removeEventListener("pointermove", bouger);
      observateurTaille.disconnect();
      cancelAnimationFrame(image);
    };
  }, []);

  return <canvas ref={toile} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}
