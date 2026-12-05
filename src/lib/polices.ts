import { Bricolage_Grotesque, DM_Sans, Inter, Sora } from "next/font/google";
import type { POLICES_TEXTE, POLICES_TITRES } from "@/lib/validations/schema-apparence";

// Polices autorisées par REGLES_DESIGN.md (section 3), chargées une seule fois pour tout le site
// (« font definitions file », guide next/font). Le module Admin « Apparence » choisit laquelle s'applique.
// Seules les polices par défaut sont préchargées ; les alternatives ne se téléchargent que si elles sont choisies.

const bricolage = Bricolage_Grotesque({ variable: "--font-titres", subsets: ["latin"], weight: ["600", "800"], display: "swap" });
const sora = Sora({ variable: "--font-titres", subsets: ["latin"], weight: ["600", "800"], display: "swap", preload: false });
const dmSans = DM_Sans({ variable: "--font-texte", subsets: ["latin"], weight: ["400", "500", "700"], display: "swap" });
const inter = Inter({ variable: "--font-texte", subsets: ["latin"], weight: ["400", "500", "700"], display: "swap", preload: false });

const TITRES: Record<(typeof POLICES_TITRES)[number], { variable: string; className: string }> = {
  "Bricolage Grotesque": bricolage,
  Sora: sora,
};
const TEXTE: Record<(typeof POLICES_TEXTE)[number], { variable: string; className: string }> = { "DM Sans": dmSans, Inter: inter };

/** Classes à poser sur <html> pour appliquer les polices choisies (polices par défaut si la valeur est inconnue). */
export function classesPolices(choix: { police_titres: string; police_texte: string }) {
  const titres = TITRES[choix.police_titres as keyof typeof TITRES] ?? bricolage;
  const texte = TEXTE[choix.police_texte as keyof typeof TEXTE] ?? dmSans;
  return `${titres.variable} ${texte.variable}`;
}

/** Classes qui appliquent directement chaque police : aperçus du module Admin « Apparence ». */
export const APERCUS_POLICES = {
  titres: { "Bricolage Grotesque": bricolage.className, Sora: sora.className },
  texte: { "DM Sans": dmSans.className, Inter: inter.className },
};
