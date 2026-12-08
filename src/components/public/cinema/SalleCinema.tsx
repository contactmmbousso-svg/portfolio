"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Ambiance } from "./ambiance";
import { EntreeCinema } from "./EntreeCinema";

// Une étape (formation, expérience, événement) racontée dans le détail d'une année
export type DetailCinema = {
  intitule: string;
  organisation: string;
  lieu: string;
  periode: string;
  description: string;
  enCours: boolean;
};

// Une scène = un moment de l'année (avec son mois quand il est connu), avec ou sans photo
export type SceneCinema = {
  titre: string;
  recit: string;
  periode: string | null;
  mois: { premier: number; dernier: number } | null;
  images: { src: string; alt: string }[];
};

// Un chapitre du film = une année
export type ChapitreCinema = {
  annee: string;
  titre: string;
  scenes: SceneCinema[];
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
  moments: string;
  boutonEntrer: string;
  billetSeance: string;
  billetDebut: string;
  billetChapitres: string;
  billetFin: string;
};

// Grains de poussière dans le faisceau du projecteur : positions fixes (identiques côté serveur et navigateur)
const POUSSIERES = Array.from({ length: 26 }, (_, i) => ({
  gauche: 50 + Math.sin(i * 12.9898) * 26 * ((i % 7) / 7 + 0.2),
  bas: 8 + ((i * 37) % 84),
  duree: 4 + ((i * 13) % 5),
  delai: -((i * 7) % 9),
  taille: i % 3 === 0 ? 3 : 2,
}));

// Rangées de fauteuils, du fond de la salle (petites, près de l'écran) au premier rang (grandes, au premier plan)
const RANGEES = [
  { nombre: 17, classe: "h-4 w-5 sm:h-5 sm:w-7", ecart: "gap-1", lumiere: "border-foreground/25" },
  { nombre: 15, classe: "h-5 w-7 sm:h-7 sm:w-10", ecart: "gap-1 sm:gap-1.5", lumiere: "border-foreground/20" },
  { nombre: 11, classe: "h-8 w-10 sm:h-11 sm:w-16", ecart: "gap-1.5 sm:gap-2", lumiere: "border-foreground/15" },
  { nombre: 9, classe: "h-12 w-14 sm:h-16 sm:w-24", ecart: "gap-2 sm:gap-3", lumiere: "border-foreground/10" },
];

// Durée de projection de chaque image (ou du carton d'une scène sans photo)
const DUREE_IMAGE = 5500;
const REQUETE_MOUVEMENT = "(prefers-reduced-motion: reduce)";
const DEPART = { chapitre: 0, scene: 0, image: 0 };

// Lit la préférence « réduire les animations » du visiteur, et suit ses changements
function abonner(rappel: () => void) {
  const requete = window.matchMedia(REQUETE_MOUVEMENT);
  requete.addEventListener("change", rappel);
  return () => requete.removeEventListener("change", rappel);
}
function usePrefereMoinsDAnimations() {
  return useSyncExternalStore(
    abonner,
    () => window.matchMedia(REQUETE_MOUVEMENT).matches,
    () => false,
  );
}

// Le navigateur sait-il produire du son (Web Audio) ? (faux côté serveur)
const sansAbonnement = () => () => {};
function useSonDisponible() {
  return useSyncExternalStore(
    sansAbonnement,
    () => "AudioContext" in window || "webkitAudioContext" in window,
    () => false,
  );
}

// Bobine de film (dessin) : tourne quand le film est en lecture
function Bobine({ tourne }: { tourne: boolean }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className="size-12 animate-[spin_3s_linear_infinite] text-primary sm:size-16"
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

// Rideau de velours : plis orange profonds, assombris vers le bas (couleurs du thème uniquement)
const styleVelours = {
  backgroundImage: [
    "linear-gradient(to bottom, transparent 55%, color-mix(in srgb, var(--background), transparent 15%))",
    "repeating-linear-gradient(90deg, color-mix(in srgb, var(--primary), var(--background) 72%) 0, color-mix(in srgb, var(--primary), var(--background) 38%) 9px, color-mix(in srgb, var(--primary), var(--background) 72%) 18px)",
  ].join(", "),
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
// affiche lumineuse, écran entre deux rideaux de velours, faisceau au-dessus des fauteuils, projecteur à bobines,
// moments de l'année (avec leurs mois), pellicule (une année par cadre) et détail de l'année choisie.
// Une ambiance sonore accompagne la séance ; un bouton permet de la couper à tout moment.
export function SalleCinema({
  chapitres,
  textes,
  initialesMois,
  lienContact,
  lienAccueil,
}: {
  chapitres: ChapitreCinema[];
  textes: TextesCinema;
  initialesMois: string[];
  lienContact: string;
  lienAccueil: string;
}) {
  const reduit = usePrefereMoinsDAnimations();
  const sonDisponible = useSonDisponible();
  const total = chapitres.length;
  const [position, setPosition] = useState(DEPART);
  const [lecture, setLecture] = useState(false);
  const [compte, setCompte] = useState(3); // compte à rebours d'ouverture (3, 2, 1)
  const [son, setSon] = useState(true); // ambiance sonore voulue par le visiteur
  const [entree, setEntree] = useState<"billet" | "ouverture" | "fini">("billet"); // billet et portes d'entrée
  const pellicule = useRef<HTMLOListElement>(null);
  const listeScenes = useRef<HTMLOListElement>(null);
  const ambiance = useRef<Ambiance | null>(null);

  // Avec « réduire les animations », pas d'entrée animée : on arrive directement dans la salle
  const entreeVisible = entree !== "fini" && !reduit;
  const introVisible = compte > 0 && !reduit;
  const fin = position.chapitre >= total;
  const enLecture = lecture && !fin && !introVisible;
  const chapitre = chapitres[position.chapitre];
  const scene = chapitre?.scenes[position.scene];
  const image = scene?.images[position.image];
  const anneeAvecMois = chapitre?.scenes.some((s) => s.mois) ?? false;

  // Ambiance sonore : démarre dès l'entrée dans la salle si le navigateur l'autorise
  // (c'est le cas quand on arrive en cliquant sur le billet), sinon au premier clic ou à la première touche.
  // Performance : le code du son est téléchargé à part (import dynamique) et la « table de mixage » du navigateur
  // n'est créée que lorsqu'il a le droit de jouer du son (le visiteur a déjà cliqué ou tapé une touche).
  // Avant, elle était créée dès l'arrivée et bloquait le téléphone pour rien.
  const sonVoulu = useRef(son);
  const projecteurAllume = useRef(enLecture);
  useEffect(() => {
    let a: Ambiance | null = null;
    let quitte = false;
    let preparation: Promise<void> | null = null;
    const retirer = () => {
      window.removeEventListener("pointerdown", essayer);
      window.removeEventListener("keydown", essayer);
    };
    // Charge le module du son et crée l'ambiance une seule fois
    const preparer = () =>
      (preparation ??= import("./ambiance").then(({ creerAmbiance }) => {
        if (quitte) return;
        a = creerAmbiance();
        ambiance.current = a;
        a?.audible(sonVoulu.current);
        a?.projecteur(projecteurAllume.current);
      }));
    function essayer() {
      void preparer().then(() => a?.demarrer().then((ok) => ok && retirer()));
    }
    window.addEventListener("pointerdown", essayer);
    window.addEventListener("keydown", essayer);
    // Le navigateur garde en mémoire un clic récent (sur le billet, par exemple) : le son peut alors partir tout de suite
    if (navigator.userActivation?.hasBeenActive ?? true) essayer();
    return () => {
      quitte = true;
      retirer();
      a?.fermer();
      ambiance.current = null;
    };
  }, []);
  useEffect(() => {
    sonVoulu.current = son;
    ambiance.current?.audible(son);
  }, [son]);
  useEffect(() => {
    projecteurAllume.current = enLecture;
    ambiance.current?.projecteur(enLecture);
  }, [enLecture]);

  // Entrée : le talon se déchire, les portes s'ouvrent (1,4 s), puis la salle apparaît
  const entrer = useCallback(() => setEntree("ouverture"), []);
  const passerEntree = useCallback(() => setEntree("fini"), []);
  useEffect(() => {
    if (entree !== "ouverture") return;
    const minuteur = setTimeout(() => setEntree("fini"), 1500);
    return () => clearTimeout(minuteur);
  }, [entree]);

  // Compte à rebours (une fois les portes ouvertes), puis le film démarre tout seul
  useEffect(() => {
    if (!introVisible || entreeVisible) return;
    const minuteur = setTimeout(() => {
      setCompte((c) => c - 1);
      if (compte === 1) setLecture(true);
    }, 1000);
    return () => clearTimeout(minuteur);
  }, [compte, introVisible, entreeVisible]);

  // Image suivante, sinon scène suivante, sinon année suivante
  const avancer = useCallback(() => {
    setPosition((p) => {
      const c = chapitres[p.chapitre];
      if (!c) return p;
      const s = c.scenes[p.scene];
      if (s && p.image < s.images.length - 1) return { ...p, image: p.image + 1 };
      if (p.scene < c.scenes.length - 1) return { chapitre: p.chapitre, scene: p.scene + 1, image: 0 };
      return { chapitre: p.chapitre + 1, scene: 0, image: 0 };
    });
  }, [chapitres]);

  // Lecture automatique
  useEffect(() => {
    if (!enLecture) return;
    const minuteur = setTimeout(avancer, DUREE_IMAGE);
    return () => clearTimeout(minuteur);
  }, [enLecture, position, avancer]);

  // Choisir une année ou une scène arrête aussi le compte à rebours d'ouverture
  const aller = (index: number) => {
    setCompte(0);
    setPosition({ chapitre: Math.min(Math.max(index, 0), total), scene: 0, image: 0 });
  };
  const allerScene = (index: number) => {
    setCompte(0);
    setPosition((p) => ({ chapitre: p.chapitre, scene: index, image: 0 }));
  };
  const basculerLecture = () => {
    if (introVisible) {
      setCompte(0);
      setLecture(true);
    } else if (fin) {
      setPosition(DEPART);
      setLecture(true);
    } else setLecture((l) => !l);
  };

  // Flèches gauche / droite du clavier : année précédente / suivante
  useEffect(() => {
    const auClavier = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") setCompte(0);
      if (e.key === "ArrowRight") setPosition((p) => ({ chapitre: Math.min(p.chapitre + 1, total), scene: 0, image: 0 }));
      if (e.key === "ArrowLeft") setPosition((p) => ({ chapitre: Math.max(p.chapitre - 1, 0), scene: 0, image: 0 }));
    };
    window.addEventListener("keydown", auClavier);
    return () => window.removeEventListener("keydown", auClavier);
  }, [total]);

  // La pellicule se centre sur l'année projetée, et la liste des moments sur la scène projetée
  useEffect(() => {
    const centrer = (bande: HTMLElement | null, index: number) => {
      const cadre = bande?.querySelector<HTMLElement>(`[data-index="${index}"]`);
      if (!bande || !cadre) return;
      bande.scrollTo({
        left: cadre.offsetLeft - bande.clientWidth / 2 + cadre.clientWidth / 2,
        behavior: reduit ? "auto" : "smooth",
      });
    };
    centrer(pellicule.current, position.chapitre);
    centrer(listeScenes.current, position.scene);
  }, [position.chapitre, position.scene, reduit]);

  const numero = String(position.chapitre + 1).padStart(2, "0");
  const libelleSon = son ? textes.couperSon : textes.activerSon;
  const surEcran = !introVisible && !fin && scene;

  return (
    // Classe « dark » : la salle est toujours plongée dans le noir, quel que soit le thème choisi
    <section aria-labelledby="titre-parcours" className="dark relative isolate overflow-hidden bg-background py-8 text-foreground lg:py-12">
      {entreeVisible && (
        <EntreeCinema
          textes={textes}
          premiereAnnee={chapitres[0]?.annee ?? ""}
          nombreChapitres={total}
          ouverture={entree === "ouverture"}
          onEntrer={entrer}
          onPasser={passerEntree}
        />
      )}
      {/* Décor : halo orange en haut et deux projecteurs qui balaient le ciel, comme une avant-première */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--primary),transparent_80%),transparent_65%)]" />
        <div className="animer-balayage absolute bottom-0 left-[8%] h-[140%] w-40 origin-bottom bg-linear-to-t from-primary/30 via-primary/5 to-transparent blur-lg [clip-path:polygon(46%_100%,54%_100%,100%_0,0_0)]" />
        <div className="animer-balayage absolute right-[8%] bottom-0 h-[140%] w-40 origin-bottom bg-linear-to-t from-primary/30 via-primary/5 to-transparent blur-lg [animation-delay:-3.5s] [clip-path:polygon(46%_100%,54%_100%,100%_0,0_0)]" />
      </div>

      <div className="conteneur flex flex-col items-center gap-6">
        <header className="flex flex-col items-center gap-2 text-center">
          <p className="text-petit font-bold uppercase tracking-[0.3em] text-lien">{textes.presente}</p>
          <h1 id="titre-parcours" className="text-h1 [text-shadow:0_0_40px_color-mix(in_srgb,var(--primary),transparent_45%)]">
            {textes.titrePage}
          </h1>
          <p className="text-muted-foreground">{textes.sousTitrePage}</p>
          {sonDisponible && (
            <button
              type="button"
              onClick={() => setSon((s) => !s)}
              className={cn(
                "mt-2 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-petit backdrop-blur transition-colors",
                son ? "border-primary/60 bg-primary/10 text-lien" : "border-foreground/20 text-muted-foreground",
              )}
            >
              {son ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
              {libelleSon}
            </button>
          )}
        </header>

        {/* --- L'affiche : l'année projetée, et ses mois quand ils sont connus --- */}
        <div className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-primary/30 bg-card/80 px-5 py-6 text-center shadow-[0_0_80px_-28px_var(--primary)] backdrop-blur sm:px-8">
          <span aria-hidden className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary to-transparent" />
          {fin ? (
            <p className="font-heading text-h2 italic">{textes.fin}</p>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <p className="text-petit font-bold uppercase tracking-[0.15em] text-lien sm:tracking-[0.25em]">
                {textes.alAffiche} ·{" "}
                <span className="whitespace-nowrap">
                  {textes.chapitre} {numero}/{String(total).padStart(2, "0")}
                </span>
              </p>
              <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1">
                <p aria-hidden className="font-heading text-[clamp(2.5rem,8vw,4rem)] leading-none font-extrabold text-primary">
                  {chapitre.annee}
                </p>
                <h2 className="text-h3">
                  <span className="sr-only">{chapitre.annee} : </span>
                  {chapitre.titre}
                </h2>
              </div>
              {anneeAvecMois && (
                // Frise des 12 mois : les mois de la scène projetée s'allument
                <ol aria-hidden className="mt-3 grid w-full max-w-xl grid-cols-12 gap-1">
                  {initialesMois.map((initiale, i) => {
                    const m = i + 1;
                    const allume = scene?.mois && m >= scene.mois.premier && m <= scene.mois.dernier;
                    const vecu = chapitre.scenes.some((s) => s.mois && m >= s.mois.premier && m <= s.mois.dernier);
                    return (
                      <li key={i} className="flex flex-col items-center gap-1">
                        <span
                          className={cn(
                            "h-1.5 w-full rounded-full transition-colors duration-500",
                            allume ? "bg-primary shadow-[0_0_10px_var(--primary)]" : vecu ? "bg-primary/30" : "bg-foreground/10",
                          )}
                        />
                        <span className={cn("text-etiquette font-bold", allume ? "text-lien" : "text-muted-foreground")}>{initiale}</span>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </div>

        {/* --- Scène : rideaux de velours + écran, vu depuis les fauteuils (légère perspective) --- */}
        <div className="relative w-full max-w-4xl px-5 pt-8 pb-6 [perspective:1600px] sm:px-12 sm:pt-11 lg:px-16">
          {/* Lumière de l'écran qui se reflète dans la salle : la photo projetée, très floue, déborde autour */}
          {image && !introVisible && (
            <div
              key={`lumiere-${image.src}`}
              aria-hidden
              className="animate-in fade-in pointer-events-none absolute -inset-x-[15%] -top-[10%] -bottom-[30%] -z-10 duration-1000"
            >
              <Image src={image.src} alt="" fill sizes="10vw" className="object-cover opacity-25 blur-[90px] saturate-150" />
            </div>
          )}
          <div aria-hidden className="absolute inset-y-0 left-0 z-10 w-6 rounded-br-3xl sm:w-12 lg:w-16" style={styleVelours} />
          <div aria-hidden className="absolute inset-y-0 right-0 z-10 w-6 rounded-bl-3xl sm:w-12 lg:w-16" style={styleVelours} />
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 z-20 h-6 shadow-[0_10px_24px_-8px_var(--background)] sm:h-8"
            style={styleVelours}
          />
          {/* Lumière douce au bord de la scène */}
          <span
            aria-hidden
            className="absolute inset-x-[15%] bottom-1 z-20 h-px bg-linear-to-r from-transparent via-primary to-transparent shadow-[0_0_18px_3px_var(--primary)]"
          />

          <div className="relative aspect-video origin-bottom overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10 shadow-[0_0_140px_-10px_color-mix(in_srgb,var(--foreground),transparent_55%)] [transform:rotateX(4deg)]">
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
              <div key={image.src} className="animate-in fade-in absolute inset-0 duration-700">
                <Image src={image.src} alt="" aria-hidden fill sizes="10vw" className="scale-110 object-cover opacity-40 blur-2xl" />
                <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 900px, 100vw" className="object-contain" />
              </div>
            ) : (
              // Scène sans photo : carton avec le mois et le titre
              <div
                key={`${position.chapitre}-${position.scene}`}
                className="animate-in fade-in absolute inset-0 flex flex-col items-center justify-start gap-2 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--primary),transparent_85%),transparent_70%)] p-6 pt-8 text-center duration-700 sm:justify-center sm:gap-3 sm:p-10"
              >
                <span aria-hidden className="h-px w-16 bg-primary" />
                <p className="text-petit font-bold uppercase tracking-[0.25em] text-lien">{scene?.periode ?? chapitre.annee}</p>
                <p className="max-w-xl font-heading text-h3 leading-tight sm:text-h2">{scene?.titre}</p>
                <span aria-hidden className="h-px w-16 bg-primary" />
              </div>
            )}

            {/* Vignettage et scintillement de la lumière du projecteur */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,color-mix(in_srgb,var(--background),transparent_25%))]"
            />
            {enLecture && <div aria-hidden className="animer-scintillement pointer-events-none absolute inset-0 bg-foreground/[0.03]" />}

            {/* Étiquette du mois, en haut à gauche, quand une photo est projetée */}
            {surEcran && image && scene.periode && (
              <span className="absolute top-3 left-3 rounded-full bg-background/80 px-3 py-1 text-etiquette font-bold uppercase tracking-wider text-lien backdrop-blur sm:top-4 sm:left-4">
                {scene.periode}
              </span>
            )}

            {/* Sous-titres : titre et récit de la scène (sur l'écran à partir des tablettes, sous l'écran sur mobile) */}
            {surEcran && (
              <div className="absolute inset-x-0 bottom-0 hidden bg-linear-to-t from-background/95 via-background/70 to-transparent px-8 pt-16 pb-6 sm:block">
                {image && <p className="mb-1 text-center font-heading text-corps font-extrabold text-lien">{scene.titre}</p>}
                <p className="mx-auto max-w-2xl text-center text-petit italic sm:text-corps">« {scene.recit} »</p>
              </div>
            )}

            {/* Repères quand la scène a plusieurs images */}
            {surEcran && scene.images.length > 1 && (
              <div aria-hidden className="absolute top-4 right-4 flex gap-1.5">
                {scene.images.map((img, i) => (
                  <span key={img.src} className={cn("size-2 rounded-full", i === position.image ? "bg-primary" : "bg-foreground/40")} />
                ))}
              </div>
            )}
          </div>
        </div>

        {surEcran && (
          <div className="-mt-2 flex max-w-md flex-col gap-1 text-center sm:hidden">
            {image && <p className="font-heading text-corps font-extrabold text-lien">{scene.titre}</p>}
            <p className="text-petit italic">« {scene.recit} »</p>
          </div>
        )}

        {/* --- La salle, vue depuis les fauteuils : rangées de plus en plus grandes vers nous,
             éclairées par l'écran, et le faisceau du projecteur qui passe au-dessus, plein de poussière --- */}
        <div aria-hidden className="relative -mt-8 -mb-4 h-44 w-full max-w-5xl sm:h-60">
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1.5 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] sm:gap-2">
            {RANGEES.map((rangee, rang) => (
              <div key={rang} className={cn("flex", rangee.ecart, rang === RANGEES.length - 1 && "-mb-6 sm:-mb-8")}>
                {Array.from({ length: rangee.nombre }, (_, i) => {
                  const ecart = i - (rangee.nombre - 1) / 2;
                  return (
                    <span
                      key={i}
                      className={cn(
                        "shrink-0 rounded-t-[42%] border-t-2 bg-linear-to-b from-card to-background",
                        rangee.classe,
                        rangee.lumiere,
                      )}
                      // Rangées en arc, comme dans une vraie salle
                      style={{ transform: `translateY(${-(ecart * ecart) * (0.15 + rang * 0.12)}px)` }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          {/* Faisceau : part de l'objectif du projecteur (en bas, au centre) et s'élargit vers l'écran */}
          <div
            className={cn(
              "absolute inset-x-0 -top-10 bottom-0 bg-linear-to-t from-foreground/35 via-foreground/10 to-foreground/0 mix-blend-screen [clip-path:polygon(4%_0,96%_0,51.5%_100%,48.5%_100%)]",
              enLecture && "animer-scintillement",
            )}
          />
          {/* Poussière qui flotte dans la lumière */}
          <div className="absolute inset-x-0 -top-10 bottom-0 [clip-path:polygon(4%_0,96%_0,51.5%_100%,48.5%_100%)]">
            {POUSSIERES.map((p, i) => (
              <span
                key={i}
                className="animer-poussiere absolute rounded-full bg-foreground/70"
                style={{
                  left: `${p.gauche.toFixed(2)}%`,
                  bottom: `${p.bas}%`,
                  width: p.taille,
                  height: p.taille,
                  animationDuration: `${p.duree}s`,
                  animationDelay: `${p.delai}s`,
                }}
              />
            ))}
          </div>
        </div>

        {/* --- Le projecteur : bobines, objectif et commandes --- */}
        <div className="flex flex-col items-center">
          <div className="flex items-end gap-2">
            <Bobine tourne={enLecture} />
            <span
              aria-hidden
              className="mb-2 size-4 rounded-full bg-foreground shadow-[0_0_24px_10px_color-mix(in_srgb,var(--foreground),transparent_55%)]"
            />
            <Bobine tourne={enLecture} />
          </div>
          <div className="-mt-2 flex items-center gap-2 rounded-full border border-primary/40 bg-card/90 p-1.5 shadow-[0_0_40px_-16px_var(--primary)] backdrop-blur">
            <Button
              variant="ghost"
              size="icon-sm"
              className="rounded-full"
              onClick={() => aller(position.chapitre - 1)}
              disabled={position.chapitre === 0}
              aria-label={textes.precedent}
            >
              <SkipBack aria-hidden />
            </Button>
            <Button size="icon" className="rounded-full" onClick={basculerLecture} aria-label={enLecture ? textes.pause : textes.lecture}>
              {enLecture ? <Pause aria-hidden /> : <Play aria-hidden />}
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="rounded-full"
              onClick={() => aller(position.chapitre + 1)}
              disabled={fin}
              aria-label={textes.suivant}
            >
              <SkipForward aria-hidden />
            </Button>
            {sonDisponible && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setSon((s) => !s)}
                aria-label={libelleSon}
                className={cn("rounded-full", son && "text-lien")}
              >
                {son ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
              </Button>
            )}
          </div>
        </div>

        {/* --- Les moments de l'année (quand il y en a plusieurs) : cliquables, avec leur mois --- */}
        {!fin && chapitre.scenes.length > 1 && (
          <nav aria-label={textes.moments} className="w-full max-w-4xl">
            <ol
              ref={listeScenes}
              className="flex snap-x gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {chapitre.scenes.map((s, i) => {
                const actif = i === position.scene;
                return (
                  <li key={s.titre} className="shrink-0 snap-start">
                    <button
                      type="button"
                      data-index={i}
                      onClick={() => allerScene(i)}
                      aria-current={actif ? "step" : undefined}
                      className={cn(
                        "flex w-44 flex-col gap-1 rounded-2xl border px-4 py-3 text-left transition-colors",
                        actif ? "border-primary bg-primary/15" : "border-foreground/10 bg-card hover:border-primary/50",
                      )}
                    >
                      <span
                        className={cn("text-etiquette font-bold uppercase tracking-wider", actif ? "text-lien" : "text-muted-foreground")}
                      >
                        {String(i + 1).padStart(2, "0")}
                        {s.periode && ` · ${s.periode}`}
                      </span>
                      <span className="line-clamp-2 text-petit leading-snug font-bold">{s.titre}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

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
              const vignette = c?.scenes.flatMap((s) => s.images)[0];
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
                      actif ? "scale-105 border-primary opacity-100" : "border-transparent opacity-60 hover:opacity-100",
                    )}
                  >
                    {vignette ? (
                      <Image src={vignette.src} alt="" fill sizes="144px" className="object-cover object-top" />
                    ) : (
                      <span
                        className={cn(
                          "flex h-full items-center justify-center bg-background px-2 text-center font-heading font-extrabold",
                          c ? "text-h3" : "text-petit italic",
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
                <li
                  key={`${d.intitule}-${d.organisation}`}
                  className="flex flex-col gap-2 rounded-2xl border border-foreground/10 border-l-4 border-l-primary bg-card p-5"
                >
                  <p className="flex flex-wrap items-center gap-2 text-petit font-bold uppercase tracking-wider text-lien">
                    {d.periode}
                    {d.enCours && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-etiquette tracking-wider text-primary-foreground">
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

        {/* Annonce pour les lecteurs d'écran à chaque changement de scène */}
        <p className="sr-only" aria-live="polite">
          {fin
            ? `${textes.fin} ${textes.finTexte}`
            : `${textes.chapitre} ${position.chapitre + 1} / ${total} : ${chapitre.annee}, ${chapitre.titre}. ${scene?.periode ? `${scene.periode}, ` : ""}${scene?.titre}. ${scene?.recit}`}
        </p>
      </div>
    </section>
  );
}
