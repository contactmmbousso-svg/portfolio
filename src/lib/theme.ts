// Mode clair / sombre (bonus), méthode officielle Next.js 16 (guide
// « preventing-flash-before-hydration ») : un petit script lit le choix du
// visiteur avant l'affichage, pour éviter un flash blanc.
// Règle : le mode CLAIR est le mode par défaut (REGLES_DESIGN.md, section 10).

export const CLE_THEME = "theme";

export const scriptTheme = `(function(){try{if(localStorage.getItem("${CLE_THEME}")==="dark")document.documentElement.classList.add("dark")}catch(e){}})()`;

export function appliquerTheme(theme: "light" | "dark") {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(CLE_THEME, theme);
  } catch {
    // stockage indisponible (navigation privée) : le choix vaut pour la page en cours
  }
}
