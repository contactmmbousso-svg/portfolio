"use client";

import { useState } from "react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { Play, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Lecteur d'une publicité : sur la carte, l'image d'aperçu et un bouton « Lire » (rien n'est téléchargé).
// Au clic, la vidéo s'ouvre en grand par-dessus la page, sur fond encre, et démarre avec ses commandes
// (lecture, son, plein écran). Échap, le bouton ✕ ou un clic à côté la referment (la vidéo s'arrête).
// Sur la carte, toutes les vidéos ont le même cadre 16:9 ; une vidéo verticale (réseaux sociaux)
// y est centrée dans un cadre 9:16, sur un fond fait de son aperçu flouté.
export function LecteurPublicite({
  video,
  apercu,
  format,
  titre,
  libelleLire,
  libelleFermer,
  numero,
}: {
  video: string;
  apercu?: string;
  format: "paysage" | "portrait";
  titre: string;
  libelleLire: string;
  libelleFermer: string;
  numero: number;
}) {
  const [ouverte, setOuverte] = useState(false);
  const portrait = format === "portrait";

  return (
    <Dialog.Root open={ouverte} onOpenChange={setOuverte}>
      <div className="relative flex aspect-video justify-center overflow-hidden bg-secondary">
        {portrait && apercu && (
          <Image src={apercu} alt="" fill sizes="50vw" className="scale-110 object-cover opacity-50 blur-2xl" aria-hidden />
        )}
        <div className={cn("relative h-full", portrait ? "aspect-[9/16]" : "w-full")}>
          <Dialog.Trigger className="group absolute inset-0 block w-full" aria-label={`${libelleLire} : ${titre}`}>
            {apercu && <Image src={apercu} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />}
            <span className="absolute inset-0 bg-secondary/20 transition-colors group-hover:bg-secondary/40" />
            <span className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
              <Play className="size-7 translate-x-0.5 fill-current" aria-hidden />
            </span>
          </Dialog.Trigger>
        </div>
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-background px-3 py-1 font-heading text-petit font-extrabold">
          {String(numero).padStart(2, "0")}
        </span>
      </div>

      <Dialog.Portal>
        <Dialog.Overlay className="animer-fondu-video fixed inset-0 z-50 bg-secondary/90 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          onClick={(e) => e.target === e.currentTarget && setOuverte(false)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 p-4 outline-none sm:p-10"
        >
          <video
            src={video}
            poster={apercu}
            controls
            autoPlay
            playsInline
            className={cn(
              "animer-agrandissement-video max-h-[80vh] max-w-full rounded-2xl bg-secondary shadow-2xl",
              portrait ? "aspect-[9/16] h-[80vh]" : "aspect-video w-[min(100%,72rem)]",
            )}
          />
          <Dialog.Title className="max-w-full truncate font-heading text-lg font-bold text-secondary-foreground">{titre}</Dialog.Title>
          <Dialog.Close
            aria-label={libelleFermer}
            className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-secondary-foreground/10 text-secondary-foreground hover:bg-primary"
          >
            <X aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
