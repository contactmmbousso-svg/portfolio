import { ArrowRight, Download, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { langueCourante } from "@/i18n/dictionnaires";
import { lireHero, lireProfil } from "@/lib/data/contenu";
import { EncreSouris } from "./EncreSouris";

// Apparition l'une après l'autre (inspiration portfolio Montana) : chaque bloc monte
// doucement, avec un petit décalage. « fill-mode-both » le garde caché pendant son délai.
const apparition = "animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-500";

// Section 1 — Hero (REGLES_DESIGN.md) : une seule colonne centrée (inspiration portfolio Montana),
// pour un accueil aéré. Le badge avec la photo est dans la section « À propos ».
// Derrière les textes : l'encre orange qui suit la souris (EncreSouris) et un halo orange.
// Profondeur (inspiration Blackbuur) : en descendant, le contenu monte et s'efface pendant que
// le halo grossit (animations liées au défilement, en CSS : profondeur-accueil / profondeur-halo).
export async function Hero() {
  const langue = await langueCourante();
  const [{ t }, { cv }] = await Promise.all([lireHero(langue), lireProfil(langue)]);
  const accueil = `/${langue}`;

  return (
    <section id="accueil" className="relative overflow-x-clip">
      <div
        aria-hidden
        className="profondeur-halo pointer-events-none absolute top-1/2 left-1/2 size-[min(42rem,120vw)] -translate-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--primary),transparent_82%),transparent_65%)]"
      />
      <EncreSouris />
      <div className="profondeur-accueil conteneur relative flex flex-col items-center justify-center gap-6 py-16 text-center lg:min-h-[calc(100svh-5rem)]">
        <p className={`${apparition} inline-flex items-center gap-2 rounded-full border px-4 py-2 text-petit font-medium`}>
          <span className="relative flex size-2.5">
            <span aria-hidden className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
            <span aria-hidden className="relative inline-flex size-2.5 rounded-full bg-primary" />
          </span>
          {t.disponibilite}
        </p>

        <p
          className={`${apparition} delay-100 inline-flex items-center gap-2 text-petit font-medium uppercase tracking-widest text-muted-foreground`}
        >
          <MapPin className="size-4 text-lien" aria-hidden />
          {t.localisation}
        </p>

        {/* Le nom apparaît mot par mot, de flou à net (inspiration portfolio Montana) */}
        <h1 aria-label={`${t.prenom} ${t.nom}.`}>
          <span aria-hidden>
            {t.prenom.split(" ").map((mot, i, mots) => (
              <span key={i} className="animer-mot" style={{ animationDelay: `${200 + i * 90}ms` }}>
                {mot}
                {i < mots.length - 1 && " "}
              </span>
            ))}
          </span>
          <br />
          {/* Mot surligné en orange (texte encre dessus : lisible, cf. règle de contraste) */}
          <span aria-hidden className="animer-mot relative mt-2" style={{ animationDelay: `${200 + t.prenom.split(" ").length * 90}ms` }}>
            <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.12em] -z-10 -rotate-1 rounded-xl bg-primary" />
            {t.nom}.
          </span>
        </h1>

        <p className={`${apparition} delay-300 text-petit font-bold uppercase tracking-[0.2em]`}>{t.titre}</p>

        <p className={`${apparition} delay-400 texte-lisible text-muted-foreground`}>{t.accroche}</p>

        <div className={`${apparition} delay-500 flex flex-wrap justify-center gap-4 pt-2`}>
          <Button asChild>
            <a href={`${accueil}#projets`} className="no-underline">
              {t.boutonProjets} <ArrowRight aria-hidden />
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href={`${accueil}#contact`} className="no-underline">
              {t.boutonContact}
            </a>
          </Button>
          {/* Seulement quand un CV est en ligne (module Admin « CV ») */}
          {cv && t.boutonCv && (
            <Button variant="link" asChild className="self-center">
              <a href={cv}>
                <Download aria-hidden /> {t.boutonCv}
              </a>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
