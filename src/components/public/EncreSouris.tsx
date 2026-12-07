"use client";

import { useEffect, useRef } from "react";

// Traînée lumineuse qui suit la souris dans le Hero (REGLES_DESIGN.md, section 7) : volontairement discrète.
// Inspirée de l'encre du portfolio Montana, mais adaptée au site : une lueur orange claire
// (couleur principale choisie dans Admin › Apparence) et de petits « pixels » lumineux qui
// scintillent et s'envolent, pour un rendu clair et digital.
// Fonctionnement : à chaque mouvement, des halos et des pixels naissent sous la souris,
// dérivent un peu vers le haut et s'effacent en moins d'une seconde. Dessinés dans un « canvas »
// (une zone de dessin), sous les textes, sans bloquer les clics.
// Économe : rien ne tourne quand la souris ne bouge pas ; désactivé au doigt (mobile)
// et avec « réduire les animations ».

type Particule = { x: number; y: number; vx: number; vy: number; taille: number; vie: number; duree: number; pixel: boolean };
type Rvb = [number, number, number];

const MAX_PARTICULES = 180;

// Mélange une couleur avec du blanc (part = 0 → couleur d'origine, 1 → blanc)
const eclaircir = ([r, v, b]: Rvb, part: number): Rvb => [r + (255 - r) * part, v + (255 - v) * part, b + (255 - b) * part];
const rgba = ([r, v, b]: Rvb, a: number) => `rgba(${Math.round(r)}, ${Math.round(v)}, ${Math.round(b)}, ${a})`;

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

    let particules: Particule[] = [];
    let image = 0; // identifiant de l'animation en cours (0 = arrêtée)
    let precedent = 0;
    let derniere: { x: number; y: number } | null = null;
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
    // convertie en rouge / vert / bleu pour pouvoir l'éclaircir et la rendre transparente
    // sans passer par le noir (c'est ce qui donnait une fumée sombre).
    const lireCouleur = () => {
      const brute = getComputedStyle(zone).getPropertyValue("--primary").trim();
      if (!brute) return;
      const essai = document.createElement("canvas").getContext("2d");
      if (!essai) return;
      essai.fillStyle = brute;
      essai.fillRect(0, 0, 1, 1);
      const [r, v, b] = essai.getImageData(0, 0, 1, 1).data;
      couleur = [r, v, b];
    };
    lireCouleur();

    const dessiner = (temps: number) => {
      const ecart = precedent ? Math.min(temps - precedent, 50) : 16;
      precedent = temps;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      particules = particules.filter((p) => (p.vie -= ecart) > 0);
      if (!couleur) return;
      const base = couleur;
      const clair = eclaircir(base, 0.7);
      for (const p of particules) {
        const progression = 1 - p.vie / p.duree; // 0 → 1
        p.x += p.vx * ecart;
        p.y += p.vy * ecart;
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 - 0.0005 * ecart; // tout monte doucement
        if (p.pixel) {
          // Petit carré lumineux qui scintille
          const scintillement = 0.6 + 0.4 * Math.sin(temps / 60 + p.taille * 10);
          ctx.fillStyle = rgba(progression < 0.3 ? clair : base, 0.45 * (1 - progression) * scintillement);
          ctx.fillRect(p.x - p.taille / 2, p.y - p.taille / 2, p.taille, p.taille);
        } else {
          // Halo clair au centre, orange autour, qui s'efface vers l'orange transparent
          const rayon = p.taille * (0.6 + progression * 1.2);
          const degrade = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rayon);
          const opacite = 0.14 * (1 - progression) ** 1.4;
          degrade.addColorStop(0, rgba(clair, opacite));
          degrade.addColorStop(0.45, rgba(base, opacite * 0.45));
          degrade.addColorStop(1, rgba(base, 0));
          ctx.fillStyle = degrade;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rayon, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (particules.length) {
        image = requestAnimationFrame(dessiner);
      } else {
        image = 0;
        precedent = 0;
      }
    };

    const bouger = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !couleur) return;
      const r = zone.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) {
        derniere = null;
        return;
      }
      // Particules réparties entre l'ancienne et la nouvelle position : traînée continue
      const depart = derniere ?? { x, y };
      const distance = Math.hypot(x - depart.x, y - depart.y);
      const nombre = Math.min(4, 1 + Math.floor(distance / 24));
      for (let i = 1; i <= nombre; i++) {
        const t = i / nombre;
        const px = depart.x + (x - depart.x) * t;
        const py = depart.y + (y - depart.y) * t;
        const duree = 800 + Math.random() * 300;
        particules.push({
          x: px,
          y: py,
          vx: (x - depart.x) * 0.0015 + (Math.random() - 0.5) * 0.03,
          vy: (y - depart.y) * 0.0015 + (Math.random() - 0.5) * 0.03,
          taille: 26 + Math.random() * 20,
          vie: duree,
          duree,
          pixel: false,
        });
        // 1 ou 2 pixels lumineux qui partent un peu plus loin
        for (let k = 0; k < (Math.random() < 0.6 ? 1 : 0); k++) {
          const dureePixel = 600 + Math.random() * 500;
          particules.push({
            x: px + (Math.random() - 0.5) * 30,
            y: py + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 0.12,
            vy: (Math.random() - 0.5) * 0.12 - 0.03,
            taille: 2 + Math.round(Math.random() * 3),
            vie: dureePixel,
            duree: dureePixel,
            pixel: true,
          });
        }
      }
      if (particules.length > MAX_PARTICULES) particules = particules.slice(-MAX_PARTICULES);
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
