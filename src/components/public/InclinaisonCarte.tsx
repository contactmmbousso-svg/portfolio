"use client";

import { useState, type PointerEvent, type ReactNode } from "react";

// Inclinaison maximale (en degrés) : légère, comme le badge de l'« À propos »
const INCLINAISON_MAX = 6;

// Carte qui s'incline doucement vers la souris (REGLES_DESIGN.md, section 7 ; inspiration Blackbuur).
// Souris uniquement (rien au doigt) et rien avec « réduire les animations ».
export function InclinaisonCarte({ children }: { children: ReactNode }) {
  const [angle, setAngle] = useState({ x: 0, y: 0 });

  const suivre = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const zone = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - zone.left) / zone.width - 0.5;
    const y = (e.clientY - zone.top) / zone.height - 0.5;
    setAngle({ x: -y * INCLINAISON_MAX * 2, y: x * INCLINAISON_MAX * 2 });
  };

  return (
    <div className="flex w-full perspective-[1000px]">
      <div
        onPointerMove={suivre}
        onPointerLeave={() => setAngle({ x: 0, y: 0 })}
        className="flex w-full transition-transform duration-300 ease-out"
        style={{ transform: `rotateX(${angle.x}deg) rotateY(${angle.y}deg)` }}
      >
        {children}
      </div>
    </div>
  );
}
