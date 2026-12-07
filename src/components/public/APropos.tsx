import { BookOpen, Dumbbell, Languages, Plane } from "lucide-react";
import { BadgePortrait } from "@/components/public/BadgePortrait";
import { Compteur } from "@/components/public/Compteur";
import { Pastille } from "@/components/public/Pastille";
import { Section } from "@/components/public/Section";
import { langueCourante, obtenirDictionnaire } from "@/i18n/dictionnaires";
import { lireAPropos, lireHero, lireProfil, lireReseaux } from "@/lib/data/contenu";
import { cn } from "@/lib/utils";

const icones = { lecture: BookOpen, voyage: Plane, sport: Dumbbell };

// Section 2 — À propos (REGLES_DESIGN.md) : fond blanc, orange en accent.
// À gauche : présentation, « Ce que j'apporte » en étapes numérotées (inspiration blackbuur.pro),
// langues et centres d'intérêt. À droite : badge suspendu avec la photo (cartes d'information autour),
// puis chiffres clés animés (inspiration bachirjeeng.netlify.app).
export async function APropos() {
  const langue = await langueCourante();
  const [{ t, chiffres }, hero, { email }, reseaux, d] = await Promise.all([
    lireAPropos(langue),
    lireHero(langue),
    lireProfil(langue),
    lireReseaux(),
    obtenirDictionnaire(),
  ]);

  return (
    <Section
      id="a-propos"
      surTitre={t.surTitre}
      titre={
        <>
          {t.titreDebut} {/* Mot clé surligné en orange, comme dans le Hero (texte encre dessus) */}
          <span className="relative isolate inline-block">
            <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.08em] -z-10 -rotate-1 rounded-xl bg-primary" />
            <span className="text-primary-foreground">{t.titreMotCle}</span>
          </span>
          .
        </>
      }
    >
      <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        {/* --- Présentation --- */}
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            {t.paragraphes.map((p, i) => (
              <p key={i} className={cn("texte-lisible", i > 0 && "text-muted-foreground")}>
                {p}
              </p>
            ))}
          </div>

          <div className="flex flex-col gap-4">
            <h3>{t.atoutsTitre}</h3>
            <ol className="flex flex-col">
              {t.atouts.map((a, i) => (
                <li key={a.titre} className="flex items-start gap-4 border-t py-4 last:border-b">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-petit font-extrabold text-primary-foreground">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="font-bold">{a.titre}</span>
                    <span className="text-muted-foreground">{a.texte}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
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

        <div className="flex flex-col gap-12">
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

          {/* --- Chiffres clés : une tuile orange pleine, les autres blanches --- */}
          <ul className="grid grid-cols-2 content-start gap-4">
            {chiffres.map((c, i) => {
              const accent = i === 1;
              return (
                <li
                  key={c.libelle}
                  className={cn(
                    "flex flex-col gap-2 rounded-3xl border p-4 sm:p-6 lg:p-8",
                    accent ? "border-transparent bg-primary text-primary-foreground" : "bg-card",
                  )}
                >
                  {!accent && <span aria-hidden className="h-1 w-8 rounded-full bg-primary" />}
                  <span className="font-heading text-h1 font-extrabold">
                    <Compteur valeur={c.valeur} suffixe={c.suffixe} />
                  </span>
                  <span className={cn("text-petit font-medium", !accent && "text-muted-foreground")}>{c.libelle}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Section>
  );
}
