"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import Image from "next/image";
import { ArrowUpRight, BadgeCheck, Briefcase, Mail, MapPin, RotateCw, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

const icones = { briefcase: Briefcase, trophy: Trophy, badge: BadgeCheck };

// Position de chaque carte autour du badge.
// Sur les bords du badge, à la même hauteur sur mobile et sur ordinateur (demande du 2026-12-08) ;
// sur mobile, elles débordent moins de l'écran (marges plus petites).
const positionsCartes = ["top-[14%] -left-1 lg:-left-16", "top-[46%] -right-1 lg:-right-14", "top-[55%] -left-1 lg:top-[60%] lg:-left-20"];

// Inclinaison maximale du badge sous la souris (en degrés) : légère, pour ne pas gêner la lecture
const INCLINAISON_MAX = 6;

type Props = {
  photo: { src?: string | null; alt: string };
  prenom: string;
  nom: string;
  titre: string;
  localisation: string;
  email: string;
  reseaux: { reseau: string; url: string }[];
  cartes: { icone: keyof typeof icones; surTitre: string; texte: string }[];
  textes: { retourner: string; titreDos: string };
};

// Badge suspendu de la section « À propos » (REGLES_DESIGN.md, sections 6 et 7) :
// badge blanc à bandeau orange, accroché à un cordon orange, devant un halo et un grand cercle orange.
// Quand la section arrive à l'écran : le badge tombe, se balance et fait un tour ; les cartes
// d'information tombent l'une après l'autre et rebondissent. Sous la souris, le badge s'incline
// un peu. Au clic, il se retourne et montre au dos l'e-mail et les réseaux.
// « Client component » : il s'exécute aussi dans le navigateur, pour savoir quand la section
// est visible, suivre la souris et se souvenir si le badge est retourné.
export function BadgePortrait({ photo, prenom, nom, titre, localisation, email, reseaux, cartes, textes }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [animer, setAnimer] = useState(true);
  const [retourne, setRetourne] = useState(false);
  const [inclinaison, setInclinaison] = useState({ x: 0, y: 0 });
  const basculer = () => setRetourne((r) => !r);

  // Lance les animations quand la scène entre à l'écran (une seule fois).
  // Avec « réduire les animations » : tout apparaît d'un coup, sans mouvement.
  useEffect(() => {
    const element = scene.current;
    if (!element) return;
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          setAnimer(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
          setVisible(true);
          observateur.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observateur.observe(element);
    return () => observateur.disconnect();
  }, []);

  // Inclinaison douce selon la position de la souris sur le badge (souris uniquement, pas au doigt)
  const suivreSouris = (e: PointerEvent<HTMLDivElement>) => {
    if (!animer || e.pointerType !== "mouse") return;
    const zone = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - zone.left) / zone.width - 0.5;
    const y = (e.clientY - zone.top) / zone.height - 0.5;
    setInclinaison({ x: -y * INCLINAISON_MAX * 2, y: x * INCLINAISON_MAX * 2 });
  };

  const cache = !visible && "opacity-0";
  const ombre = "shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--encre),transparent_40%)]";

  // [zoom:0.88] : le badge et ses cartes forment un tout ; on réduit l'ensemble d'un coup,
  // pour que les cartes gardent leur taille et leur place par rapport au badge.
  return (
    <div ref={scene} className="group relative mx-auto flex w-full max-w-[440px] flex-col items-center pb-6 [zoom:0.88]">
      {/* Décor derrière le badge : halo et grand cercle orange */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 aspect-[4/5] transition-opacity duration-700",
          visible ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="absolute -inset-12 rounded-full bg-[radial-gradient(circle_at_50%_55%,color-mix(in_srgb,var(--primary),transparent_45%),transparent_68%)] blur-2xl" />
        <div className="absolute inset-x-[4%] bottom-[4%] aspect-square rounded-full bg-primary" />
      </div>

      {/* Chute depuis le haut */}
      <div className={cn("relative z-10 flex flex-col items-center", cache, visible && animer && "animer-chute")}>
        {/* Balancement : le point d'accroche est en haut du cordon */}
        <div className={cn("flex origin-top flex-col items-center", visible && animer && "animer-balancement")}>
          {/* Cordon orange et attache métallique */}
          <div aria-hidden className="h-24 w-1 rounded-b-full bg-primary" />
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

            {/* Inclinaison sous la souris */}
            <div
              onPointerMove={suivreSouris}
              onPointerLeave={() => setInclinaison({ x: 0, y: 0 })}
              className="transition-transform duration-300 ease-out transform-3d"
              style={{ transform: `rotateX(${inclinaison.x}deg) rotateY(${inclinaison.y}deg)` }}
            >
              {/* Tour complet après la chute (séparé du retournement pour ne pas se gêner) */}
              <div className={cn("transform-3d", visible && animer && "animer-tour")}>
                <div className={cn("relative grid transition-transform duration-500 transform-3d", retourne && "rotate-y-180")}>
                  {/* --- Recto : photo, nom, titre --- */}
                  <div
                    onClick={basculer}
                    inert={retourne}
                    className={cn(
                      "col-start-1 row-start-1 cursor-pointer overflow-hidden rounded-2xl border bg-card backface-hidden",
                      ombre,
                    )}
                  >
                    <Bandeau />
                    <div className="flex flex-col gap-4 p-4">
                      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                        {photo.src && (
                          <Image
                            src={photo.src}
                            alt={photo.alt}
                            fill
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
                    className={cn(
                      "col-start-1 row-start-1 flex rotate-y-180 flex-col overflow-hidden rounded-2xl border bg-card backface-hidden",
                      ombre,
                    )}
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
      </div>

      {/* Cartes d'information : elles tombent l'une après l'autre, puis flottent.
          Masquées quand le badge est retourné, pour ne pas cacher ses liens. */}
      <div className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300 group-has-[[aria-pressed=true]]:opacity-0 top-auto aspect-[4/5]">
        {cartes.map((c, i) => {
          const Icone = icones[c.icone];
          return (
            <div
              key={c.texte}
              className={cn("absolute", positionsCartes[i], cache, visible && animer && "animer-arrivee-carte")}
              style={{ animationDelay: `${1.2 + i * 0.25}s` }}
            >
              <div
                className="animer-flottement flex max-w-[10.5rem] items-center gap-2 rounded-xl border bg-card p-1.5 pr-2.5 sm:max-w-[13rem] sm:p-2 sm:pr-3 shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--encre),transparent_60%)]"
                style={{ animationDelay: `${i * -2}s` }}
              >
                <span className="flex size-7 shrink-0 sm:size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icone className="size-4" aria-hidden />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-etiquette font-bold uppercase tracking-wide text-lien">{c.surTitre}</span>
                  <span className="text-[0.8rem] leading-snug font-medium sm:text-petit">{c.texte}</span>
                </span>
              </div>
            </div>
          );
        })}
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
