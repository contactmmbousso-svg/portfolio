"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { seDeconnecter } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { appliquerTheme, CLE_THEME } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { GROUPES, MODULES, moduleDeLAdresse } from "./modules";

const t = textesAdmin.menu;

type Props = { nomLogo: string; email: string; nonLus: number };

// Menu latéral de l'Admin (REGLES_DESIGN.md appliqué à l'Admin) :
// - ordinateur : colonne fixe à gauche (fond surface douce), lien actif en orange ;
// - mobile : barre en haut + panneau plein écran, comme la navigation du site.
export function MenuAdmin({ nomLogo, email, nonLus }: Props) {
  const [ouvert, setOuvert] = useState(false);
  const chemin = usePathname();
  const actif = moduleDeLAdresse(chemin)?.cle;

  // Mode sombre : même choix que sur le site public (réappliqué après l'hydratation en développement)
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem(CLE_THEME) === "dark") appliquerTheme("dark");
    } catch {}
  }, []);
  const basculerTheme = () => appliquerTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");

  // Panneau mobile : se ferme avec Échap ou au clic sur un lien, et bloque le défilement derrière
  useEffect(() => {
    if (!ouvert) return;
    const echap = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", echap);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  const logo = (
    <Link href="/admin" onClick={() => setOuvert(false)} className="flex flex-col text-current no-underline">
      <span className="font-heading text-xl font-extrabold tracking-tight">
        {nomLogo}
        <span className="text-primary">.</span>
      </span>
      <span className="text-[0.75rem] font-bold uppercase tracking-widest text-lien">{t.sousTitre}</span>
    </Link>
  );

  const boutonTheme = (
    <Button variant="ghost" size="icon-sm" onClick={basculerTheme}>
      <Moon className="dark:hidden" aria-hidden />
      <Sun className="hidden dark:block" aria-hidden />
      <span className="sr-only dark:hidden">{t.modeSombre}</span>
      <span className="sr-only hidden dark:inline">{t.modeClair}</span>
    </Button>
  );

  const liens = (
    <nav aria-label={t.etiquette} className="flex flex-col gap-6">
      {GROUPES.map((groupe) => (
        <div key={groupe} className="flex flex-col gap-1">
          <p className="px-4 pb-1 text-[0.75rem] font-bold uppercase tracking-widest text-muted-foreground">{t.groupes[groupe]}</p>
          <ul className="flex flex-col gap-1">
            {MODULES.filter((m) => m.groupe === groupe).map((m) => {
              const Icone = m.icone;
              const estActif = m.cle === actif;
              return (
                <li key={m.cle}>
                  <Link
                    href={m.href}
                    aria-current={estActif ? "page" : undefined}
                    onClick={() => setOuvert(false)}
                    className={cn(
                      "flex h-10 items-center gap-3 rounded-full px-4 text-petit font-medium text-sidebar-foreground no-underline transition-colors",
                      estActif ? "bg-sidebar-primary font-bold text-sidebar-primary-foreground" : "hover:bg-sidebar-accent"
                    )}
                  >
                    <Icone className="size-4 shrink-0" aria-hidden />
                    <span className="flex-1 truncate">{textesAdmin.modules[m.cle].titre}</span>
                    {m.cle === "messages" && nonLus > 0 && (
                      <span
                        className={cn(
                          "flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[0.75rem] font-bold",
                          estActif ? "bg-sidebar-primary-foreground text-sidebar-primary" : "bg-primary text-primary-foreground"
                        )}
                      >
                        {nonLus}
                        <span className="sr-only"> {t.nonLus}</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const basDuMenu = (
    <div className="flex flex-col gap-3 border-t border-sidebar-border pt-4">
      <p className="truncate px-4 text-petit text-muted-foreground" title={email}>
        {email}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" className="flex-1" asChild>
          <a href="/fr" target="_blank" rel="noopener noreferrer" className="no-underline">
            {t.voirSite} <ArrowUpRight aria-hidden />
            <span className="sr-only">{t.nouvelOnglet}</span>
          </a>
        </Button>
        {boutonTheme}
      </div>
      <form action={seDeconnecter}>
        <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
          <LogOut aria-hidden />
          {t.deconnexion}
        </Button>
      </form>
    </div>
  );

  return (
    <>
      <a
        href="#contenu-admin"
        className="sr-only z-[60] rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        {t.allerAuContenu}
      </a>

      {/* Ordinateur : colonne fixe */}
      <aside className="sticky top-0 hidden h-svh flex-col gap-8 overflow-y-auto border-r border-sidebar-border bg-sidebar p-4 pt-6 text-sidebar-foreground lg:flex">
        <div className="px-4">{logo}</div>
        <div className="flex-1">{liens}</div>
        {basDuMenu}
      </aside>

      {/* Mobile et tablette : barre en haut */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6 lg:hidden">
        {logo}
        <div className="flex items-center gap-2">
          {boutonTheme}
          <Button variant="ghost" size="icon-sm" aria-expanded={ouvert} aria-controls="menu-admin-mobile" onClick={() => setOuvert(true)}>
            <Menu aria-hidden />
            <span className="sr-only">{t.ouvrir}</span>
          </Button>
        </div>
      </header>

      {/* Panneau plein écran (mobile et tablette) */}
      <div
        id="menu-admin-mobile"
        role="dialog"
        aria-modal="true"
        aria-label={t.etiquette}
        hidden={!ouvert}
        className="fixed inset-0 z-[55] flex flex-col gap-6 overflow-y-auto bg-sidebar p-4 text-sidebar-foreground sm:px-6 lg:hidden"
      >
        <div className="flex h-12 items-center justify-between">
          {logo}
          <Button variant="ghost" size="icon-sm" onClick={() => setOuvert(false)} autoFocus>
            <X aria-hidden />
            <span className="sr-only">{t.fermer}</span>
          </Button>
        </div>
        <div className="flex-1">{liens}</div>
        {basDuMenu}
      </div>
    </>
  );
}
