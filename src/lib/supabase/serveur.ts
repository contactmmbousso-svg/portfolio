import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client Supabase côté serveur pour l'espace Admin : il lit la session de l'administratrice
// dans les cookies (petits fichiers que le navigateur renvoie à chaque visite).
// Toujours la clé publique : ce sont les règles RLS + la fonction est_admin() qui autorisent les écritures.
export async function clientServeur() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const cle = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !cle) throw new Error("Variables Supabase manquantes (voir .env.example)");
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
