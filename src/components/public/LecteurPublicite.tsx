"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { Maximize2, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Etat = "ferme" | "grand" | "mini";

// Événement partagé : quand une publicité s'ouvre, les autres se ferment (une seule vidéo à la fois)
const EVENEMENT = "publicite-ouverte";
// Distance de défilement (en pixels) à partir de laquelle la vidéo agrandie se réduit en petit lecteur
const SEUIL_DEFILEMENT = 40;

// Lecteur d'une publicité (REGLES_DESIGN.md) :
// - sur la carte : l'image d'aperçu et un bouton « Lire » (rien n'est téléchargé) ;
// - au clic : la vidéo s'ouvre en grand par-dessus la page et démarre (Échap, ✕ ou clic à côté pour fermer) ;
// - si l'on fait défiler la page, elle se réduit en petit lecteur dans le coin et continue de jouer :
//   boutons pause / lecture, agrandir et fermer. C'est toujours la même vidéo : elle ne repart pas à zéro.
// Sur la carte, une vidéo verticale (réseaux sociaux) est centrée dans un cadre 9:16, sur son aperçu flouté.
export function LecteurPublicite({
  video,
  apercu,
  format,
  titre,
  numero,
  libelles,
}: {
  video: string;
  apercu?: string;
  format: "paysage" | "portrait";
  titre: string;
  numero: number;
  libelles: { lire: string; fermer: string; pause: string; reprendre: string; agrandir: string };
}) {
  const [etat, setEtat] = useState<Etat>("ferme");
  const [enPause, setEnPause] = useState(false);
  const lecteur = useRef<HTMLVideoElement>(null);
  const declencheur = useRef<HTMLButtonElement>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const portrait = format === "portrait";

  const fermer = () => {
    setEtat("ferme");
    declencheur.current?.focus();
  };

  const ouvrir = () => {
    window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: video }));
    setEnPause(false);
    setEtat("grand");
  };

  // Une autre publicité s'ouvre : celle-ci se ferme
  useEffect(() => {
    const autre = (e: Event) => (e as CustomEvent<string>).detail !== video && setEtat("ferme");
    window.addEventListener(EVENEMENT, autre);
    return () => window.removeEventListener(EVENEMENT, autre);
  }, [video]);

  // Vidéo agrandie : Échap la ferme ; défiler la page la réduit en petit lecteur
  useEffect(() => {
    if (etat !== "grand") return;
    boutonFermer.current?.focus();
    const depart = window.scrollY;
    const touche = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    const defilement = () => Math.abs(window.scrollY - depart) > SEUIL_DEFILEMENT && setEtat("mini");
    window.addEventListener("keydown", touche);
    window.addEventListener("scroll", defilement, { passive: true });
    return () => {
      window.removeEventListener("keydown", touche);
      window.removeEventListener("scroll", defilement);
    };
  }, [etat]);

  const basculerPause = () => {
    const v = lecteur.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  const grand = etat === "grand";
  const boutonRond =
    "flex shrink-0 items-center justify-center rounded-full bg-secondary-foreground/10 text-secondary-foreground hover:bg-primary";

  return (
    <>
      <div className="relative flex aspect-video justify-center overflow-hidden bg-secondary">
        {portrait && apercu && (
          <Image src={apercu} alt="" fill sizes="50vw" className="scale-110 object-cover opacity-50 blur-2xl" aria-hidden />
        )}
        <div className={cn("relative h-full", portrait ? "aspect-[9/16]" : "w-full")}>
          <button
            ref={declencheur}
            type="button"
            onClick={ouvrir}
            className="group absolute inset-0 block w-full"
            aria-label={`${libelles.lire} : ${titre}`}
          >
            {apercu && <Image src={apercu} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
            <span className="absolute inset-0 bg-secondary/20 transition-colors group-hover:bg-secondary/40" />
            <span className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
              <Play className="size-7 translate-x-0.5 fill-current" aria-hidden />
            </span>
          </button>
        </div>
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-background px-3 py-1 font-heading text-petit font-extrabold">
          {String(numero).padStart(2, "0")}
        </span>
      </div>

      {etat !== "ferme" &&
        createPortal(
          <div
            role={grand ? "dialog" : "region"}
            aria-modal={grand || undefined}
            aria-label={titre}
            onClick={(e) => grand && e.target === e.currentTarget && fermer()}
            className={cn(
              "fixed z-50",
              grand
                ? "animer-fondu-video inset-0 flex flex-col items-center justify-center gap-4 bg-secondary/90 p-4 backdrop-blur-sm sm:p-10"
                : cn(
                    "animer-mini-video right-4 bottom-24 lg:bottom-4 flex flex-col gap-2 rounded-2xl bg-secondary p-2 shadow-2xl",
                    portrait ? "w-40 sm:w-48" : "w-64 sm:w-80",
                  ),
            )}
          >
            <video
              ref={lecteur}
              src={video}
              poster={apercu}
              controls={grand}
              autoPlay
              playsInline
              onPlay={() => setEnPause(false)}
              onPause={() => setEnPause(true)}
              onClick={() => !grand && setEtat("grand")}
              className={cn(
                "bg-secondary",
                portrait ? "aspect-[9/16]" : "aspect-video",
                grand
                  ? cn(
                      "animer-agrandissement-video max-h-[80vh] max-w-full rounded-2xl shadow-2xl",
                      portrait ? "h-[80vh]" : "w-[min(100%,72rem)]",
                    )
                  : "w-full cursor-pointer rounded-xl",
              )}
            />

            {grand ? (
              <>
                <p className="max-w-full truncate font-heading text-lg font-bold text-secondary-foreground">{titre}</p>
                <button
                  ref={boutonFermer}
                  type="button"
                  onClick={fermer}
                  aria-label={libelles.fermer}
                  className={cn(boutonRond, "absolute top-4 right-4 size-11")}
                >
                  <X aria-hidden />
                </button>
              </>
            ) : (
              <div className={cn("flex items-center gap-1.5", portrait && "justify-between")}>
                <button
                  type="button"
                  onClick={basculerPause}
                  aria-label={enPause ? libelles.reprendre : libelles.pause}
                  className={cn(boutonRond, "size-9")}
                >
                  {enPause ? <Play className="size-4 fill-current" aria-hidden /> : <Pause className="size-4 fill-current" aria-hidden />}
                </button>
                <p className={cn("min-w-0 flex-1 truncate text-petit font-bold text-secondary-foreground", portrait && "sr-only")}>
                  {titre}
                </p>
                <button type="button" onClick={() => setEtat("grand")} aria-label={libelles.agrandir} className={cn(boutonRond, "size-9")}>
                  <Maximize2 className="size-4" aria-hidden />
                </button>
                <button type="button" onClick={fermer} aria-label={libelles.fermer} className={cn(boutonRond, "size-9")}>
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}
