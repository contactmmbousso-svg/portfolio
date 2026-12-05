import { z } from "zod";

// Règles du changement de mot de passe (module « Sécurité »), partagées par le navigateur et le serveur.
export const LONGUEUR_MIN_MOT_DE_PASSE = 12;
export const LONGUEUR_MAX_MOT_DE_PASSE = 72; // limite technique de Supabase Auth

export const CHAMPS_MOT_DE_PASSE = ["actuel", "nouveau", "confirmation"] as const;
export type ChampMotDePasse = (typeof CHAMPS_MOT_DE_PASSE)[number];
export type CodeErreurMotDePasse = "actuelVide" | "actuelIncorrect" | "tropCourt" | "tropLong" | "identique" | "differents";
export type ErreursMotDePasse = Partial<Record<ChampMotDePasse, CodeErreurMotDePasse>>;

const schemaMotDePasse = z
  .object({
    actuel: z.string().min(1, "actuelVide").max(200, "actuelVide"),
    nouveau: z.string().min(LONGUEUR_MIN_MOT_DE_PASSE, "tropCourt").max(LONGUEUR_MAX_MOT_DE_PASSE, "tropLong"),
    confirmation: z.string(),
    deconnecterAutres: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.actuel && v.nouveau === v.actuel) ctx.addIssue({ code: "custom", path: ["nouveau"], message: "identique" });
    if (v.confirmation !== v.nouveau) ctx.addIssue({ code: "custom", path: ["confirmation"], message: "differents" });
  });

export function lireChampsMotDePasse(formulaire: FormData) {
  return {
    actuel: String(formulaire.get("actuel") ?? ""),
    nouveau: String(formulaire.get("nouveau") ?? ""),
    confirmation: String(formulaire.get("confirmation") ?? ""),
    deconnecterAutres: formulaire.get("deconnecterAutres") === "on",
  };
}

export function validerMotDePasse(valeurs: ReturnType<typeof lireChampsMotDePasse>) {
  const resultat = schemaMotDePasse.safeParse(valeurs);
  if (resultat.success) return { donnees: resultat.data, erreurs: null };
  const erreurs: ErreursMotDePasse = {};
  for (const probleme of resultat.error.issues) {
    const champ = probleme.path[0] as ChampMotDePasse;
    if (CHAMPS_MOT_DE_PASSE.includes(champ)) erreurs[champ] ??= probleme.message as CodeErreurMotDePasse;
  }
  return { donnees: null, erreurs };
}

/**
 * Solidité d'un mot de passe, de 0 (très faible) à 4 (excellent) : simple indication pour l'aide à la saisie.
 * On compte la longueur et la variété des caractères (minuscules, majuscules, chiffres, symboles),
 * et on pénalise les répétitions (« aaaa ») et les suites évidentes (« 1234 », « abcd »).
 */
export function soliditeMotDePasse(mdp: string): 0 | 1 | 2 | 3 | 4 {
  if (mdp.length < LONGUEUR_MIN_MOT_DE_PASSE) return mdp.length === 0 ? 0 : 1;
  const familles = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((r) => r.test(mdp)).length;
  let score = 1;
  if (familles >= 3) score++;
  if (mdp.length >= 16) score++;
  if (mdp.length >= 20 || (mdp.length >= 14 && familles === 4)) score++;
  if (/(.)\1{2,}/.test(mdp) || /(0123|1234|2345|3456|4567|5678|6789|abcd|azerty|qwerty|motdepasse|password)/i.test(mdp)) score--;
  return Math.max(1, Math.min(4, score)) as 1 | 2 | 3 | 4;
}
