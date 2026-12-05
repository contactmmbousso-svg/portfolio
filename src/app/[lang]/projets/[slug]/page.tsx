import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Trophy } from "lucide-react";
import { Pastille } from "@/components/public/Pastille";
import { Button } from "@/components/ui/button";
import type { Langue } from "@/i18n/config";
import { langueCourante, obtenirDictionnaire } from "@/i18n/dictionnaires";
import { lireProfil, lireProjets } from "@/lib/data/contenu";

// Page de détail d'un projet : /fr/projets/ikigai-market, /en/projets/hackathon-adepme…
// Les données viennent de la table `projets` de Supabase (seuls les projets publiés sont visibles).

async function trouverProjet(slug: string, langue: Langue) {
  const { liste } = await lireProjets(langue);
  return { projet: liste.find((p) => p.slug === slug), liste };
}

// La page attend de connaître le projet (le « slug » de l'adresse) avant de s'afficher : les 3 projets connus
// sont de toute façon préparés à l'avance (ci-dessous), et une adresse inconnue renvoie un vrai code 404.
export const instant = false;

// Une version de la page est préparée à l'avance pour chaque projet (et chaque langue, via le layout)
export async function generateStaticParams() {
  const { liste } = await lireProjets("fr");
  return liste.map((p) => ({ slug: p.slug }));
}

// Titre et description de l'onglet (et du partage sur les réseaux) propres à chaque projet
export async function generateMetadata({ params }: PageProps<"/[lang]/projets/[slug]">): Promise<Metadata> {
  const langue = await langueCourante();
  const [{ projet }, profil] = await Promise.all([trouverProjet((await params).slug, langue), lireProfil(langue)]);
  if (!projet) return {};
  return { title: `${projet.titre} — ${profil.nomComplet}`, description: projet.descriptionCourte };
}

export default async function PageProjet({ params }: PageProps<"/[lang]/projets/[slug]">) {
  const { slug } = await params;
  const langue = await langueCourante();
  const { projet, liste } = await trouverProjet(slug, langue);
  // Adresse inconnue (ex. /fr/projets/inconnu) → page 404 personnalisée
  if (!projet) notFound();

  const d = await obtenirDictionnaire();
  const l = d.projets;
  const texte = projet;
  const accueil = `/${langue}`;

  // Photos : l'image de la carte (si elle existe) en couverture, puis la galerie
  const photos = [...(projet.image ? [{ src: projet.image, alt: texte.altImage }] : []), ...projet.galerie];
  const [couverture, ...galerie] = photos;

  // Projet suivant (le dernier renvoie au premier)
  const index = liste.indexOf(projet);
  const suivant = liste[(index + 1) % liste.length];

  const liens = [
    { url: projet.lienDemo, libelle: l.demo },
    { url: projet.lienCode, libelle: l.code },
  ].filter((lien): lien is { url: string; libelle: string } => Boolean(lien.url));

  return (
    <article className="py-12 lg:py-16">
      <div className="conteneur flex flex-col gap-12 lg:gap-16">
        {/* --- En-tête --- */}
        <header className="flex flex-col gap-6">
          <nav aria-label={l.fil}>
            <ol className="flex flex-wrap items-center gap-2 text-petit font-medium text-muted-foreground">
              <li>
                <Link href={accueil} className="text-muted-foreground no-underline hover:text-foreground">
                  {l.accueil}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href={`${accueil}#projets`} className="text-muted-foreground no-underline hover:text-foreground">
                  {d.navigation.projets}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-foreground">
                {texte.titre}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col gap-4">
            <p className="text-petit font-medium uppercase tracking-widest text-lien">{texte.categorie}</p>
            <h1 className="max-w-4xl">{texte.titre}</h1>
            <p className="texte-lisible text-muted-foreground">{texte.descriptionCourte}</p>
          </div>

          {/* Fiche rapide : année et rôle */}
          <dl className="flex flex-wrap gap-3">
            {projet.annee && (
              <div className="flex flex-col rounded-2xl border bg-card px-5 py-3">
                <dt className="text-petit text-muted-foreground">{l.annee}</dt>
                <dd className="font-bold">{projet.annee}</dd>
              </div>
            )}
            {texte.role && (
              <div className="flex flex-col rounded-2xl border bg-card px-5 py-3">
                <dt className="text-petit text-muted-foreground">{l.role}</dt>
                <dd className="font-bold">{texte.role}</dd>
              </div>
            )}
          </dl>
        </header>

        {/* --- Image de couverture (ou aplat orange avec les initiales s'il n'y a pas encore de photo) --- */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border bg-muted sm:aspect-[16/8]">
          {couverture ? (
            <Image src={couverture.src} alt={couverture.alt} fill priority sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover" />
          ) : (
            <div aria-hidden className="flex h-full items-center justify-center bg-primary font-heading text-h1 font-extrabold text-primary-foreground">
              {texte.titre.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>

        {/* --- Récit du projet + colonne d'informations --- */}
        <div className="grid gap-12 lg:grid-cols-[1fr_320px] lg:gap-16">
          <div className="flex flex-col gap-12">
            <section className="flex flex-col gap-4">
              <h2 className="text-h3">{l.contexte}</h2>
              <p className="texte-lisible">{texte.contexte}</p>
            </section>

            <section className="flex flex-col gap-6">
              <h2 className="text-h3">{l.etapes}</h2>
              <ol className="flex flex-col gap-4">
                {texte.etapes.map((etape, i) => (
                  <li key={etape} className="flex items-start gap-4">
                    <span
                      aria-hidden
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading font-extrabold text-primary-foreground"
                    >
                      {i + 1}
                    </span>
                    <span className="pt-2">{etape}</span>
                  </li>
                ))}
              </ol>
            </section>

            {texte.resultat && (
              <section className="relative flex flex-col gap-3 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
                <span aria-hidden className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full border-[20px] border-primary-foreground/10" />
                <h2 className="flex items-center gap-3 text-h3">
                  <Trophy className="size-6 shrink-0" aria-hidden />
                  {l.resultat}
                </h2>
                <p className="texte-lisible font-medium">{texte.resultat}</p>
              </section>
            )}
          </div>

          <aside className="flex flex-col gap-6 self-start rounded-3xl border bg-card p-6 lg:sticky lg:top-28">
            <div className="flex flex-col gap-3">
              <h2 className="text-petit font-bold uppercase tracking-widest">{l.technologies}</h2>
              <ul className="flex flex-wrap gap-2">
                {texte.technologies.map((t) => (
                  <li key={t}>
                    <Pastille>{t}</Pastille>
                  </li>
                ))}
              </ul>
            </div>
            {liens.length > 0 && (
              <div className="flex flex-col gap-3">
                {liens.map((lien) => (
                  <Button key={lien.url} variant="outline" asChild>
                    <a href={lien.url} target="_blank" rel="noopener noreferrer" className="no-underline">
                      {lien.libelle} <ArrowUpRight aria-hidden />
                      <span className="sr-only">{d.piedDePage.nouvelOnglet}</span>
                    </a>
                  </Button>
                ))}
              </div>
            )}
            <Button asChild>
              <a href={`${accueil}#contact`} className="no-underline">
                {l.appelBouton} <ArrowRight aria-hidden />
              </a>
            </Button>
          </aside>
        </div>

        {/* --- Galerie --- */}
        {galerie.length > 0 && (
          <section className="flex flex-col gap-6">
            <h2 className="text-h3">{l.galerie}</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {galerie.map((photo) => (
                <li key={photo.src} className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted">
                  <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 640px) 600px, 100vw" className="object-cover" />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* --- Navigation de fin : retour et projet suivant --- */}
        <nav className="flex flex-col gap-4 border-t pt-8 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`${accueil}#projets`} className="inline-flex items-center gap-2 font-medium no-underline">
            <ArrowLeft className="size-4" aria-hidden />
            {l.tousLesProjets}
          </Link>
          <Link
            href={`${accueil}/projets/${suivant.slug}`}
            className="group flex items-center justify-between gap-4 rounded-2xl border bg-card px-5 py-4 text-foreground no-underline transition-colors hover:border-primary sm:min-w-80"
          >
            <span className="flex flex-col">
              <span className="text-petit text-muted-foreground">{l.projetSuivant}</span>
              <span className="font-heading font-bold">{suivant.titre}</span>
            </span>
            <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </nav>
      </div>
    </article>
  );
}
