import { NextResponse, type NextRequest } from "next/server";
import { langueParDefaut, langues } from "@/i18n/config";

// Ajoute la langue dans l'adresse si elle manque : /  →  /fr  (ou /en si le
// navigateur du visiteur est réglé en anglais).
// La protection de /admin sera ajoutée ici à l'étape 10.
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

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
  // Ignore les fichiers internes de Next.js, l'espace admin, l'API et les fichiers (favicon, images…)
  matcher: ["/((?!_next|admin|api|.*\\..*).*)"],
};
