// Écran de chargement : mémoire « déjà vu pendant cette visite » (sessionStorage, effacée à la fermeture de l'onglet).

export const CLE_CHARGEMENT = "chargement-vu";

/**
 * Petit script lu avant l'affichage : si l'écran de chargement a déjà été vu pendant cette visite
 * (ou si le visiteur préfère réduire les animations), on le masque d'avance (aucun flash).
 */
export const scriptChargement = `(function(){try{if(sessionStorage.getItem("${CLE_CHARGEMENT}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.setAttribute("data-sans-chargement","")}catch(e){}})()`;
