"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Mail, MapPin, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  photo: { src?: string | null; alt: string; detouree: boolean };
  prenom: string;
  nom: string;
  titre: string;
  localisation: string;
  email: string;
  reseaux: { reseau: string; url: string }[];
  textes: { retourner: string; titreDos: string };
};

// Badge suspendu du Hero (REGLES_DESIGN.md, sections 6 et 7) :
// un badge blanc à bandeau orange, accroché à un cordon orange, qui tombe du haut
// de l'écran, se balance, fait un tour, puis s'arrête. Au clic, il se retourne
// et montre au dos l'e-mail et les réseaux.
// « Client component » : il s'exécute aussi dans le navigateur, car il doit
// se souvenir si le badge est retourné ou non (état « retourne »).
export function BadgeHero({ photo, prenom, nom, titre, localisation, email, reseaux, textes }: Props) {
  const [retourne, setRetourne] = useState(false);
  const basculer = () => setRetourne((r) => !r);

  return (
    // Chute depuis le haut de l'écran
    <div className="animer-chute relative z-10 flex flex-col lg:h-full items-center">
      {/* Balancement : le point d'accroche est en haut du cordon */}
      <div className="animer-balancement flex origin-top lg:h-full flex-col items-center">
        {/* Cordon orange (s'étire jusqu'en haut de la section sur ordinateur) */}
        <div aria-hidden className="h-20 w-1 rounded-b-full bg-primary lg:min-h-24 lg:flex-1" />
        {/* Attache métallique */}
        <div aria-hidden className="-mt-1 h-5 w-7 rounded-md border-2 border-border bg-muted" />

        <div className="relative -mt-1 w-64 perspective-[900px] sm:w-72">
          {/* Bouton pour retourner le badge (utilisable au clavier) */}
          <button
            type="button"
            onClick={basculer}
            aria-label={textes.retourner}
            aria-pressed={retourne}
            className="absolute top-2 right-2 z-20 flex size-9 items-center justify-center rounded-full bg-card text-foreground shadow-md transition-transform hover:rotate-45"
          >
            <RotateCw className="size-4" aria-hidden />
          </button>

          {/* Tour complet après la chute (séparé du retournement pour ne pas se gêner) */}
          <div className="animer-tour transform-3d">
            <div className={cn("relative grid transition-transform duration-500 transform-3d", retourne && "rotate-y-180")}>
              {/* --- Recto : photo, nom, titre --- */}
              <div
                onClick={basculer}
                inert={retourne}
                className="col-start-1 row-start-1 cursor-pointer overflow-hidden rounded-2xl border bg-card shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--encre),transparent_40%)] backface-hidden"
              >
                <Bandeau />
                <div className="flex flex-col gap-4 p-4">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                    {photo.src && (
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        priority
                        sizes="(min-width: 640px) 288px, 256px"
                        className="object-cover object-top"
                      />
                    )}
                  </div>
                  <div className="flex flex-col gap-1 text-center">
                    <p className="font-heading text-xl font-bold leading-tight">
                      {prenom} {nom}
                    </p>
                    <p className="text-etiquette font-bold uppercase tracking-widest text-lien">{titre}</p>
                    <p className="inline-flex items-center justify-center gap-1 text-petit text-muted-foreground">
                      <MapPin className="size-3.5" aria-hidden />
                      {localisation}
                    </p>
                  </div>
                </div>
              </div>

              {/* --- Verso : e-mail et réseaux --- */}
              <div
                inert={!retourne}
                className="col-start-1 row-start-1 flex rotate-y-180 flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--encre),transparent_40%)] backface-hidden"
              >
                <Bandeau />
                <div className="flex flex-1 flex-col justify-center gap-6 p-6">
                  <p className="font-heading text-2xl font-bold">{textes.titreDos}</p>
                  <a href={`mailto:${email}`} className="inline-flex items-center gap-2 text-petit">
                    <Mail className="size-4 shrink-0" aria-hidden />
                    <span className="min-w-0 break-all">{email}</span>
                  </a>
                  <ul className="flex flex-col gap-3">
                    {reseaux.map((r) => (
                      <li key={r.reseau}>
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-petit font-medium"
                        >
                          {r.reseau} <ArrowUpRight className="size-4" aria-hidden />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Bandeau orange en haut du badge, avec la fente où passe l'attache
function Bandeau() {
  return (
    <div aria-hidden className="flex h-12 items-center justify-center bg-primary">
      <span className="h-2 w-12 rounded-full bg-background" />
    </div>
  );
}
