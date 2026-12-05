import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

// Client Supabase côté serveur pour l'espace Admin : il lit la session de l'administratrice
// dans les cookies (petits fichiers que le navigateur renvoie à chaque visite).
// Toujours la clé publique : ce sont les règles RLS + la fonction est_admin() qui autorisent les écritures.
export async function clientServeur() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) throw new Error("Variables Supabase manquantes (voir .env.example)");
  // Supabase lit l'heure actuelle (le jeton a-t-il expiré ?) : on indique à Next.js 16 que
  // ce qui suit se fait au moment de la visite, jamais à l'avance (fonction io()).
  await io();
  const magasin = await cookies();

  return createServerClient(url, cle, {
    cookies: {
      getAll: () => magasin.getAll(),
      setAll: (aEcrire) => {
        try {
          aEcrire.forEach(({ name, value, options }) => magasin.set(name, value, options));
        } catch {
          // Appelé depuis une page (lecture seule) : sans effet, le proxy rafraîchit déjà la session.
        }
      },
    },
  });
}
