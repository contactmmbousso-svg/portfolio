import Image from "next/image";
import { ArrowRight, BadgeCheck, Briefcase, Download, MapPin, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { langueCourante } from "@/i18n/dictionnaires";
import { lireHero, lireProfil } from "@/lib/data/contenu";
import { cn } from "@/lib/utils";

const icones = { briefcase: Briefcase, trophy: Trophy, badge: BadgeCheck };

// Position de chaque carte flottante autour de la photo (inspiration bachirjeeng.netlify.app)
const positionsCartes = [
  "top-[3%] -left-2 sm:-left-16",
  "bottom-[6%] -right-2 sm:-right-10",
  "bottom-[34%] -left-4 sm:-left-20 hidden sm:flex",
];

// Section 1 — Hero (REGLES_DESIGN.md) : textes à gauche, photo détourée à droite
// (modèle Hawra Graphics), grand cercle orange et halo lumineux derrière la photo,
// cartes d'information superposées. Couleurs : orange + blanc dominants.
export async function Hero() {
  const langue = await langueCourante();
  const [{ t, photo }, { cv }] = await Promise.all([lireHero(langue), lireProfil(langue)]);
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

          <p className="animate-in fade-in slide-in-from-bottom-4 texte-lisible text-muted-foreground duration-500">
            {t.accroche}
          </p>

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

        {/* --- Colonne photo --- */}
        <div className="animate-in fade-in zoom-in-95 relative mx-auto aspect-[4/5] w-full max-w-[440px] duration-500">
          {/* Halo lumineux orange derrière la personne (inspiration Hawra) */}
          <div
            aria-hidden
            className="absolute -inset-12 rounded-full bg-[radial-gradient(circle_at_50%_55%,color-mix(in_srgb,var(--primary),transparent_45%),transparent_68%)] blur-2xl"
          />
          {/* Grand cercle orange (inspiration blackbuur.pro, en orange) */}
          <div aria-hidden className="absolute -inset-x-[2%] bottom-[2%] aspect-square rounded-full bg-primary" />

          {/* Photo : en arche tant qu'elle n'est pas détourée, libre une fois détourée */}
          <div
            className={cn(
              "absolute inset-x-[16%] top-[2%] bottom-0 overflow-hidden",
              !photo.detouree && "rounded-t-full border-4 border-background shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--encre),transparent_50%)]"
            )}
          >
            {photo.src && (
              <Image
                src={photo.src}
                alt={t.altPhoto}
                fill
                priority
                sizes="(min-width: 1024px) 360px, 70vw"
                className={cn("object-cover", photo.detouree ? "object-bottom" : "object-top")}
              />
            )}
          </div>

          {/* Cartes d'information superposées, qui flottent légèrement */}
          {t.cartes.map((c, i) => {
            const Icone = icones[c.icone];
            return (
              <div
                key={c.texte}
                className={cn(
                  "animer-flottement absolute z-10 flex max-w-[15rem] items-center gap-3 rounded-2xl border bg-card p-3 pr-4 shadow-[0_12px_32px_-12px_color-mix(in_srgb,var(--encre),transparent_60%)]",
                  positionsCartes[i]
                )}
                style={{ animationDelay: `${i * -2}s` }}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icone className="size-5" aria-hidden />
                </span>
                <span className="flex flex-col leading-tight">
                  <span className="text-etiquette font-bold uppercase tracking-wider text-lien">{c.surTitre}</span>
                  <span className="text-petit font-medium">{c.texte}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
