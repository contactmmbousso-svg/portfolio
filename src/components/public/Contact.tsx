import { ArrowUpRight, Download, Mail, MapPin, MessageCircle } from "lucide-react";
import { FormulaireContact } from "@/components/public/FormulaireContact";
import { Section } from "@/components/public/Section";
import { langueCourante, obtenirDictionnaire } from "@/i18n/dictionnaires";
import { lireContact, lireHero, lireProfil } from "@/lib/data/contenu";

// Section 6 — Contact (REGLES_DESIGN.md) : à gauche, une carte orange avec les coordonnées et les réseaux ;
// à droite, le formulaire (vérifié dans le navigateur et sur le serveur, avec protections anti-spam).
// Rappel : jamais le numéro de téléphone du CV ; le WhatsApp est facultatif (masqué s'il est vide).
export async function Contact() {
  const langue = await langueCourante();
  const d = await obtenirDictionnaire();
  const [{ t, erreurs, reseaux }, { t: hero }, profil] = await Promise.all([lireContact(langue), lireHero(langue), lireProfil(langue)]);

  const coordonnees = [
    {
      icone: Mail,
      libelle: t.libelleEmail,
      valeur: profil.email,
      lien: `mailto:${profil.email}`,
    },
    // WhatsApp facultatif : rien n'est affiché si le champ est vide dans l'Admin (module Contact)
    ...(profil.whatsapp ? [{ icone: MessageCircle, libelle: t.libelleWhatsapp, valeur: profil.whatsapp }] : []),
    { icone: MapPin, libelle: t.libelleLieu, valeur: t.lieu },
    // Seulement quand un CV est en ligne (module Admin « CV »)
    ...(profil.cv && t.libelleCv && t.lienCv ? [{ icone: Download, libelle: t.libelleCv, valeur: t.lienCv, lien: profil.cv }] : []),
  ];

  return (
    <Section
      id="contact"
      surTitre={t.surTitre}
      introduction={t.introduction}
      titre={
        <>
          {t.titreDebut}{" "}
          <span className="relative isolate inline-block">
            <span aria-hidden className="absolute inset-x-[-0.15em] inset-y-[0.08em] -z-10 -rotate-1 rounded-xl bg-primary" />
            <span className="text-primary-foreground">{t.titreMotCle}</span>
          </span>
          .
        </>
      }
    >
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-8 *:apparition-defilement">
        {/* --- Carte des coordonnées --- */}
        <div className="relative flex flex-col gap-8 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground sm:p-8">
          <span
            aria-hidden
            className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full border-[24px] border-primary-foreground/10"
          />

          <p className="inline-flex items-center gap-2 self-start rounded-full bg-background px-4 py-2 text-petit font-bold text-foreground">
            <span aria-hidden className="size-2 rounded-full bg-succes" />
            {hero.disponibilite}
          </p>

          <div className="flex flex-col gap-5">
            <h3 className="text-h3">{t.titreCoordonnees}</h3>
            <ul className="flex flex-col gap-4">
              {coordonnees.map((c) => (
                <li key={c.libelle} className="flex items-center gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-background text-foreground">
                    <c.icone className="size-5" aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-petit font-medium opacity-80">{c.libelle}</span>
                    {c.lien ? (
                      <a href={c.lien} className="font-bold break-all text-primary-foreground underline-offset-4 hover:underline">
                        {c.valeur}
                      </a>
                    ) : (
                      <span className="font-bold">{c.valeur}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-petit font-bold uppercase tracking-widest">{t.titreReseaux}</p>
            <ul className="flex flex-wrap gap-2">
              {reseaux.map((r) => (
                <li key={r.reseau}>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border-2 border-primary-foreground/80 px-4 py-2 text-petit font-bold text-primary-foreground no-underline transition-colors hover:bg-primary-foreground hover:text-primary"
                  >
                    {r.reseau}
                    <ArrowUpRight className="size-4" aria-hidden />
                    <span className="sr-only">{d.piedDePage.nouvelOnglet}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* --- Formulaire --- */}
        <FormulaireContact textes={t} erreurs={erreurs} />
      </div>
    </Section>
  );
}
