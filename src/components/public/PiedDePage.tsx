import { cacheLife } from "next/cache";
import { ArrowUpRight, Mail } from "lucide-react";
import { obtenirDictionnaire, langueCourante } from "@/i18n/dictionnaires";
import { lireProfil, lireReseaux } from "@/lib/data/contenu";
import { Logo } from "./Logo";

// Pied de page (REGLES_DESIGN.md, section 5) : fond encre, texte clair, logo,
// liens rapides, réseaux sociaux, copyright.
// Réseaux : nom en texte + flèche Lucide (Lucide ne fournit pas de logos de marques).
// Année du copyright : calculée puis mise en cache (Next.js 16 interdit une date
// « instable » dans une page pré-construite). Recalculée au plus tard chaque jour.
async function anneeEnCours() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function PiedDePage() {
  const [d, langue] = await Promise.all([obtenirDictionnaire(), langueCourante()]);
  const [profil, reseaux] = await Promise.all([lireProfil(langue), lireReseaux()]);
  const accueil = `/${langue}`;
  const liens = [
    { ancre: "a-propos", libelle: d.navigation.aPropos },
    { ancre: "competences", libelle: d.navigation.competences },
    { ancre: "projets", libelle: d.navigation.projets },
    { ancre: "parcours", libelle: d.navigation.parcours },
    { ancre: "contact", libelle: d.navigation.contact },
  ];
  const lienClair = "text-pied-texte no-underline transition-colors hover:text-primary";

  // max-lg:pb-24 : place pour le menu du bas sur mobile (MenuBasMobile)
  return (
    <footer className="mt-auto bg-pied text-pied-texte max-lg:pb-24">
      <div className="conteneur grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo nom={profil.nomLogo} href={accueil} image={profil.logo} className="text-2xl" />
          <a href={`mailto:${profil.email}`} className={`inline-flex items-center gap-2 text-petit ${lienClair}`}>
            <Mail className="size-4" aria-hidden />
            {profil.email}
          </a>
        </div>

        <nav aria-label={d.piedDePage.navigation} className="flex flex-col gap-4">
          <p className="text-petit font-medium uppercase tracking-widest text-pied-texte-secondaire">{d.piedDePage.navigation}</p>
          <ul className="flex flex-col gap-2">
            {liens.map((l) => (
              <li key={l.ancre}>
                <a href={`${accueil}#${l.ancre}`} className={lienClair}>
                  {l.libelle}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4">
          <p className="text-petit font-medium uppercase tracking-widest text-pied-texte-secondaire">{d.piedDePage.reseaux}</p>
          <ul className="flex flex-col gap-2">
            {reseaux.map((r) => (
              <li key={r.reseau}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-1 ${lienClair}`}>
                  {r.reseau}
                  <ArrowUpRight className="size-4" aria-hidden />
                  <span className="sr-only">{d.piedDePage.nouvelOnglet}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <p className="text-petit font-medium uppercase tracking-widest text-pied-texte-secondaire">{d.piedDePage.contact}</p>
          {/* WhatsApp facultatif : sans numéro dans l'Admin, la colonne renvoie vers le formulaire de contact */}
          {profil.whatsapp ? (
            <p className="text-petit text-pied-texte-secondaire">WhatsApp : {profil.whatsapp}</p>
          ) : (
            <a href={`${accueil}#contact`} className={`text-petit ${lienClair}`}>
              {d.navigation.meContacter}
            </a>
          )}
        </div>
      </div>

      <div className="border-t border-pied-texte/10">
        <p className="conteneur py-6 text-petit text-pied-texte-secondaire">
          © {await anneeEnCours()} {profil.nomComplet}. {d.piedDePage.droits}
        </p>
      </div>
    </footer>
  );
}
