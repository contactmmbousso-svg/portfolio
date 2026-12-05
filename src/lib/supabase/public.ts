import { createClient } from "@supabase/supabase-js";

// Client Supabase pour LIRE le contenu public du site (et envoyer un message de contact).
// Il utilise uniquement la clé publique : les règles RLS de la base décident de ce qui est permis.
// Aucune session ni cookie ici (la connexion de l'administratrice arrivera à l'étape 10).
export function clientPublic() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) throw new Error("Variables Supabase manquantes (voir .env.example)");
  return createClient(url, cle, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Adresse publique d'un fichier du bucket « images » (ex. « parcours/2025-1.webp »). */
export function urlImage(chemin: string | null | undefined): string | undefined {
  if (!chemin) return undefined;
  if (/^https?:\/\//.test(chemin)) return chemin;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/${chemin}`;
}

/** Adresse publique d'un fichier du bucket « documents » (le CV). */
export function urlDocument(chemin: string | null | undefined): string | undefined {
  if (!chemin) return undefined;
  if (/^https?:\/\//.test(chemin)) return chemin;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/documents/${chemin}`;
}
