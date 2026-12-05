import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Utilisé par src/proxy.ts pour les adresses /admin : rafraîchit la session de connexion
// (le « jeton » expire régulièrement) et indique si quelqu'un est connecté.
// Ce n'est qu'un premier filtre : le layout Admin et chaque Server Action revérifient
// que la personne est bien l'administratrice (fonction est_admin() de la base).
export async function lireSessionProxy(request: NextRequest) {
  let reponse = NextResponse.next({ request });

  const client = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (aEcrire, entetes) => {
        aEcrire.forEach(({ name, value }) => request.cookies.set(name, value));
        reponse = NextResponse.next({ request });
        aEcrire.forEach(({ name, value, options }) => reponse.cookies.set(name, value, options));
        Object.entries(entetes ?? {}).forEach(([cle, valeur]) => reponse.headers.set(cle, valeur));
      },
    },
  });

  // getClaims() vérifie la signature du jeton (on ne fait jamais confiance au cookie tel quel)
  const { data } = await client.auth.getClaims();
  return { reponse, connectee: Boolean(data?.claims?.sub) };
}

/** Redirection qui garde les cookies de session éventuellement rafraîchis. */
export function rediriger(request: NextRequest, reponse: NextResponse, chemin: string) {
  const adresse = request.nextUrl.clone();
  adresse.pathname = chemin;
  adresse.search = "";
  const redirection = NextResponse.redirect(adresse);
  reponse.cookies.getAll().forEach((c) => redirection.cookies.set(c));
  return redirection;
}
