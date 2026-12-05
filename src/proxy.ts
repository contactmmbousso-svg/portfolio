import { NextResponse, type NextRequest } from "next/server";
import { langueParDefaut, langues } from "@/i18n/config";
import { lireSessionProxy, rediriger } from "@/lib/supabase/session-proxy";

// Le « proxy » (ex-middleware) s'exécute avant chaque page :
// 1. Espace Admin : sans connexion, toute adresse /admin renvoie vers /admin/login.
// 2. Site public : ajoute la langue dans l'adresse si elle manque (/ → /fr, ou /en si le
//    navigateur du visiteur est réglé en anglais).
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const { reponse, connectee } = await lireSessionProxy(request);
    if (!connectee && pathname !== "/admin/login") return rediriger(request, reponse, "/admin/login");
    return reponse;
  }

  const aDejaUneLangue = langues.some(
    (l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`)
  );
  if (aDejaUneLangue) return;

  const prefereAnglais = (request.headers.get("accept-language") ?? "")
    .toLowerCase()
    .startsWith("en");
  const langue = prefereAnglais ? "en" : langueParDefaut;

  request.nextUrl.pathname = `/${langue}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Ignore les fichiers internes de Next.js, l'API et les fichiers (favicon, images…)
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
