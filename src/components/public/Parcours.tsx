import Link from "next/link";
import { Clapperboard, Play } from "lucide-react";
import { Section } from "@/components/public/Section";
import { langueCourante } from "@/i18n/dictionnaires";
import { anneeAffichee } from "@/lib/dates";
import { parcoursTemporaire } from "@/lib/donnees-temporaires";

// Grande bobine décorative (contour seulement), dans le fond de la bande orange
function BobineDecor({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="32" cy="32" r="30" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <circle
          key={angle}
          cx={(32 + 17 * Math.cos((angle * Math.PI) / 180)).toFixed(2)}
          cy={(32 + 17 * Math.sin((angle * Math.PI) / 180)).toFixed(2)}
          r="7"
        />
      ))}
      <circle cx="32" cy="32" r="3" />
    </svg>
  );
}

// Section 5 de l'accueil — Parcours : bande orange avec un projecteur de lumière et un grand
// billet de cinéma. Tout le billet est cliquable et mène à la « salle de cinéma » (/[langue]/parcours).
export async function Parcours() {
  const langue = await langueCourante();
  const t = parcoursTemporaire[langue];
  const premiereAnnee = [...parcoursTemporaire.elements].map((e) => anneeAffichee(e.debut, e.fin)).sort()[0];
  const nombreChapitres = parcoursTemporaire.elements.length;

  const infos = [
    { libelle: t.billetDebut, valeur: premiereAnnee },
    { libelle: t.billetChapitres, valeur: String(nombreChapitres) },
    { libelle: t.billetFin, valeur: t.fin },
  ];

  return (
    <Section id="parcours" fond="orange" className="relative overflow-hidden">
      {/* Décor : faisceau de lumière venant du haut et deux grandes bobines en contour */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-[130%] max-w-3xl bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--background),transparent_55%),transparent_70%)]"
      />
      <BobineDecor className="pointer-events-none absolute -top-16 -left-16 hidden size-72 text-primary-foreground/15 md:block" />
      <BobineDecor className="pointer-events-none absolute -right-20 -bottom-20 hidden size-80 text-primary-foreground/15 md:block" />

      <div className="relative flex flex-col items-center gap-8 text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-background px-4 py-2 text-petit font-bold uppercase tracking-widest text-foreground">
          <Clapperboard className="size-4" aria-hidden />
          {t.surTitre}
        </p>
        <h2 className="max-w-3xl">
          {t.titreDebut}{" "}
          <span className="relative isolate inline-block">
            <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.08em] -z-10 -rotate-1 rounded-xl bg-background" />
            <span className="text-foreground">{t.titreMotCle}</span>
          </span>
          .
        </h2>

        {/* --- Le billet de cinéma (lien vers la salle) --- */}
        <Link
          href={`/${langue}/parcours`}
          aria-label={`${t.boutonEntrer} : ${t.titrePage}`}
          className="group relative flex w-full max-w-3xl -rotate-2 flex-col rounded-3xl bg-background text-left text-foreground no-underline shadow-[0_24px_60px_-20px_color-mix(in_srgb,var(--encre),transparent_40%)] transition-transform duration-300 hover:-translate-y-1 hover:rotate-0 sm:flex-row"
        >
          {/* Partie principale du billet */}
          <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
            <p className="text-petit font-bold uppercase tracking-[0.25em] text-lien">{t.billetSeance}</p>
            <p className="font-heading text-h1 leading-none font-extrabold">{t.titrePage}</p>
            <dl className="grid grid-cols-3 gap-4 border-t-2 border-dashed pt-4">
              {infos.map((i) => (
                <div key={i.libelle} className="flex flex-col gap-1">
                  <dt className="text-[0.75rem] font-bold uppercase tracking-widest text-muted-foreground">{i.libelle}</dt>
                  <dd className="font-heading text-corps font-extrabold">{i.valeur}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Séparation en pointillés, avec les deux encoches du billet */}
          <div aria-hidden className="relative mx-6 border-t-2 border-dashed sm:mx-0 sm:my-6 sm:border-t-0 sm:border-l-2">
            <span className="absolute -top-10 left-1/2 hidden size-8 -translate-x-1/2 rounded-full bg-primary sm:block" />
            <span className="absolute -bottom-10 left-1/2 hidden size-8 -translate-x-1/2 rounded-full bg-primary sm:block" />
          </div>

          {/* Talon du billet : l'appel à l'action */}
          <div className="flex items-center justify-center gap-4 p-6 sm:w-48 sm:flex-col sm:p-8">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:scale-110">
              <Play className="size-7 translate-x-0.5 fill-current" aria-hidden />
            </span>
            <span className="font-heading text-corps leading-tight font-extrabold sm:text-center">{t.boutonEntrer}</span>
          </div>
        </Link>
      </div>
    </Section>
  );
}
