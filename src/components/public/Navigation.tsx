import { obtenirDictionnaire, langueCourante } from "@/i18n/dictionnaires";
import { lireApparence, lireProfil } from "@/lib/data/contenu";
import { BarreNavigation } from "./BarreNavigation";
import { MenuBasMobile } from "./MenuBasMobile";

// Partie serveur : prépare les textes dans la bonne langue, puis délègue
// l'affichage interactif (menu mobile, thème, langue) à BarreNavigation.
export async function Navigation() {
  const [d, langue] = await Promise.all([obtenirDictionnaire(), langueCourante()]);
  const n = d.navigation;
  const [profil, apparence] = await Promise.all([lireProfil(langue), lireApparence()]);

  return (
    <>
    <BarreNavigation
      langue={langue}
      nomLogo={profil.nomLogo}
      logo={profil.logo}
      modeSombre={apparence.mode_sombre_actif}
      liens={[
        { ancre: "a-propos", libelle: n.aPropos },
        { ancre: "competences", libelle: n.competences },
        { ancre: "projets", libelle: n.projets },
        { ancre: "creations", libelle: n.creations },
        { ancre: "parcours", libelle: n.parcours },
        { ancre: "contact", libelle: n.contact },
      ]}
      libelles={{
        meContacter: n.meContacter,
        ouvrirMenu: n.ouvrirMenu,
        fermerMenu: n.fermerMenu,
        menuPrincipal: n.menuPrincipal,
        changerLangue: n.changerLangue,
        modeSombre: n.modeSombre,
        modeClair: n.modeClair,
        allerAuContenu: n.allerAuContenu,
      }}
    />
    {/* Sur mobile : menu du bas avec icônes (5 raccourcis ; le reste reste dans le menu du haut) */}
    <MenuBasMobile
      langue={langue}
      libelle={n.menuBas}
      liens={[
        { ancre: "accueil", libelle: n.accueil },
        { ancre: "a-propos", libelle: n.aPropos },
        { ancre: "projets", libelle: n.projets },
        { ancre: "parcours", libelle: n.parcours },
        { ancre: "contact", libelle: n.contact },
      ]}
    />
    </>
  );
}
