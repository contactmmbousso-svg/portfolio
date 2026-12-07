"use client";

import { useEffect, useRef } from "react";

// Grille de points lumineuse qui suit la souris dans le Hero (REGLES_DESIGN.md, section 7).
// Une grille invisible de petits points couvre le Hero : autour du curseur, les points
// s'allument en orange (couleur principale choisie dans Admin › Apparence) et grossissent
// un peu, puis s'éteignent doucement derrière lui. Le fond ne change pas au repos.
// Dessiné dans un « canvas » (une zone de dessin), sous les textes, sans bloquer les clics.
// Économe : rien ne tourne quand tout est éteint ; désactivé au doigt (mobile)
// et avec « réduire les animations ».

type Rvb = [number, number, number];

const PAS = 22; // px entre deux points de la grille
const RAYON = 110; // px : distance autour du curseur où les points s'allument
const MONTEE = 0.35; // vitesse d'allumage (par image)
const DESCENTE = 0.022; // vitesse d'extinction (par image) : plus petit = traînée plus longue
const OPACITE_MAX = 0.85;

const rgba = ([r, v, b]: Rvb, a: number) => `rgba(${r}, ${v}, ${b}, ${a})`;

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

    let image = 0; // identifiant de l'animation en cours (0 = arrêtée)
    let couleur: Rvb | null = null; // lue dans le thème du site (aucune couleur écrite en dur)
    let souris: { x: number; y: number } | null = null; // position à éclairer à la prochaine image

    // Grille : nombre de colonnes / lignes et intensité de chaque point (0 = éteint, 1 = allumé)
    let largeur = 0;
    let hauteur = 0;
    let colonnes = 0;
    let lignes = 0;
    let intensite = new Float32Array(0);
    let ratio = 1;

    // Taille du canvas = taille du Hero (net sur les écrans haute définition)
    const redimensionner = () => {
      const r = zone.getBoundingClientRect();
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      largeur = r.width;
      hauteur = r.height;
      canvas.width = Math.round(largeur * ratio);
      canvas.height = Math.round(hauteur * ratio);
      colonnes = Math.ceil(largeur / PAS);
      lignes = Math.ceil(hauteur / PAS);
      intensite = new Float32Array(colonnes * lignes);
    };
    redimensionner();
    const observateurTaille = new ResizeObserver(redimensionner);
    observateurTaille.observe(zone);

    // Couleur principale du site (suit le mode clair / sombre et les réglages de l'Admin),
    // convertie en rouge / vert / bleu pour pouvoir la rendre transparente.
    const lireCouleur = () => {
      const brute = getComputedStyle(zone).getPropertyValue("--primary").trim();
      const essai = document.createElement("canvas").getContext("2d");
      if (!brute || !essai) return;
      essai.fillStyle = brute;
      essai.fillRect(0, 0, 1, 1);
      const [r, v, b] = essai.getImageData(0, 0, 1, 1).data;
      couleur = [r, v, b];
    };
    lireCouleur();

    // Position (centrée dans sa case) du point de la colonne c et de la ligne l
    const decalageX = () => (largeur - (colonnes - 1) * PAS) / 2;
    const decalageY = () => (hauteur - (lignes - 1) * PAS) / 2;

    const dessiner = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!couleur) {
        image = 0;
        return;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const ox = decalageX();
      const oy = decalageY();

      // 1. Allumer les points proches du curseur (seulement quand la souris vient de bouger)
      if (souris) {
        const c0 = Math.max(0, Math.floor((souris.x - RAYON - ox) / PAS));
        const c1 = Math.min(colonnes - 1, Math.ceil((souris.x + RAYON - ox) / PAS));
        const l0 = Math.max(0, Math.floor((souris.y - RAYON - oy) / PAS));
        const l1 = Math.min(lignes - 1, Math.ceil((souris.y + RAYON - oy) / PAS));
        for (let l = l0; l <= l1; l++) {
          for (let c = c0; c <= c1; c++) {
            const proximite = 1 - Math.hypot(ox + c * PAS - souris.x, oy + l * PAS - souris.y) / RAYON;
            if (proximite <= 0) continue;
            const i = l * colonnes + c;
            const cible = proximite ** 1.5; // plus vif au centre, très doux sur les bords
            if (cible > intensite[i]) intensite[i] += (cible - intensite[i]) * MONTEE;
          }
        }
        souris = null;
      }

      // 2. Dessiner les points allumés, puis les éteindre un peu
      let encoreAllumes = false;
      for (let i = 0; i < intensite.length; i++) {
        const v = intensite[i];
        if (v < 0.01) {
          intensite[i] = 0;
          continue;
        }
        encoreAllumes = true;
        const x = ox + (i % colonnes) * PAS;
        const y = oy + Math.floor(i / colonnes) * PAS;
        ctx.fillStyle = rgba(couleur, OPACITE_MAX * v);
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + v * 1.6, 0, Math.PI * 2);
        ctx.fill();
        intensite[i] = Math.max(0, v - DESCENTE);
      }
      image = encoreAllumes ? requestAnimationFrame(dessiner) : 0;
    };

    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !couleur) return;
      const r = zone.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < -RAYON || y < -RAYON || x > r.width + RAYON || y > r.height + RAYON) return;
      souris = { x, y };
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
