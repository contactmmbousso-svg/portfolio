// Langues du site (REGLES_DESIGN.md, section 9) : français par défaut, anglais.
export const langues = ["fr", "en"] as const;
export type Langue = (typeof langues)[number];
export const langueParDefaut: Langue = "fr";

export function estLangue(valeur: string): valeur is Langue {
  return (langues as readonly string[]).includes(valeur);
}
