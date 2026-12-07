"use client";

import { useEffect, useRef } from "react";

// Constellation qui suit la souris dans le Hero (REGLES_DESIGN.md, section 7).
// Sur son passage, la souris sème de petits points orange (couleur principale choisie dans
// Admin › Apparence) ; les points proches se relient par des fils fins, comme un réseau,
// puis tout s'efface doucement. Rendu digital, discret, en écho au métier de coordination.
// Dessiné dans un « canvas » (une zone de dessin), sous les textes, sans bloquer les clics.
// Économe : rien ne tourne quand la souris ne bouge pas ; désactivé au doigt (mobile)
// et avec « réduire les animations ».

type Point = { x: number; y: number; naissance: number; dx: number; dy: number };
type Rvb = [number, number, number];

const DUREE_VIE = 1500; // ms : durée de vie d'un point
const ESPACEMENT = 16; // px parcourus par la souris entre deux points
const DISPERSION = 30; // px : les points tombent un peu autour du curseur, pas pile dessus
const DISTANCE_LIEN = 70; // px : deux points plus proches que ça sont reliés par un fil
const MAX_POINTS = 90;
const OPACITE_FIL = 0.45;
const OPACITE_POINT = 0.8;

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

    let points: Point[] = [];
    let image = 0; // identifiant de l'animation en cours (0 = arrêtée)
    let derniere: { x: number; y: number } | null = null; // position du dernier point semé
    let couleur: Rvb | null = null; // lue dans le thème du site (aucune couleur écrite en dur)

    // Taille du canvas = taille du Hero (net sur les écrans haute définition)
    let ratio = 1;
    const redimensionner = () => {
      const r = zone.getBoundingClientRect();
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * ratio);
      canvas.height = Math.round(r.height * ratio);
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

    const dessiner = (temps: number) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      points = points.filter((p) => temps - p.naissance < DUREE_VIE);
      if (!couleur || !points.length) {
        image = 0;
        return;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineWidth = 0.7;

      // Chaque point dérive très lentement et pâlit avec l'âge (vie = 1 → 0)
      const etats = points.map((p) => {
        const age = (temps - p.naissance) / DUREE_VIE;
        return { x: p.x + p.dx * age, y: p.y + p.dy * age, vie: 1 - age };
      });

      // Fils entre les points proches : plus ils sont proches et jeunes, plus le fil est visible
      for (let i = 0; i < etats.length; i++) {
        const a = etats[i];
        for (let j = i + 1; j < etats.length; j++) {
          const b = etats[j];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          if (distance >= DISTANCE_LIEN) continue;
          ctx.strokeStyle = rgba(couleur, OPACITE_FIL * Math.min(a.vie, b.vie) * (1 - distance / DISTANCE_LIEN));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // Les points eux-mêmes, par-dessus les fils
      for (const p of etats) {
        ctx.fillStyle = rgba(couleur, OPACITE_POINT * p.vie);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      image = requestAnimationFrame(dessiner);
    };

    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !couleur) return;
      const r = zone.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      // Un nouveau point seulement quand la souris a parcouru assez de chemin
      if (derniere && Math.hypot(x - derniere.x, y - derniere.y) < ESPACEMENT) return;
      derniere = { x, y };
      points.push({
        x: x + (Math.random() - 0.5) * DISPERSION,
        y: y + (Math.random() - 0.5) * DISPERSION,
        naissance: performance.now(),
        dx: (Math.random() - 0.5) * 16,
        dy: (Math.random() - 0.5) * 16,
      });
      if (points.length > MAX_POINTS) points = points.slice(-MAX_POINTS);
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
