// Couleurs choisies dans le module Admin « Apparence » : elles remplacent les variables de base du thème
// (src/app/globals.css). Tous les composants utilisent ces variables, donc tout le site suit.
const MOTIF_COULEUR = /^#[0-9A-Fa-f]{6}$/;

export function StyleApparence({
  couleurs,
}: {
  couleurs: { couleur_principale: string; couleur_secondaire: string; couleur_accent: string };
}) {
  const { couleur_principale, couleur_secondaire, couleur_accent } = couleurs;
  // Sécurité : seules des couleurs « #RRGGBB » sont écrites dans la page
  if (![couleur_principale, couleur_secondaire, couleur_accent].every((c) => MOTIF_COULEUR.test(c))) return null;
  return <style>{`:root{--orange:${couleur_principale};--encre:${couleur_secondaire};--orange-fonce:${couleur_accent};}`}</style>;
}
