import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Pastille } from "./Pastille";

export type DonneesCarteProjet = {
  titre: string;
  categorie: string;
  descriptionCourte: string;
  technologies: string[];
  /** Adresse de la page de détail, ex. /fr/projets/ikigai-market */
  lienDetail: string;
  lienDemo?: string;
  lienCode?: string;
  image?: { src: string; alt: string };
};

type Libelles = { details: string; demo: string; code: string; technologies: string; nouvelOnglet: string };

// Carte de projet (REGLES_DESIGN.md, section 5) : image 16:10, catégorie, titre,
// description, technologies, liens ; arrondi 24 px, bordure 1 px, ombre au survol.
export function CarteProjet({ projet, libelles }: { projet: DonneesCarteProjet; libelles: Libelles }) {
  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_color-mix(in_srgb,var(--encre),transparent_70%)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        {projet.image ? (
          <Image
            src={projet.image.src}
            alt={projet.image.alt}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          // Emplacement provisoire tant que l'image n'est pas envoyée depuis l'Admin :
          // aplat orange + initiales encre (règle de contraste : jamais d'orange sur blanc pour du texte)
          <div aria-hidden className="flex h-full items-center justify-center bg-primary font-heading text-h1 font-extrabold text-primary-foreground">

            {projet.titre.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <p className="text-petit font-medium uppercase tracking-widest text-lien">{projet.categorie}</p>
        <h3>
          {/* Le lien couvre toute la carte (clic n'importe où), sans casser les autres liens */}
          <Link
            href={projet.lienDetail}
            className="text-foreground no-underline after:absolute after:inset-0 after:content-['']"
          >
            {projet.titre}
          </Link>
        </h3>
        <p className="text-muted-foreground">{projet.descriptionCourte}</p>
        <ul className="flex flex-wrap gap-2" aria-label={libelles.technologies}>
          {projet.technologies.map((t) => (
            <li key={t}>
              <Pastille>{t}</Pastille>
            </li>
          ))}
        </ul>

        <div className="relative z-10 mt-auto flex flex-wrap items-center gap-6 pt-2 text-petit font-medium">
          <span className="inline-flex items-center gap-2 text-lien">
            {libelles.details}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
          </span>
          {projet.lienDemo && (
            <a href={projet.lienDemo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
              {libelles.demo} <ArrowUpRight className="size-4" aria-hidden />
              <span className="sr-only">{libelles.nouvelOnglet}</span>
            </a>
          )}
          {projet.lienCode && (
            <a href={projet.lienCode} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1">
              {libelles.code} <ArrowUpRight className="size-4" aria-hidden />
              <span className="sr-only">{libelles.nouvelOnglet}</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
