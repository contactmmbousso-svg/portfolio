import { notFound } from "next/navigation";

// Cette page n'affiche jamais rien d'elle-même : pas de vérification de « navigation instantanée » ici
export const instant = false;

// « Attrape-tout » : toute adresse qui ne correspond à aucune page (ex. /fr/nimporte-quoi)
// affiche la page 404 personnalisée (src/app/[lang]/not-found.tsx), dans la bonne langue.
export default function AdresseInconnue() {
  notFound();
}
