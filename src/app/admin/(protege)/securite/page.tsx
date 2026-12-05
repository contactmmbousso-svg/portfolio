import type { Metadata } from "next";
import { CircleHelp, ShieldCheck, TriangleAlert } from "lucide-react";
import { BlocFormulaire } from "@/components/admin/Champs";
import { EnTeteAdmin } from "@/components/admin/EnTeteAdmin";
import { DeconnexionPartout } from "@/components/admin/securite/DeconnexionPartout";
import { FormulaireMotDePasse } from "@/components/admin/securite/FormulaireMotDePasse";
import textesAdmin from "@/i18n/dictionnaires/admin.json";
import { lireSecuriteAdmin, type StatutVerification } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

const t = textesAdmin.pageSecurite;
const formatDate = new Intl.DateTimeFormat("fr", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Dakar" });
const ICONES = { ok: ShieldCheck, alerte: TriangleAlert, inconnu: CircleHelp } as const;
const COULEURS = { ok: "text-succes", alerte: "text-erreur", inconnu: "text-muted-foreground" } as const;

export const metadata: Metadata = { title: `${textesAdmin.modules.securite.titre} — ${textesAdmin.titreOnglet}` };
export const instant = false;

// Module « Sécurité » (/admin/securite) : compte, mot de passe, déconnexion partout, bilan de sécurité.
export default async function PageSecurite() {
  const { email, derniereConnexion, creeLe, verifications } = await lireSecuriteAdmin(); // vérifie aussi que c'est bien l'administratrice
  const date = (valeur: string | null) => (valeur ? formatDate.format(new Date(valeur)) : t.compte.inconnu);

  return (
    <>
      <EnTeteAdmin surTitre={t.surTitre} titre={textesAdmin.modules.securite.titre}>
        <p>{t.introduction}</p>
      </EnTeteAdmin>

      <BlocFormulaire titre={t.compte.titre} id="bloc-compte">
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            { terme: t.compte.email, valeur: email || t.compte.inconnu },
            { terme: t.compte.derniereConnexion, valeur: date(derniereConnexion) },
            { terme: t.compte.creeLe, valeur: date(creeLe) },
          ].map(({ terme, valeur }) => (
            <div key={terme} className="flex flex-col gap-1">
              <dt className="text-petit text-muted-foreground">{terme}</dt>
              <dd className="font-bold break-all">{valeur}</dd>
            </div>
          ))}
        </dl>
        <p className="texte-lisible text-petit text-muted-foreground">{t.compte.aide}</p>
      </BlocFormulaire>

      <BlocFormulaire titre={t.motDePasse.titre} id="bloc-mot-de-passe">
        <FormulaireMotDePasse email={email} />
      </BlocFormulaire>

      <BlocFormulaire titre={t.partout.titre} id="bloc-partout">
        <p className="texte-lisible">{t.partout.texte}</p>
        <DeconnexionPartout />
      </BlocFormulaire>

      <BlocFormulaire titre={t.bilan.titre} id="bloc-bilan">
        <p className="texte-lisible text-muted-foreground">{t.bilan.introduction}</p>
        <ul className="flex flex-col gap-4">
          {(Object.keys(verifications) as (keyof typeof verifications)[]).map((cle) => {
            const statut: StatutVerification = verifications[cle];
            const textes: Partial<Record<StatutVerification, string>> & { titre: string } = t.bilan.verifications[cle];
            const Icone = ICONES[statut];
            return (
              <li key={cle} className="flex items-start gap-4 rounded-2xl border bg-background p-4 sm:p-6">
                <Icone className={cn("mt-0.5 size-6 shrink-0", COULEURS[statut])} aria-hidden />
                <div className="flex flex-col gap-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold">
                    {textes.titre}
                    <span className="rounded-full border px-2 py-0.5 text-[0.75rem] font-bold">{t.bilan.statuts[statut]}</span>
                  </p>
                  <p className="texte-lisible text-petit text-muted-foreground">{textes[statut] ?? textes.inconnu}</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-col gap-2">
          <h3 className="font-bold">{t.bilan.rappelsTitre}</h3>
          <ul className="texte-lisible flex list-disc flex-col gap-2 pl-6 text-petit">
            {t.bilan.rappels.map((rappel) => (
              <li key={rappel}>{rappel}</li>
            ))}
          </ul>
        </div>
      </BlocFormulaire>
    </>
  );
}
