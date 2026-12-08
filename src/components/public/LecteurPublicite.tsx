"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

// Lecteur d'une publicité : d'abord l'image d'aperçu et un bouton « Lire » (rien n'est téléchargé),
// puis, au clic, la vraie vidéo avec ses commandes (lecture, son, plein écran).
// Toutes les cartes ont le même cadre 16:9 ; une vidéo verticale (réseaux sociaux) y est centrée
// dans un cadre 9:16, sur un fond fait de son aperçu flouté.
export function LecteurPublicite({
  video,
  apercu,
  format,
  titre,
  libelleLire,
  numero,
}: {
  video: string;
  apercu?: string;
  format: "paysage" | "portrait";
  titre: string;
  libelleLire: string;
  numero: number;
}) {
  const [lancee, setLancee] = useState(false);
  const portrait = format === "portrait";

  return (
    <div className="relative flex aspect-video justify-center overflow-hidden bg-secondary">
      {portrait && apercu && (
        <Image src={apercu} alt="" fill sizes="50vw" className="scale-110 object-cover opacity-50 blur-2xl" aria-hidden />
      )}
      <div className={cn("relative h-full", portrait ? "aspect-[9/16]" : "w-full")}>
        {lancee ? (
          <video src={video} poster={apercu} controls autoPlay playsInline className="h-full w-full bg-secondary object-contain" />
        ) : (
          <button
            type="button"
            onClick={() => setLancee(true)}
            className="group absolute inset-0 block w-full"
            aria-label={`${libelleLire} : ${titre}`}
          >
            {apercu && <Image src={apercu} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
            <span className="absolute inset-0 bg-secondary/20 transition-colors group-hover:bg-secondary/40" />
            <span className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
              <Play className="size-7 translate-x-0.5 fill-current" aria-hidden />
            </span>
          </button>
        )}
      </div>
      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-background px-3 py-1 font-heading text-petit font-extrabold">
        {String(numero).padStart(2, "0")}
      </span>
    </div>
  );
}
