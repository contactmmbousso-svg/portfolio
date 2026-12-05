import { ArrowRight, Clapperboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { langueCourante, obtenirDictionnaire } from "@/i18n/dictionnaires";
import { lireProfil } from "@/lib/data/contenu";

// Page 404 personnalisée et bilingue : affichée quand une adresse n'existe pas
// (ex. /fr/nimporte-quoi ou /en/projets/inconnu). Clin d'œil à la salle de cinéma : « pas à l'affiche ».
export default async function PageIntrouvable() {
  const langue = await langueCourante();
  const t = (await obtenirDictionnaire()).introuvable;
  const profil = await lireProfil(langue);
  const titreOnglet = `${t.titrePage} — ${profil.nomComplet}`;

  return (
    <section className="py-16 lg:py-24">
      {/* Titre de l'onglet : écrit ici, car Next.js ne l'applique pas toujours aux pages 404 après le chargement */}
      <title>{titreOnglet}</title>
      <div className="conteneur flex flex-col items-center gap-8 text-center">
        <div className="relative">
          <span aria-hidden className="absolute inset-0 -z-10 rounded-full bg-primary/30 blur-3xl" />
          <span aria-hidden className="flex size-20 items-center justify-center rounded-3xl bg-primary text-primary-foreground">
            <Clapperboard className="size-10" />
          </span>
        </div>

        <p className="rounded-full border bg-card px-4 py-2 text-petit font-bold uppercase tracking-widest">{t.code}</p>

        <h1 className="max-w-3xl">{t.titre}</h1>
        <p className="texte-lisible text-muted-foreground">{t.texte}</p>

        <div className="flex flex-wrap justify-center gap-4">
          <Button asChild>
            <a href={`/${langue}`} className="no-underline">
              {t.accueil} <ArrowRight aria-hidden />
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a href={`/${langue}#projets`} className="no-underline">
              {t.projets}
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
