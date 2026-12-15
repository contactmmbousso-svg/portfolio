import type { CSSProperties } from "react";

// Moment où les mots s'allument, en % du passage du paragraphe à l'écran (« cover » :
// 0 % = le haut du paragraphe entre par le bas de l'écran, 100 % = son bas sort par le haut).
const DEBUT = 12; // le premier mot commence à s'allumer
const ETENDUE = 38; // le dernier mot commence à s'allumer 38 % plus tard
const DUREE_MOT = 8; // chaque mot met 8 % pour passer de pâle à net

// Paragraphe qui « s'allume » mot à mot pendant le défilement (REGLES_DESIGN.md, section 7 ;
// inspiration portfolio Blackbuur). Tout se fait en CSS, sans JavaScript : chaque mot suit la
// « frise » de défilement de son paragraphe. Les navigateurs qui ne connaissent pas encore
// cette fonction, et le réglage « réduire les animations », montrent le texte normalement.
export function TexteAllume({ texte, nom, className }: { texte: string; nom: string; className?: string }) {
  const mots = texte.split(/\s+/).filter(Boolean);
  const frise = `--allume-${nom}`;

  return (
    <p className={className} style={{ viewTimelineName: frise } as CSSProperties}>
      {mots.map((mot, i) => {
        const debut = DEBUT + (ETENDUE * i) / Math.max(mots.length - 1, 1);
        return (
          <span
            key={i}
            className="mot-allume"
            style={{ "--frise": frise, "--debut": `${debut.toFixed(1)}%`, "--fin": `${(debut + DUREE_MOT).toFixed(1)}%` } as CSSProperties}
          >
            {mot}
            {i < mots.length - 1 && " "}
          </span>
        );
      })}
    </p>
  );
}
