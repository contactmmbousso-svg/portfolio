"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { appliquerTheme, CLE_THEME } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { Langue } from "@/i18n/config";
import { Logo } from "./Logo";

type Props = {
  langue: Langue;
  nomLogo: string;
  /** Image du logo (module Admin « Apparence ») ; sinon logo en texte. */
  logo?: string;
  /** Faux : le bouton clair/sombre est désactivé dans l'Admin, le site reste en mode clair. */
  modeSombre: boolean;
  liens: { ancre: string; libelle: string }[];
  libelles: {
    meContacter: string;
    ouvrirMenu: string;
    fermerMenu: string;
    menuPrincipal: string;
    changerLangue: string;
    modeSombre: string;
    modeClair: string;
    allerAuContenu: string;
  };
};

// Navigation (REGLES_DESIGN.md, section 5) : barre fixe en haut, fond blanc
// légèrement transparent et flouté ; sur mobile, panneau plein écran ;
// sélecteur FR/EN et bouton clair/sombre toujours visibles.
export function BarreNavigation({ langue, nomLogo, logo, modeSombre, liens, libelles }: Props) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [defile, setDefile] = useState(false);
  const chemin = usePathname();

  // En développement, React peut effacer la classe posée par le script du <head> :
  // on la réapplique avant l'affichage (sans effet en production).
  useLayoutEffect(() => {
    if (!modeSombre) {
      document.documentElement.classList.remove("dark");
      return;
    }
    try {
      if (localStorage.getItem(CLE_THEME) === "dark") appliquerTheme("dark");
    } catch {}
  }, [modeSombre]);

  const basculerTheme = () =>
    appliquerTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");

  const autreLangue: Langue = langue === "fr" ? "en" : "fr";
  const cheminAutreLangue = chemin.replace(/^\/(fr|en)(?=\/|$)/, `/${autreLangue}`);
  const accueil = `/${langue}`;

  // Bordure visible dès que la page défile
  useEffect(() => {
    const surDefilement = () => setDefile(window.scrollY > 8);
    surDefilement();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  // Menu mobile ouvert : bloque le défilement et ferme avec la touche Échap
  useEffect(() => {
    if (!menuOuvert) return;
    const fermerAvecEchap = (e: KeyboardEvent) => e.key === "Escape" && setMenuOuvert(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", fermerAvecEchap);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", fermerAvecEchap);
    };
  }, [menuOuvert]);

  const boutonTheme = (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={basculerTheme}
    >
      {/* Icône et libellé choisis en CSS pour éviter tout décalage au chargement */}
      <Moon className="dark:hidden" aria-hidden />
      <Sun className="hidden dark:block" aria-hidden />
      <span className="sr-only dark:hidden">{libelles.modeSombre}</span>
      <span className="sr-only hidden dark:inline">{libelles.modeClair}</span>
    </Button>
  );

  const boutonLangue = (
    // Lien classique (rechargement complet) : la page change entièrement de langue,
    // y compris l'attribut lang de <html>, sans garder l'ancienne version en mémoire.
    <Button variant="ghost" size="icon-sm" asChild>
      <a href={cheminAutreLangue} hrefLang={autreLangue} lang={autreLangue} className="text-petit font-bold uppercase no-underline">
        <span aria-hidden>{autreLangue}</span>
        <span className="sr-only">{libelles.changerLangue}</span>
      </a>
    </Button>
  );

  return (
    <>
      <a
        href="#contenu"
        className="sr-only z-[60] rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {libelles.allerAuContenu}
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b bg-background/80 backdrop-blur-md transition-colors",
          defile ? "border-border" : "border-transparent"
        )}
      >
        <div className="conteneur flex h-16 items-center justify-between gap-4 lg:h-20">
          <Logo nom={nomLogo} href={accueil} image={logo} />

          <nav aria-label={libelles.menuPrincipal} className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {liens.map((l) => (
                <li key={l.ancre}>
                  <a
                    href={`${accueil}#${l.ancre}`}
                    className="text-petit font-medium text-foreground no-underline transition-colors hover:text-lien"
                  >
                    {l.libelle}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {boutonLangue}
            {modeSombre && boutonTheme}
            <Button size="sm" className="hidden lg:inline-flex" asChild>
              <a href={`${accueil}#contact`} className="no-underline">
                {libelles.meContacter} <ArrowRight aria-hidden />
              </a>
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden"
              aria-expanded={menuOuvert}
              aria-controls="menu-mobile"
              onClick={() => setMenuOuvert(true)}
            >
              <Menu aria-hidden />
              <span className="sr-only">{libelles.ouvrirMenu}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Panneau plein écran (mobile et tablette) */}
      <div
        id="menu-mobile"
        role="dialog"
        aria-modal="true"
        aria-label={libelles.menuPrincipal}
        hidden={!menuOuvert}
        className="fixed inset-0 z-[55] flex flex-col bg-background lg:hidden"
      >
        <div className="conteneur flex h-16 items-center justify-between">
          <Logo nom={nomLogo} href={accueil} image={logo} />
          <Button variant="ghost" size="icon-sm" onClick={() => setMenuOuvert(false)} autoFocus>
            <X aria-hidden />
            <span className="sr-only">{libelles.fermerMenu}</span>
          </Button>
        </div>
        <nav className="conteneur flex flex-1 flex-col justify-center gap-2">
          {liens.map((l, i) => (
            <a
              key={l.ancre}
              href={`${accueil}#${l.ancre}`}
              onClick={() => setMenuOuvert(false)}
              className="flex items-baseline gap-4 py-2 font-heading text-h2 font-extrabold text-foreground no-underline hover:text-lien"
            >
              <span className="text-petit font-medium text-muted-foreground">0{i + 1}</span>
              {l.libelle}
            </a>
          ))}
        </nav>
        <div className="conteneur pb-8">
          <Button className="w-full" asChild>
            <a href={`${accueil}#contact`} onClick={() => setMenuOuvert(false)} className="no-underline">
              {libelles.meContacter} <ArrowRight aria-hidden />
            </a>
          </Button>
        </div>
      </div>
    </>
  );
}
