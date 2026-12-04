"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { creerAmbiance, type Ambiance } from "./ambiance";

// Une étape (formation, expérience, événement) racontée dans le détail d'une année
export type DetailCinema = {
  intitule: string;
  organisation: string;
  lieu: string;
  periode: string;
  description: string;
  enCours: boolean;
};

// Un chapitre du film = une année
export type ChapitreCinema = {
  annee: string;
  titre: string;
  recit: string;
  images: { src: string; alt: string }[];
  details: DetailCinema[];
};

export type TextesCinema = {
  presente: string;
  alAffiche: string;
  titrePage: string;
  sousTitrePage: string;
  chapitre: string;
  lecture: string;
  pause: string;
  precedent: string;
  suivant: string;
  pellicule: string;
  passerIntro: string;
  enCours: string;
  fin: string;
  finTexte: string;
  boutonContact: string;
  boutonRetour: string;
  son: string;
  activerSon: string;
  couperSon: string;
  detailsAnnee: string;
  etapes: string;
};

// Durée de projection de chaque image (ou du carton quand l'année n'a pas encore de photo)
const DUREE_IMAGE = 5000;
const REQUETE_MOUVEMENT = "(prefers-reduced-motion: reduce)";

// Lit la préférence « réduire les animations » du visiteur, et suit ses changements
function abonner(rappel: () => void) {
  const requete = window.matchMedia(REQUETE_MOUVEMENT);
  requete.addEventListener("change", rappel);
  return () => requete.removeEventListener("change", rappel);
}
function usePrefereMoinsDAnimations() {
  return useSyncExternalStore(abonner, () => window.matchMedia(REQUETE_MOUVEMENT).matches, () => false);
}

// Le navigateur sait-il produire du son (Web Audio) ? (faux côté serveur)
const sansAbonnement = () => () => {};
function useSonDisponible() {
  return useSyncExternalStore(sansAbonnement, () => "AudioContext" in window || "webkitAudioContext" in window, () => false);
}

// Bobine de film (dessin) : tourne quand le film est en lecture
function Bobine({ tourne }: { tourne: boolean }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className="size-14 animate-[spin_3s_linear_infinite] text-primary sm:size-20"
      style={{ animationPlayState: tourne ? "running" : "paused" }}
    >
      <circle cx="32" cy="32" r="30" className="fill-card" stroke="currentColor" strokeWidth="3" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          // Arrondi à 2 décimales : le serveur et le navigateur doivent produire exactement le même dessin
          cx={(32 + 17 * Math.cos((angle * Math.PI) / 180)).toFixed(2)}
          cy={(32 + 17 * Math.sin((angle * Math.PI) / 180)).toFixed(2)}
          r="7"
          className="fill-background"
          stroke="currentColor"
          strokeWidth="2"
        />
      ))}
      <circle cx="32" cy="32" r="4" fill="currentColor" />
    </svg>
  );
}

// Rangée d'ampoules de la marquise : elles clignotent une sur deux, en alternance
function Ampoules({ nombre, className, fixe = false }: { nombre: number; className: string; fixe?: boolean }) {
  return (
    <div aria-hidden className={cn("pointer-events-none flex justify-between", className)}>
      {Array.from({ length: nombre }, (_, i) => (
        <span
          key={i}
          className={cn(
            "size-2 rounded-full bg-foreground shadow-[0_0_8px_2px_color-mix(in_srgb,var(--foreground),transparent_35%)] sm:size-2.5",
            !fixe && "animer-ampoule",
            !fixe && i % 2 === 1 && "[animation-delay:-0.5s]"
          )}
        />
      ))}
    </div>
  );
}

// Rideau de scène : plis orange obtenus avec les couleurs du thème (aucune couleur en dur)
const styleRideau = {
  backgroundImage:
    "repeating-linear-gradient(90deg, color-mix(in srgb, var(--primary), var(--background) 45%) 0 6px, var(--primary) 14px, color-mix(in srgb, var(--primary), var(--background) 45%) 22px)",
};

// Perforations de la pellicule (en haut et en bas), qui défilent avec les images
const stylePellicule = {
  backgroundImage:
    "linear-gradient(90deg, var(--background) 0 12px, transparent 12px), linear-gradient(90deg, var(--background) 0 12px, transparent 12px)",
  backgroundSize: "24px 8px, 24px 8px",
  backgroundPosition: "0 8px, 0 calc(100% - 8px)",
  backgroundRepeat: "repeat-x",
  backgroundAttachment: "local",
};

// Page Parcours — « salle de cinéma » (REGLES_DESIGN.md, exception validée pour cette page) :
// marquise lumineuse, écran entre deux rideaux orange, faisceau du projecteur au-dessus des fauteuils,
// projecteur à bobines (avec les commandes), pellicule (une année par cadre) et détail de l'année choisie.
// Une ambiance sonore vintage accompagne la séance ; un bouton permet de la couper à tout moment.
export function SalleCinema({
  chapitres,
  textes,
  lienContact,
  lienAccueil,
}: {
  chapitres: ChapitreCinema[];
  textes: TextesCinema;
  lienContact: string;
  lienAccueil: string;
}) {
  const reduit = usePrefereMoinsDAnimations();
  const sonDisponible = useSonDisponible();
  const total = chapitres.length;
  const [position, setPosition] = useState({ chapitre: 0, image: 0 });
  const [lecture, setLecture] = useState(false);
  const [compte, setCompte] = useState(3); // compte à rebours d'ouverture (3, 2, 1)
  const [son, setSon] = useState(true); // ambiance sonore voulue par le visiteur
  const pellicule = useRef<HTMLOListElement>(null);
  const ambiance = useRef<Ambiance | null>(null);

  const introVisible = compte > 0 && !reduit;
  const fin = position.chapitre >= total;
  const enLecture = lecture && !fin && !introVisible;
  const chapitre = chapitres[position.chapitre];
  const image = chapitre?.images[position.image];

  // Ambiance sonore : démarre dès l'entrée dans la salle si le navigateur l'autorise
  // (c'est le cas quand on arrive en cliquant sur le billet), sinon au premier clic ou à la première touche.
  useEffect(() => {
    const a = creerAmbiance();
    ambiance.current = a;
    if (!a) return;
    const retirer = () => {
      window.removeEventListener("pointerdown", essayer);
      window.removeEventListener("keydown", essayer);
    };
    function essayer() {
      void a?.demarrer().then((ok) => ok && retirer());
    }
    window.addEventListener("pointerdown", essayer);
    window.addEventListener("keydown", essayer);
    essayer();
    return () => {
      retirer();
      a.fermer();
      ambiance.current = null;
    };
  }, []);
  useEffect(() => ambiance.current?.audible(son), [son]);
  useEffect(() => ambiance.current?.projecteur(enLecture), [enLecture]);

  // Compte à rebours, puis le film démarre tout seul
  useEffect(() => {
    if (!introVisible) return;
    const minuteur = setTimeout(() => {
      setCompte((c) => c - 1);
      if (compte === 1) setLecture(true);
    }, 1000);
    return () => clearTimeout(minuteur);
  }, [compte, introVisible]);

  // Image suivante, ou année suivante quand toutes ses images ont été projetées
  const avancer = useCallback(() => {
    setPosition((p) => {
      const actuel = chapitres[p.chapitre];
      if (!actuel) return p;
      if (p.image < actuel.images.length - 1) return { chapitre: p.chapitre, image: p.image + 1 };
      return { chapitre: p.chapitre + 1, image: 0 };
    });
  }, [chapitres]);

  // Lecture automatique
  useEffect(() => {
    if (!enLecture) return;
    const minuteur = setTimeout(avancer, DUREE_IMAGE);
    return () => clearTimeout(minuteur);
  }, [enLecture, position, avancer]);

  // Choisir une année arrête aussi le compte à rebours d'ouverture
  const aller = (index: number) => {
    setCompte(0);
    setPosition({ chapitre: Math.min(Math.max(index, 0), total), image: 0 });
  };
  const basculerLecture = () => {
    if (introVisible) {
      setCompte(0);
      setLecture(true);
    } else if (fin) {
      setPosition({ chapitre: 0, image: 0 });
      setLecture(true);
    } else setLecture((l) => !l);
  };

  // Flèches gauche / droite du clavier : année précédente / suivante
  useEffect(() => {
    const auClavier = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") setCompte(0);
      if (e.key === "ArrowRight") setPosition((p) => ({ chapitre: Math.min(p.chapitre + 1, total), image: 0 }));
      if (e.key === "ArrowLeft") setPosition((p) => ({ chapitre: Math.max(p.chapitre - 1, 0), image: 0 }));
    };
    window.addEventListener("keydown", auClavier);
    return () => window.removeEventListener("keydown", auClavier);
  }, [total]);

  // La pellicule se centre sur l'année projetée
  useEffect(() => {
    const bande = pellicule.current;
    const cadre = bande?.querySelector<HTMLElement>(`[data-index="${position.chapitre}"]`);
    if (!bande || !cadre) return;
    bande.scrollTo({
      left: cadre.offsetLeft - bande.clientWidth / 2 + cadre.clientWidth / 2,
      behavior: reduit ? "auto" : "smooth",
    });
  }, [position.chapitre, reduit]);

  const numero = String(position.chapitre + 1).padStart(2, "0");
  const libelleSon = son ? textes.couperSon : textes.activerSon;

  return (
    // Classe « dark » : la salle est toujours plongée dans le noir, quel que soit le thème choisi
    <section aria-labelledby="titre-parcours" className="dark relative isolate overflow-hidden bg-background py-8 text-foreground lg:py-12">
      {/* Décor : halo orange en haut et deux projecteurs qui balaient le ciel, comme une avant-première */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--primary),transparent_78%),transparent_65%)]" />
        <div className="animer-balayage absolute bottom-0 left-[8%] h-[140%] w-40 origin-bottom bg-linear-to-t from-primary/45 via-primary/10 to-transparent blur-md [clip-path:polygon(46%_100%,54%_100%,100%_0,0_0)]" />
        <div className="animer-balayage absolute right-[8%] bottom-0 h-[140%] w-40 origin-bottom bg-linear-to-t from-primary/45 via-primary/10 to-transparent blur-md [animation-delay:-3.5s] [clip-path:polygon(46%_100%,54%_100%,100%_0,0_0)]" />
      </div>

      <div className="conteneur flex flex-col items-center gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <p className="text-petit font-bold uppercase tracking-[0.3em] text-lien">
            <span aria-hidden>★ </span>
            {textes.presente}
            <span aria-hidden> ★</span>
          </p>
          <h1
            id="titre-parcours"
            className="text-h1 [text-shadow:0_0_32px_color-mix(in_srgb,var(--primary),transparent_35%)]"
          >
            {textes.titrePage}
          </h1>
          <p className="text-muted-foreground">{textes.sousTitrePage}</p>
          {sonDisponible && (
            <button
              type="button"
              onClick={() => setSon((s) => !s)}
              className={cn(
                "mt-2 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-petit transition-colors",
                son ? "border-primary text-lien" : "border-foreground/30 text-muted-foreground"
              )}
            >
              {son ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
              {libelleSon}
            </button>
          )}
        </header>

        {/* --- Marquise lumineuse : l'année « à l'affiche » --- */}
        <div className="relative w-full max-w-3xl rounded-2xl bg-primary px-3 py-6 shadow-[0_0_70px_-12px_var(--primary)] sm:px-4 sm:py-7">
          <Ampoules nombre={14} className="absolute inset-x-5 top-2 sm:top-2.5 sm:inset-x-6" />
          <Ampoules nombre={14} className="absolute inset-x-5 bottom-2 sm:bottom-2.5 sm:inset-x-6" />
          <div className="rounded-lg bg-card px-4 py-4 text-center sm:px-6">
            {fin ? (
              <p className="font-heading text-h2 italic">{textes.fin}</p>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <p className="text-petit font-bold uppercase tracking-[0.15em] text-lien sm:tracking-[0.25em]">
                  {textes.alAffiche} ·{" "}
                  <span className="whitespace-nowrap">
                    {textes.chapitre} {numero}/{String(total).padStart(2, "0")}
                  </span>
                </p>
                <p
                  aria-hidden
                  className="font-heading text-[clamp(2.75rem,9vw,4.5rem)] leading-none font-extrabold text-primary [text-shadow:0_0_24px_color-mix(in_srgb,var(--primary),transparent_45%)]"
                >
                  {chapitre.annee}
                </p>
                <h2 className="text-h3">
                  <span className="sr-only">{chapitre.annee} : </span>
                  {chapitre.titre}
                </h2>
                <p className="text-petit text-muted-foreground">
                  {chapitre.details.length} {textes.etapes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* --- Scène : rideaux + écran --- */}
        <div className="relative w-full max-w-4xl px-6 pt-10 pb-5 sm:px-12 sm:pt-14 lg:px-16">
          {/* Rideaux de velours (côtés) et lambrequin festonné (en haut), devant l'écran */}
          <div
            aria-hidden
            className="absolute inset-y-0 left-0 z-10 w-8 rounded-br-[70%] shadow-[8px_0_24px_-6px_var(--background)] sm:w-14 lg:w-20"
            style={styleRideau}
          />
          <div
            aria-hidden
            className="absolute inset-y-0 right-0 z-10 w-8 rounded-bl-[70%] shadow-[-8px_0_24px_-6px_var(--background)] sm:w-14 lg:w-20"
            style={styleRideau}
          />
          <div aria-hidden className="absolute inset-x-0 top-0 z-20">
            <div className="h-7 sm:h-10" style={styleRideau} />
            <div className="h-3 bg-[radial-gradient(circle_at_50%_0,var(--primary)_65%,transparent_68%)] bg-size-[24px_12px] bg-repeat-x sm:h-4 sm:bg-size-[32px_16px]" />
          </div>
          {/* Rampe de lumières au bord de la scène */}
          <Ampoules nombre={18} fixe className="absolute inset-x-10 bottom-0 z-20 sm:inset-x-20 lg:inset-x-28" />

          <div className="relative aspect-video overflow-hidden rounded-md bg-card ring-4 ring-card shadow-[0_0_110px_-8px_color-mix(in_srgb,var(--foreground),transparent_62%)]">
            {introVisible ? (
              // Amorce de film : compte à rebours 3, 2, 1
              <div className="absolute inset-0 flex items-center justify-center">
                <span aria-hidden className="absolute size-[70%] max-h-[85%] max-w-[50%] rounded-full border-2 border-foreground/40" />
                <span aria-hidden className="absolute size-[55%] max-h-[65%] max-w-[38%] rounded-full border border-foreground/30" />
                <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-foreground/30" />
                <span aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-foreground/30" />
                <span
                  aria-hidden
                  className="absolute aspect-square h-[85%] animate-[spin_1s_linear_infinite] rounded-full bg-[conic-gradient(var(--foreground)_0deg,transparent_100deg)] opacity-20"
                />
                <span
                  key={compte}
                  className="animate-in fade-in zoom-in-50 relative font-heading text-[clamp(4rem,14vw,9rem)] font-extrabold duration-300"
                >
                  {compte}
                </span>
                <button
                  type="button"
                  onClick={basculerLecture}
                  className="absolute right-4 bottom-4 rounded-full border border-foreground/30 px-4 py-2 text-petit text-foreground"
                >
                  {textes.passerIntro}
                </button>
              </div>
            ) : fin ? (
              // Carton de fin
              <div className="animate-in fade-in absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center duration-500 sm:gap-4 sm:p-6">
                <p className="font-heading text-h3 italic sm:text-h2">{textes.fin}</p>
                <p className="text-petit text-muted-foreground sm:text-corps">{textes.finTexte}</p>
                <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
                  <Button asChild size="sm">
                    <a href={lienContact} className="no-underline">
                      {textes.boutonContact}
                    </a>
                  </Button>
                  <Button variant="outline" asChild size="sm">
                    <a href={lienAccueil} className="no-underline">
                      {textes.boutonRetour}
                    </a>
                  </Button>
                </div>
              </div>
            ) : image ? (
              // Image projetée (format d'origine, bandes floues autour) ; la clé relance l'apparition à chaque image
              <div key={image.src} className="animate-in fade-in absolute inset-0 duration-500">
                <Image src={image.src} alt="" aria-hidden fill sizes="10vw" className="scale-110 object-cover opacity-40 blur-2xl" />
                <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-contain" />
              </div>
            ) : (
              // Pas encore de photo pour cette année : carton façon cinéma muet
              <div
                key={position.chapitre}
                className="animate-in fade-in absolute inset-4 flex flex-col items-center justify-start gap-2 rounded-md border-4 border-double border-foreground/40 p-4 text-center duration-500 sm:inset-8 sm:justify-center sm:p-6"
              >
                <p className="font-heading text-[clamp(3rem,10vw,7rem)] leading-none font-extrabold text-primary">{chapitre.annee}</p>
                {/* Sur mobile, le titre est déjà sur le fronton : on le masque pour laisser la place aux sous-titres */}
                <p className="hidden font-heading text-h3 sm:block">{chapitre.titre}</p>
              </div>
            )}

            {/* Vignettage et scintillement de la lumière du projecteur */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,color-mix(in_srgb,var(--background),transparent_25%))]"
            />
            {enLecture && <div aria-hidden className="animer-scintillement pointer-events-none absolute inset-0 bg-foreground/[0.04]" />}

            {/* Sous-titres : le récit de l'année (sur l'écran à partir des tablettes, sous l'écran sur mobile) */}
            {!introVisible && !fin && (
              <div className="absolute inset-x-0 bottom-0 hidden bg-linear-to-t from-background/90 to-transparent px-8 pt-12 pb-6 sm:block">
                <p className="mx-auto max-w-2xl text-center text-petit italic sm:text-corps">« {chapitre.recit} »</p>
              </div>
            )}

            {/* Repères quand l'année a plusieurs images */}
            {!introVisible && !fin && chapitre.images.length > 1 && (
              <div aria-hidden className="absolute top-4 right-4 flex gap-1.5">
                {chapitre.images.map((img, i) => (
                  <span key={img.src} className={cn("size-2 rounded-full", i === position.image ? "bg-primary" : "bg-foreground/40")} />
                ))}
              </div>
            )}
          </div>
        </div>

        {!introVisible && !fin && (
          <p className="-mt-2 max-w-md text-center text-petit italic sm:hidden">« {chapitre.recit} »</p>
        )}

        {/* --- La salle : faisceau lumineux au-dessus des rangées de fauteuils, disposées en arc --- */}
        <div aria-hidden className="relative -my-6 h-28 w-full max-w-4xl sm:h-36">
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 overflow-hidden pb-1">
            {[13, 15, 17].map((nombre, rang) => (
              <div key={rang} className="flex gap-1 sm:gap-1.5">
                {Array.from({ length: nombre }, (_, i) => {
                  const ecart = i - (nombre - 1) / 2;
                  return (
                    <span
                      key={i}
                      className="h-6 w-6 rounded-t-[45%] border-t-2 border-primary/50 bg-card sm:h-8 sm:w-9"
                      style={{ transform: `translateY(${-(ecart * ecart) * 0.25}px)` }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div
            className={cn(
              "absolute inset-0 bg-linear-to-t from-foreground/40 to-foreground/5 mix-blend-screen [clip-path:polygon(0_0,100%_0,52%_100%,48%_100%)]",
              enLecture && "animer-scintillement"
            )}
          />
        </div>

        {/* --- Le projecteur : bobines, objectif et commandes --- */}
        <div className="flex flex-col items-center">
          <div className="flex items-end gap-2">
            <Bobine tourne={enLecture} />
            <span
              aria-hidden
              className="mb-2 size-5 rounded-full bg-foreground shadow-[0_0_24px_10px_color-mix(in_srgb,var(--foreground),transparent_55%)]"
            />
            <Bobine tourne={enLecture} />
          </div>
          <div className="-mt-2 flex items-center gap-2 rounded-2xl border-2 border-primary bg-card p-2">
            <Button variant="ghost" size="icon-sm" onClick={() => aller(position.chapitre - 1)} disabled={position.chapitre === 0} aria-label={textes.precedent}>
              <SkipBack aria-hidden />
            </Button>
            <Button size="icon" onClick={basculerLecture} aria-label={enLecture ? textes.pause : textes.lecture}>
              {enLecture ? <Pause aria-hidden /> : <Play aria-hidden />}
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => aller(position.chapitre + 1)} disabled={fin} aria-label={textes.suivant}>
              <SkipForward aria-hidden />
            </Button>
            {sonDisponible && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSon((s) => !s)}
                aria-label={libelleSon}
                className={cn("ml-1", son && "text-lien")}
              >
                {son ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
              </Button>
            )}
          </div>
        </div>

        {/* --- La pellicule : un cadre par année --- */}
        <div className="w-full">
          <p id="titre-pellicule" className="sr-only">
            {textes.pellicule}
          </p>
          <ol
            ref={pellicule}
            aria-labelledby="titre-pellicule"
            className="relative flex snap-x gap-3 overflow-x-auto bg-card [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-[calc(50%-4.5rem)] py-6"
            style={stylePellicule}
          >
            {[...chapitres, null].map((c, i) => {
              const actif = i === position.chapitre;
              const vignette = c?.images[0];
              return (
                <li key={i} className="shrink-0 snap-center">
                  <button
                    type="button"
                    data-index={i}
                    onClick={() => aller(i)}
                    aria-current={actif ? "step" : undefined}
                    aria-label={c ? `${textes.chapitre} ${i + 1} : ${c.annee}, ${c.titre}` : textes.fin}
                    className={cn(
                      "relative block h-20 w-28 overflow-hidden rounded-md border-2 transition-[opacity,transform] duration-300 sm:h-24 sm:w-36",
                      actif ? "scale-105 border-primary opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    {vignette ? (
                      <Image src={vignette.src} alt="" fill sizes="144px" className="object-cover object-top" />
                    ) : (
                      <span
                        className={cn(
                          "flex h-full items-center justify-center bg-background px-2 text-center font-heading font-extrabold",
                          c ? "text-h3" : "text-petit italic"
                        )}
                      >
                        {c ? c.annee : textes.fin}
                      </span>
                    )}
                    {c && vignette && (
                      <span className="absolute bottom-1 left-1 rounded bg-background/85 px-1.5 text-petit font-extrabold">{c.annee}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* --- Le détail de l'année choisie : tout ce qui s'est passé cette année-là --- */}
        {!fin && (
          <section key={chapitre.annee} aria-labelledby="titre-details" className="animate-in fade-in w-full max-w-3xl duration-500">
            <h2 id="titre-details" className="text-center text-h3">
              {textes.detailsAnnee} <span className="text-lien">{chapitre.annee}</span>
            </h2>
            <ol className={cn("mt-6 grid gap-4", chapitre.details.length > 1 && "sm:grid-cols-2")}>
              {chapitre.details.map((d) => (
                <li key={`${d.intitule}-${d.organisation}`} className="flex flex-col gap-2 rounded-xl border border-border border-l-4 border-l-primary bg-card p-5">
                  <p className="flex flex-wrap items-center gap-2 text-petit font-bold uppercase tracking-wider text-lien">
                    {d.periode}
                    {d.enCours && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-[0.75rem] tracking-wider text-primary-foreground">
                        {textes.enCours}
                      </span>
                    )}
                  </p>
                  <h3 className="font-heading text-corps leading-snug font-extrabold">{d.intitule}</h3>
                  <p className="text-petit text-muted-foreground">
                    {d.organisation} · {d.lieu}
                  </p>
                  {d.description && <p className="text-petit text-foreground">{d.description}</p>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Annonce pour les lecteurs d'écran à chaque changement d'année */}
        <p className="sr-only" aria-live="polite">
          {fin ? `${textes.fin} ${textes.finTexte}` : `${textes.chapitre} ${position.chapitre + 1} / ${total} : ${chapitre.annee}, ${chapitre.titre}. ${chapitre.recit}`}
        </p>
      </div>
    </section>
  );
}
