import type { Langue } from "@/i18n/config";

// Affiche une date « AAAA-MM » en « déc. 2025 » (FR) ou « Dec 2025 » (EN) ; « AAAA » reste l'année seule.
export function formaterDate(date: string, langue: Langue) {
  const [annee, mois] = date.split("-").map(Number);
  if (!mois) return String(annee);
  return new Intl.DateTimeFormat(langue, { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(annee, mois - 1, 1))
  );
}

// Année mise en avant pour un chapitre : l'année d'obtention (fin) s'il est terminé, sinon l'année de début.
// Exemple : bac de l'année scolaire 2022-2023 → 2023.
export function anneeAffichee(debut: string, fin: string | null) {
  return (fin ?? debut).slice(0, 4);
}

// Période « début — fin » ; une fin vide veut dire « en cours ».
export function formaterPeriode(debut: string, fin: string | null, langue: Langue, motAujourdhui: string) {
  if (fin === debut) return formaterDate(debut, langue);
  return `${formaterDate(debut, langue)} — ${fin ? formaterDate(fin, langue) : motAujourdhui}`;
}
