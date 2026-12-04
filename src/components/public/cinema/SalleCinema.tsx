"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ChapitreCinema = {
  annee: string;
  periode: string;
  intitule: string;
  organisation: string;
  lieu: string;
  recit: string;
  enCours: boolean;
  images: { src: string; alt: string }[];
};

export type TextesCinema = {
  presente: string;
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
  voixOff: string;
  activerVoix: string;
  couperVoix: string;
};

// Durée de projection de chaque image (ou de chaque carton sans image)
const DUREE_IMAGE = 4500;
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

// La synthèse vocale du navigateur (voix off) est-elle disponible ? (faux côté serveur)
const sansAbonnement = () => () => {};
function useVoixDisponible() {
  return useSyncExternalStore(sansAbonnement, () => "speechSynthesis" in window, () => false);
}

// Lit une phrase avec la meilleure voix disponible dans la langue de la page
function creerLecture(texte: string, langue: "fr" | "en") {
  const lecture = new SpeechSynthesisUtterance(texte);
  lecture.lang = langue === "fr" ? "fr-FR" : "en-GB";
  const voix = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(langue));
  lecture.voice = voix.find((v) => /natural|google|online/i.test(v.name)) ?? voix[0] ?? null;
  lecture.rate = 0.95;
  return lecture;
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
// projecteur à bobines (avec les commandes) et pellicule pour choisir un chapitre.
export function SalleCinema({
  chapitres,
  textes,
  langue,
  lienContact,
  lienAccueil,
}: {
  chapitres: ChapitreCinema[];
  textes: TextesCinema;
  langue: "fr" | "en";
  lienContact: string;
  lienAccueil: string;
}) {
  const reduit = usePrefereMoinsDAnimations();
  const voixDisponible = useVoixDisponible();
  const total = chapitres.length;
  const [position, setPosition] = useState({ chapitre: 0, image: 0 });
  const [lecture, setLecture] = useState(false);
  const [compte, setCompte] = useState(3); // compte à rebours d'ouverture (3, 2, 1)
  const [voix, setVoix] = useState(false); // voix off activée par le visiteur (jamais automatique)
  const [chapitreLu, setChapitreLu] = useState(-1); // dernier chapitre dont la voix off a fini de lire
  const pellicule = useRef<HTMLOListElement>(null);
  const debutImage = useRef(0);

  const introVisible = compte > 0 && !reduit;
  const fin = position.chapitre >= total;
  const enLecture = lecture && !fin && !introVisible;
  const chapitre = chapitres[position.chapitre];
  const image = chapitre?.images[position.image];

  // Compte à rebours, puis le film démarre tout seul
  useEffect(() => {
    if (!introVisible) return;
    const minuteur = setTimeout(() => {
      setCompte((c) => c - 1);
      if (compte === 1) setLecture(true);
    }, 1000);
    return () => clearTimeout(minuteur);
  }, [compte, introVisible]);

  // Image suivante, ou chapitre suivant quand toutes ses images ont été projetées
  const avancer = useCallback(() => {
    setPosition((p) => {
      const actuel = chapitres[p.chapitre];
      if (!actuel) return p;
      if (p.image < actuel.images.length - 1) return { chapitre: p.chapitre, image: p.image + 1 };
      return { chapitre: p.chapitre + 1, image: 0 };
    });
  }, [chapitres]);

  // Heure d'apparition de l'image projetée (pour savoir combien de temps elle est déjà restée)
  useEffect(() => {
    debutImage.current = performance.now();
  }, [position]);

  // Voix off : lit le récit du chapitre ; se coupe en pause, à la fin ou si on la désactive
  const voixActive = voix && voixDisponible;
  useEffect(() => {
    if (!voixDisponible) return;
    const synthese = window.speechSynthesis;
    if (!voixActive || !enLecture || !chapitre) {
      synthese.cancel();
      return;
    }
    synthese.cancel();
    const phrase = creerLecture(chapitre.recit, langue);
    const index = position.chapitre;
    phrase.onend = () => setChapitreLu(index);
    phrase.onerror = () => setChapitreLu(index); // en cas de souci, le film continue quand même
    synthese.speak(phrase);
    return () => {
      phrase.onend = null;
      phrase.onerror = null;
      synthese.cancel();
    };
  }, [voixActive, voixDisponible, enLecture, chapitre, position.chapitre, langue]);

  // Lecture automatique : image suivante après DUREE_IMAGE ; avec la voix off, on attend
  // qu'elle ait fini de lire avant de quitter la dernière image du chapitre.
  useEffect(() => {
    if (!enLecture) return;
    const derniereImage = !chapitre || position.image >= chapitre.images.length - 1;
    if (voixActive && derniereImage && chapitreLu !== position.chapitre) return;
    const dejaEcoule = performance.now() - debutImage.current;
    const minuteur = setTimeout(avancer, Math.max(1200, DUREE_IMAGE - dejaEcoule));
    return () => clearTimeout(minuteur);
  }, [enLecture, position, avancer, voixActive, chapitreLu, chapitre]);

  // Choisir un chapitre arrête aussi le compte à rebours d'ouverture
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

  // Flèches gauche / droite du clavier : chapitre précédent / suivant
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

  // La pellicule se centre sur le chapitre projeté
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

  return (
    // Classe « dark » : la salle est toujours plongée dans le noir, quel que soit le thème choisi
    <section aria-labelledby="titre-parcours" className="dark overflow-hidden bg-background py-8 text-foreground lg:py-12">
      <div className="conteneur flex flex-col items-center gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <p className="text-petit font-bold uppercase tracking-[0.3em] text-lien">{textes.presente}</p>
          <h1 id="titre-parcours" className="text-h2">{textes.titrePage}</h1>
          <p className="text-muted-foreground">{textes.sousTitrePage}</p>
        </header>

        {/* --- Marquise lumineuse : le titre du chapitre « à l'affiche » --- */}
        <div className="relative w-full max-w-3xl rounded-2xl border-2 border-primary bg-card px-6 py-4 text-center">
          <span aria-hidden className="pointer-events-none absolute inset-1.5 rounded-xl border-2 border-dotted border-primary/70" />
          {fin ? (
            <p className="font-heading text-h3">{textes.fin}</p>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <p className="flex flex-wrap items-center justify-center gap-2 text-petit font-bold uppercase tracking-widest text-lien">
                {textes.chapitre} {numero}/{total} · {chapitre.periode}
                {chapitre.enCours && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-[0.75rem] tracking-wider text-primary-foreground">
                    {textes.enCours}
                  </span>
                )}
              </p>
              <h2 className="text-h3">{chapitre.intitule}</h2>
              <p className="text-petit text-muted-foreground">
                {chapitre.organisation} · {chapitre.lieu}
              </p>
            </div>
          )}
        </div>

        {/* --- Scène : rideaux + écran --- */}
        <div className="relative w-full max-w-3xl">
          <div aria-hidden className="absolute -inset-y-4 -left-20 hidden w-16 rounded-r-3xl lg:block" style={styleRideau} />
          <div aria-hidden className="absolute -inset-y-4 -right-20 hidden w-16 rounded-l-3xl lg:block" style={styleRideau} />

          <div className="relative aspect-video overflow-hidden rounded-lg bg-card shadow-[0_0_80px_-12px_color-mix(in_srgb,var(--foreground),transparent_70%)]">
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
                <div className="absolute inset-x-4 bottom-4 flex flex-wrap justify-end gap-2">
                  {voixDisponible && (
                    <button
                      type="button"
                      onClick={() => setVoix((v) => !v)}
                      className={cn(
                        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-petit",
                        voix ? "border-primary bg-primary text-primary-foreground" : "border-foreground/30 text-foreground"
                      )}
                    >
                      {voix ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
                      {voix ? textes.couperVoix : textes.activerVoix}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={basculerLecture}
                    className="rounded-full border border-foreground/30 px-4 py-2 text-petit text-foreground"
                  >
                    {textes.passerIntro}
                  </button>
                </div>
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
              // Pas encore d'image : carton façon cinéma muet
              <div
                key={position.chapitre}
                className="animate-in fade-in absolute inset-4 flex flex-col items-center justify-start gap-2 rounded-md border-4 border-double border-foreground/40 p-4 text-center duration-500 sm:inset-8 sm:justify-center sm:p-6"
              >
                <p className="font-heading text-[clamp(3rem,10vw,7rem)] leading-none font-extrabold text-primary">{chapitre.annee}</p>
                {/* Sur mobile, l'intitulé est déjà sur le fronton : on le masque pour laisser la place aux sous-titres */}
                <p className="hidden font-heading text-h3 sm:block">{chapitre.intitule}</p>
              </div>
            )}

            {/* Vignettage et scintillement de la lumière du projecteur */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,color-mix(in_srgb,var(--background),transparent_25%))]"
            />
            {enLecture && <div aria-hidden className="animer-scintillement pointer-events-none absolute inset-0 bg-foreground/[0.04]" />}

            {/* Sous-titres : le récit du chapitre */}
            {!introVisible && !fin && (
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/90 to-transparent px-4 pt-12 pb-4 sm:px-8 sm:pb-6">
                <p className="mx-auto max-w-2xl text-center text-petit italic sm:text-corps">« {chapitre.recit} »</p>
              </div>
            )}

            {/* Repères quand le chapitre a plusieurs images */}
            {!introVisible && !fin && chapitre.images.length > 1 && (
              <div aria-hidden className="absolute top-4 right-4 flex gap-1.5">
                {chapitre.images.map((img, i) => (
                  <span key={img.src} className={cn("size-2 rounded-full", i === position.image ? "bg-primary" : "bg-foreground/40")} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* --- La salle : faisceau lumineux au-dessus des fauteuils --- */}
        <div aria-hidden className="relative -my-8 h-24 w-full max-w-3xl sm:h-32">
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1.5 overflow-hidden">
            {[14, 12].map((nombre, rang) => (
              <div key={rang} className={cn("flex gap-1.5", rang === 1 && "translate-x-4")}>
                {Array.from({ length: nombre }, (_, i) => (
                  <span key={i} className="h-6 w-7 rounded-t-xl border border-border bg-card sm:h-8 sm:w-10" />
                ))}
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
            {voixDisponible && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setVoix((v) => !v)}
                aria-label={voix ? textes.couperVoix : textes.activerVoix}
                className={cn("ml-1 border-l pl-3", voix && "text-lien")}
              >
                {voix ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
                <span className="hidden sm:inline">{textes.voixOff}</span>
              </Button>
            )}
          </div>
        </div>

        {/* --- La pellicule : un cadre par chapitre --- */}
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
                    aria-label={c ? `${textes.chapitre} ${i + 1} : ${c.intitule} (${c.periode})` : textes.fin}
                    className={cn(
                      "relative block h-20 w-28 overflow-hidden rounded-md border-2 transition-[opacity,transform] duration-300 sm:h-24 sm:w-36",
                      actif ? "scale-105 border-primary opacity-100" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    {vignette ? (
                      <Image src={vignette.src} alt="" fill sizes="144px" className="object-cover" />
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
                      <span className="absolute bottom-1 left-1 rounded bg-background/85 px-1.5 text-[0.75rem] font-bold">{c.annee}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Annonce pour les lecteurs d'écran à chaque changement de chapitre */}
        <p className="sr-only" aria-live="polite">
          {fin ? `${textes.fin} ${textes.finTexte}` : `${textes.chapitre} ${position.chapitre + 1} / ${total} : ${chapitre.intitule}, ${chapitre.periode}. ${chapitre.recit}`}
        </p>
      </div>
    </section>
  );
}
