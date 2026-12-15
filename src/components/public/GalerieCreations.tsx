"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CategorieCreation } from "@/lib/data/contenu";

type Creation = { id: number; categorie: CategorieCreation; titre: string; client: string; image: string };

const ORDRE: CategorieCreation[] = ["affiche", "logo", "brochure"];
// Inclinaison finale des cartes posées sur la table (en degrés), pour un effet « distribué à la main »
const INCLINAISONS = [-4, 3, -2, 5, -5, 2, -3, 4];

// Galerie de la section « Créations » (REGLES_DESIGN.md) : un classeur par type (affiches, logos, brochures),
// les visuels dépassent du haut du classeur. Clic sur un classeur : il s'ouvre et ses cartes se distribuent
// une à une sur la « table » en dessous. Clic sur une carte : grande image (flèches ← →, Échap pour fermer).
export function GalerieCreations({
  liste,
  libelles,
}: {
  liste: Creation[];
  libelles: {
    affiches: string;
    logos: string;
    brochures: string;
    filtres: string;
    visuels: string;
    ouvrir: string;
    refermer: string;
    agrandir: string;
    fermer: string;
    precedente: string;
    suivante: string;
  };
}) {
  const [classeur, setClasseur] = useState<CategorieCreation | null>(null);
  const [ouverte, setOuverte] = useState<number | null>(null); // position de la carte agrandie
  const table = useRef<HTMLDivElement>(null);

  const noms: Record<CategorieCreation, string> = { affiche: libelles.affiches, logo: libelles.logos, brochure: libelles.brochures };
  const classeurs = ORDRE.map((categorie) => ({ categorie, cartes: liste.filter((c) => c.categorie === categorie) })).filter(
    (c) => c.cartes.length > 0,
  );
  // « 1 visuel » au singulier : on retire le « s » final du libellé (visuels → visuel, visuals → visual)
  const compter = (n: number) => `${n} ${n > 1 ? libelles.visuels : (libelles.visuels ?? "").replace(/s$/, "")}`;
  const cartes = classeur ? liste.filter((c) => c.categorie === classeur) : [];

  const basculer = (categorie: CategorieCreation) => {
    const suivant = classeur === categorie ? null : categorie;
    setClasseur(suivant);
    // Sur petit écran, la table est sous les classeurs : on la fait venir à l'écran
    if (suivant) requestAnimationFrame(() => table.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  const aller = useCallback(
    (sens: -1 | 1) => setOuverte((i) => (i === null ? i : (i + sens + cartes.length) % cartes.length)),
    [cartes.length],
  );

  useEffect(() => {
    if (ouverte === null) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") aller(-1);
      if (e.key === "ArrowRight") aller(1);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouverte, aller]);

  const courante = ouverte === null ? null : cartes[ouverte];

  return (
    <div className="flex flex-col gap-10">
      {/* Les classeurs */}
      <ul aria-label={libelles.filtres} className="grid grid-cols-3 gap-3 pt-8 sm:gap-6 sm:pt-10">
        {classeurs.map(({ categorie, cartes: contenu }, rang) => {
          const actif = classeur === categorie;
          const apercus = contenu.slice(0, 3);
          return (
            <li key={categorie} className="apparition-defilement" style={{ "--i": rang } as CSSProperties}>
              <button
                type="button"
                aria-expanded={actif}
                aria-controls="table-creations"
                onClick={() => basculer(categorie)}
                className="group relative block h-36 w-full [perspective:900px] sm:h-56"
              >
                <span className="sr-only">
                  {actif ? libelles.refermer : libelles.ouvrir} : {noms[categorie]} ({compter(contenu.length)})
                </span>
                {/* Dos du classeur et son onglet */}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-[78%] rounded-2xl rounded-tl-none bg-primary sm:rounded-3xl" />
                <span aria-hidden className="absolute bottom-[78%] left-0 h-4 w-2/5 rounded-t-xl bg-primary sm:h-6 sm:rounded-t-2xl" />
                {/* Visuels rangés, qui dépassent du haut */}
                {apercus.map((c, i) => (
                  <span
                    key={c.id}
                    aria-hidden
                    style={
                      {
                        "--angle": `${(i - (apercus.length - 1) / 2) * 9}deg`,
                        "--decalage": `${(i - (apercus.length - 1) / 2) * 22}px`,
                      } as CSSProperties
                    }
                    className={cn(
                      "absolute bottom-[34%] left-1/2 aspect-[4/5] w-14 -translate-x-1/2 translate-y-0 rotate-(--angle) overflow-hidden rounded-lg border-2 border-background bg-background shadow-md transition-transform duration-500 ease-out sm:w-28 sm:rounded-xl sm:border-4",
                      "group-hover:translate-x-[calc(-50%+var(--decalage))] group-hover:-translate-y-4",
                      actif && "translate-x-[calc(-50%+var(--decalage))] -translate-y-6",
                    )}
                  >
                    <Image src={c.image} alt="" fill sizes="112px" className="object-cover" />
                  </span>
                ))}
                {/* Poche avant : elle s'abaisse quand le classeur est ouvert */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 bottom-0 flex h-[52%] origin-bottom items-end justify-between gap-3 rounded-2xl p-3 text-left sm:rounded-3xl sm:p-5 text-primary-foreground shadow-[0_-8px_24px_-12px_color-mix(in_srgb,var(--encre),transparent_50%)] transition-transform duration-500",
                    "bg-[color-mix(in_srgb,var(--primary),var(--background)_14%)]",
                    actif ? "[transform:rotateX(-28deg)]" : "group-hover:[transform:rotateX(-10deg)]",
                  )}
                >
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-heading text-sm leading-tight font-extrabold sm:text-xl">{noms[categorie]}</span>
                    <span className="block text-[0.75rem] font-medium opacity-90 sm:text-petit">{compter(contenu.length)}</span>
                  </span>
                  <span className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-background text-primary sm:flex">
                    <ChevronDown className={cn("size-5 transition-transform duration-300", actif && "rotate-180")} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* La table : les cartes du classeur ouvert, distribuées une à une */}
      <div id="table-creations" ref={table} className="scroll-mt-28">
        {classeur && (
          <ul key={classeur} className="flex flex-wrap justify-center gap-4 rounded-3xl bg-muted p-6 sm:gap-6 sm:p-10">
            {cartes.map((c, i) => (
              <li
                key={c.id}
                className="animer-distribution-carte"
                style={
                  {
                    "--inclinaison": `${INCLINAISONS[i % INCLINAISONS.length]}deg`,
                    animationDelay: `${Math.min(i, 12) * 80}ms`,
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  onClick={() => setOuverte(i)}
                  className="group block w-36 rounded-2xl bg-background p-2 text-left shadow-[0_14px_28px_-14px_color-mix(in_srgb,var(--encre),transparent_45%)] transition-transform duration-300 hover:-translate-y-2 hover:rotate-[calc(-1*var(--inclinaison))] sm:w-44"
                >
                  <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                    <Image src={c.image} alt={`${c.titre} — ${c.client}`} fill sizes="176px" className="object-cover" />
                  </span>
                  <span className="block truncate px-1 pt-2 text-petit font-bold">{c.titre}</span>
                  <span className="block truncate px-1 text-[0.75rem] text-muted-foreground">{c.client}</span>
                  <span className="sr-only">{libelles.agrandir}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog.Root open={courante !== null} onOpenChange={(o) => !o && setOuverte(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-secondary/85 backdrop-blur-sm" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4 outline-none sm:p-10"
          >
            {courante && (
              <>
                <div className="relative h-full max-h-[78vh] w-full max-w-5xl">
                  <Image src={courante.image} alt={`${courante.titre} — ${courante.client}`} fill sizes="90vw" className="object-contain" />
                </div>
                <div className="flex w-full max-w-5xl items-center justify-between gap-4 text-secondary-foreground">
                  <div className="min-w-0">
                    <Dialog.Title className="truncate font-heading text-lg font-bold">{courante.titre}</Dialog.Title>
                    <p className="truncate text-petit text-secondary-foreground/70">
                      {courante.client} · {(ouverte ?? 0) + 1}/{cartes.length}
                    </p>
                  </div>
                  {cartes.length > 1 && (
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => aller(-1)}
                        aria-label={libelles.precedente}
                        className="flex size-11 items-center justify-center rounded-full bg-secondary-foreground/10 hover:bg-primary"
                      >
                        <ChevronLeft aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => aller(1)}
                        aria-label={libelles.suivante}
                        className="flex size-11 items-center justify-center rounded-full bg-secondary-foreground/10 hover:bg-primary"
                      >
                        <ChevronRight aria-hidden />
                      </button>
                    </div>
                  )}
                </div>
                <Dialog.Close
                  aria-label={libelles.fermer}
                  className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-secondary-foreground/10 text-secondary-foreground hover:bg-primary"
                >
                  <X aria-hidden />
                </Dialog.Close>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
