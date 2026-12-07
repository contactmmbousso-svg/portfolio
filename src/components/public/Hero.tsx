import { ArrowRight, BadgeCheck, Briefcase, Download, MapPin, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { langueCourante, obtenirDictionnaire } from "@/i18n/dictionnaires";
import { lireHero, lireProfil, lireReseaux } from "@/lib/data/contenu";
import { BadgeHero } from "./BadgeHero";
import { cn } from "@/lib/utils";

const icones = { briefcase: Briefcase, trophy: Trophy, badge: BadgeCheck };

// Position de chaque carte flottante autour du badge (inspiration bachirjeeng.netlify.app)
const positionsCartes = [
  "top-0 -left-2 lg:top-[14%] lg:-left-16",
  "bottom-0 -right-2 lg:bottom-auto lg:top-[46%] lg:-right-14",
  "hidden lg:flex lg:top-[60%] lg:-left-20",
];

// Section 1 — Hero (REGLES_DESIGN.md) : textes à gauche ; à droite, un badge suspendu
// à un cordon orange (photo au recto, coordonnées au verso), devant un grand cercle orange
// et un halo lumineux, avec des cartes d'information superposées. Couleurs : orange + blanc dominants.
export async function Hero() {
  const langue = await langueCourante();
  const [{ t, photo }, { cv, email }, reseaux, d] = await Promise.all([
    lireHero(langue),
    lireProfil(langue),
    lireReseaux(),
    obtenirDictionnaire(),
  ]);
  const accueil = `/${langue}`;

  return (
    <section id="accueil" className="relative overflow-x-clip">
      <div className="conteneur grid items-center gap-16 py-12 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.1fr_1fr] lg:py-16">
        {/* --- Colonne textes --- */}
        <div className="flex flex-col items-start gap-6">
          <p className="animate-in fade-in slide-in-from-bottom-4 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-petit font-medium duration-500">
            <span className="relative flex size-2.5">
              <span aria-hidden className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
              <span aria-hidden className="relative inline-flex size-2.5 rounded-full bg-primary" />
            </span>
            {t.disponibilite}
          </p>

          <p className="animate-in fade-in slide-in-from-bottom-4 inline-flex items-center gap-2 text-petit font-medium uppercase tracking-widest text-muted-foreground duration-500">
            <MapPin className="size-4 text-lien" aria-hidden />
            {t.localisation}
          </p>

          <h1 className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {t.prenom}
            <br />
            {/* Mot surligné en orange (texte encre dessus : lisible, cf. règle de contraste) */}
            <span className="relative mt-2 inline-block">
              <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.12em] -z-10 -rotate-1 rounded-xl bg-primary" />
              {t.nom}.
            </span>
          </h1>

          <p className="animate-in fade-in slide-in-from-bottom-4 text-petit font-bold uppercase tracking-[0.2em] duration-500">
            {t.titre}
          </p>

          <p className="animate-in fade-in slide-in-from-bottom-4 texte-lisible text-muted-foreground duration-500">{t.accroche}</p>

          <div className="animate-in fade-in slide-in-from-bottom-4 flex flex-wrap gap-4 pt-2 duration-500">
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

        {/* --- Colonne badge --- */}
        {/* Sur ordinateur, la colonne remonte jusqu'en haut de la section : le cordon semble tomber du plafond */}
        <div className="group relative mx-auto flex w-full max-w-[440px] flex-col items-center justify-end pb-24 lg:-mt-16 lg:pb-6 lg:self-stretch">
          {/* Décor derrière le badge : halo et grand cercle orange */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 aspect-[4/5]">
            {/* Halo lumineux orange (inspiration Hawra) */}
            <div className="absolute -inset-12 rounded-full bg-[radial-gradient(circle_at_50%_55%,color-mix(in_srgb,var(--primary),transparent_45%),transparent_68%)] blur-2xl" />
            {/* Grand cercle orange (inspiration blackbuur.pro, en orange) */}
            <div className="absolute inset-x-[4%] bottom-[4%] aspect-square rounded-full bg-primary" />
          </div>

          {/* Badge suspendu (photo au recto, coordonnées au verso) */}
          <BadgeHero
            photo={{ src: photo.src, alt: t.altPhoto, detouree: photo.detouree }}
            prenom={t.prenom}
            nom={t.nom}
            titre={t.titre}
            localisation={t.localisation}
            email={email}
            reseaux={reseaux}
            textes={d.badge}
          />

          {/* Cartes masquées quand le badge est retourné, pour ne pas cacher ses liens */}
          <div className="pointer-events-none absolute inset-0 z-20 transition-opacity lg:top-auto lg:aspect-[4/5] duration-300 group-has-[[aria-pressed=true]]:opacity-0">
            {/* Cartes d'information superposées, qui flottent légèrement */}
            {t.cartes.map((c, i) => {
              const Icone = icones[c.icone];
              return (
                <div
                  key={c.texte}
                  className={cn(
                    "animer-flottement absolute z-10 flex max-w-[13rem] items-center gap-2 rounded-xl border bg-card p-2 pr-3 shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--encre),transparent_60%)]",
                    positionsCartes[i],
                  )}
                  style={{ animationDelay: `${i * -2}s` }}
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Icone className="size-4" aria-hidden />
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="text-etiquette font-bold uppercase tracking-wide text-lien">{c.surTitre}</span>
                    <span className="text-petit leading-snug font-medium">{c.texte}</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
