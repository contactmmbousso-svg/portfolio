"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Clapperboard, House, LayoutGrid, MessageCircle, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";

const icones = { accueil: House, "a-propos": UserRound, projets: LayoutGrid, parcours: Clapperboard, contact: MessageCircle };
export type AncreMenuBas = keyof typeof icones;

// Distance (px) à parcourir avant de compacter ou de déplier le menu : évite les petits à-coups
const SEUIL = 8;
// Après un clic sur une rubrique : temps (ms) pendant lequel la page défile vers elle sans que
// le menu change d'avis (la pastille reste sur la rubrique choisie, son nom reste affiché)
const VERROU_CLIC = 1400;

// Menu du bas sur mobile (REGLES_DESIGN.md, section 5 ; validé le 2026-12-15, inspiré de Blackbuur
// mais avec son propre dessin) : une barre arrondie qui flotte en bas de l'écran, 5 raccourcis.
// - Une seule pastille orange glisse sous la rubrique à l'écran, qui seule affiche son nom.
// - Au clic sur une rubrique, la pastille y glisse aussitôt et son nom s'affiche.
// - En descendant, le menu se resserre un peu ; en remontant, il reprend sa taille.
// - Un fin trait orange en haut du menu montre l'avancée dans la page (CSS, lié au défilement).
// - Il s'efface quand on écrit dans un champ (le clavier du téléphone prend la place).
// Masqué sur ordinateur (la barre du haut suffit) et dans la salle de cinéma du Parcours.
export function MenuBasMobile({ langue, liens, libelle }: { langue: string; liens: { ancre: AncreMenuBas; libelle: string }[]; libelle: string }) {
  const chemin = usePathname();
  const surAccueil = chemin === `/${langue}`;
  const [actif, setActif] = useState<AncreMenuBas>("accueil");
  const [compact, setCompact] = useState(false);
  const [efface, setEfface] = useState(false);
  const [pastille, setPastille] = useState<{ x: number; largeur: number } | null>(null);
  const liste = useRef<HTMLUListElement>(null);
  const verrou = useRef(0); // heure jusqu'à laquelle on garde la rubrique cliquée

  // instant : heure du clic (e.timeStamp, même horloge que performance.now())
  const choisir = (ancre: AncreMenuBas, instant: number) => {
    verrou.current = instant + VERROU_CLIC;
    setActif(ancre);
    setCompact(false);
  };

  // Sur l'accueil : repère la section qui occupe le milieu de l'écran
  useEffect(() => {
    if (!surAccueil) return;
    const sections = liens.map((l) => document.getElementById(l.ancre)).filter((s): s is HTMLElement => s !== null);
    const observateur = new IntersectionObserver(
      (entrees) => {
        if (performance.now() < verrou.current) return;
        for (const e of entrees) if (e.isIntersecting) setActif(e.target.id as AncreMenuBas);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observateur.observe(s));
    return () => observateur.disconnect();
  }, [surAccueil, liens]);

  // Compacté en descendant, déplié en remontant (et toujours déplié tout en haut)
  useEffect(() => {
    let dernier = window.scrollY;
    const surDefilement = () => {
      const y = window.scrollY;
      if (performance.now() < verrou.current) {
        dernier = y;
        return;
      }
      if (y < 40) setCompact(false);
      else if (Math.abs(y - dernier) < SEUIL) return;
      else setCompact(y > dernier);
      dernier = y;
    };
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => window.removeEventListener("scroll", surDefilement);
  }, []);

  // Clavier ouvert (on écrit dans un champ) : le menu s'efface
  useEffect(() => {
    const ecrit = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.matches("textarea, input:not([type=radio]):not([type=checkbox]):not([type=submit])");
    const entree = (e: FocusEvent) => setEfface(ecrit(e.target));
    const sortie = () => setEfface(false);
    window.addEventListener("focusin", entree);
    window.addEventListener("focusout", sortie);
    return () => {
      window.removeEventListener("focusin", entree);
      window.removeEventListener("focusout", sortie);
    };
  }, []);

  // La pastille orange suit la place et la largeur du lien actif, même pendant qu'il s'élargit
  const ancreVisible = surAccueil ? actif : null;
  useLayoutEffect(() => {
    const ul = liste.current;
    const lien = ancreVisible ? ul?.querySelector<HTMLElement>(`[data-ancre="${ancreVisible}"]`) : null;
    if (!ul || !lien) return;
    // ResizeObserver mesure tout de suite, puis à chaque changement de largeur.
    // Place mesurée depuis le début de la liste (le lien est dans un <li> en position relative)
    const mesurer = () => setPastille({ x: (lien.parentElement?.offsetLeft ?? 0) + lien.offsetLeft, largeur: lien.offsetWidth });
    const observateur = new ResizeObserver(mesurer);
    // On suit tous les liens : quand un autre nom se replie, le lien actif se décale
    ul.querySelectorAll("a").forEach((a) => observateur.observe(a));
    // Dernière mesure à la fin de chaque mouvement (noms qui se déplient ou se replient)
    ul.addEventListener("transitionend", mesurer);
    return () => {
      observateur.disconnect();
      ul.removeEventListener("transitionend", mesurer);
    };
  }, [ancreVisible]);

  if (chemin.startsWith(`/${langue}/parcours`)) return null;

  return (
    <nav
      aria-label={libelle}
      className={cn(
        "animer-arrivee-menu-bas fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 transition-[transform,opacity] duration-500 ease-out lg:hidden",
        efface && "pointer-events-none translate-y-[160%] opacity-0",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden rounded-full border bg-background/85 shadow-[0_16px_40px_-16px_color-mix(in_srgb,var(--encre),transparent_50%)] backdrop-blur-md transition-[padding] duration-500 ease-out",
          compact ? "p-1" : "p-1.5",
        )}
      >
        {/* Avancée dans la page : fin trait orange en haut du menu */}
        <span aria-hidden className="progression-menu-bas absolute inset-x-4 top-0 h-0.5 origin-left rounded-full bg-primary" />
        <ul ref={liste} className="relative flex items-center">
          {/* Pastille orange qui glisse d'une rubrique à l'autre */}
          {pastille && ancreVisible && (
            <li
              aria-hidden
              className="absolute top-0 left-0 h-full rounded-full bg-primary shadow-[0_8px_18px_-8px_var(--primary)] transition-[transform,width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateX(${pastille.x}px)`, width: pastille.largeur }}
            />
          )}
          {liens.map((l) => {
            const Icone = icones[l.ancre];
            const estActif = ancreVisible === l.ancre;
            const nomVisible = estActif;
            return (
              <li key={l.ancre} className="relative">
                <a
                  href={`/${langue}#${l.ancre}`}
                  data-ancre={l.ancre}
                  onClick={(e) => choisir(l.ancre, e.timeStamp)}
                  aria-current={estActif ? "location" : undefined}
                  className={cn(
                    "flex items-center rounded-full no-underline transition-[padding,color] duration-500 ease-out active:[&>svg]:scale-75",
                    compact ? "h-11 px-3" : "h-12 px-3.5",
                    estActif ? "text-primary-foreground" : "text-muted-foreground",
                  )}
                >
                  <Icone className={cn("size-5 shrink-0 transition-transform duration-300", estActif && "scale-110")} aria-hidden />
                  {/* Le nom reste lisible par les lecteurs d'écran, même quand il est replié */}
                  <span
                    className={cn(
                      "overflow-hidden text-petit font-bold whitespace-nowrap transition-[max-width,margin,opacity] duration-500 ease-out",
                      nomVisible ? "ml-2 max-w-28 opacity-100" : "max-w-0 opacity-0",
                    )}
                  >
                    {l.libelle}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
