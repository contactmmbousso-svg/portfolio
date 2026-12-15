import { BookOpen, Dumbbell, Languages, Plane } from "lucide-react";
import { BadgePortrait } from "@/components/public/BadgePortrait";
import { Pastille } from "@/components/public/Pastille";
import { Section } from "@/components/public/Section";
import { TexteAllume } from "@/components/public/TexteAllume";
import { langueCourante, obtenirDictionnaire } from "@/i18n/dictionnaires";
import { lireAPropos, lireHero, lireProfil, lireReseaux } from "@/lib/data/contenu";
import { cn } from "@/lib/utils";

const icones = { lecture: BookOpen, voyage: Plane, sport: Dumbbell };

// Section 2 — À propos (REGLES_DESIGN.md) : fond blanc, orange en accent, mise en page aérée.
// Sur la même ligne : à gauche, titre, présentation (colonne étroite), langues et centres d'intérêt ;
// à droite, le badge suspendu avec la photo et ses cartes d'information.
// « Ce que j'apporte » et les chiffres clés sont dans la section suivante (Atouts.tsx).
export async function APropos() {
  const langue = await langueCourante();
  const [{ t }, hero, { email }, reseaux, d] = await Promise.all([
    lireAPropos(langue),
    lireHero(langue),
    lireProfil(langue),
    lireReseaux(),
    obtenirDictionnaire(),
  ]);

  // overflow-x-clip : le halo orange du badge ne doit pas créer de défilement horizontal sur mobile
  return (
    <Section id="a-propos" className="overflow-x-clip">
      <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,34rem)_1fr] lg:gap-20">
        {/* --- Présentation --- */}
        <div className="flex flex-col gap-8 *:apparition-defilement">
          {/* En-tête de section (mêmes styles que les autres sections), placé ici pour être
              sur la même ligne que le badge */}
          <header className="flex flex-col gap-4">
            <p className="flex items-center gap-2 text-petit font-medium uppercase tracking-widest text-muted-foreground">
              <span aria-hidden className="h-0.5 w-8 rounded-full bg-primary" />
              {t.surTitre}
            </p>
            <h2>
              {t.titreDebut} {/* Mot clé surligné en orange, comme dans le Hero (texte encre dessus) */}
              <span className="relative isolate inline-block">
                <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.08em] -z-10 -rotate-1 rounded-xl bg-primary" />
                <span className="text-primary-foreground">{t.titreMotCle}</span>
              </span>
              .
            </h2>
          </header>

          <div className="flex flex-col gap-4">
            {/* Les paragraphes s'allument mot à mot pendant le défilement */}
            {t.paragraphes.map((p, i) => (
              <TexteAllume key={i} nom={`a-propos-${i}`} texte={p} className={cn(i > 0 && "text-muted-foreground")} />
            ))}
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <p className="inline-flex items-center gap-2 text-petit font-medium uppercase tracking-widest text-muted-foreground">
                <Languages className="size-4 text-lien" aria-hidden />
                {t.languesTitre}
              </p>
              <ul className="flex flex-wrap gap-2">
                {t.langues.map((l) => (
                  <li key={l}>
                    <Pastille>{l}</Pastille>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-petit font-medium uppercase tracking-widest text-muted-foreground">{t.interetsTitre}</p>
              <ul className="flex flex-wrap gap-2">
                {t.interets.map((c) => {
                  const Icone = icones[c.icone];
                  return (
                    <li key={c.texte}>
                      <Pastille className="gap-2">
                        <Icone className="size-4 text-lien" aria-hidden />
                        {c.texte}
                      </Pastille>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>

        {/* --- Badge suspendu (photo au recto, coordonnées au verso) --- */}
        <BadgePortrait
          photo={{ src: hero.photo.src, alt: hero.t.altPhoto }}
          prenom={hero.t.prenom}
          nom={hero.t.nom}
          titre={hero.t.titre}
          localisation={hero.t.localisation}
          email={email}
          reseaux={reseaux}
          cartes={hero.t.cartes}
          textes={d.badge}
        />
      </div>
    </Section>
  );
}
