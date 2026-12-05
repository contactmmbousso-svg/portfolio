import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import textes from "@/i18n/dictionnaires/admin.json";
import { scriptTheme } from "@/lib/theme";
import "../globals.css";

// Mêmes polices que le site public (REGLES_DESIGN.md, section 3) : l'Admin reste cohérent.
const policeTitres = Bricolage_Grotesque({ variable: "--font-titres", subsets: ["latin"], weight: ["600", "800"], display: "swap" });
const policeTexte = DM_Sans({ variable: "--font-texte", subsets: ["latin"], weight: ["400", "500", "700"], display: "swap" });

// L'espace Admin ne doit jamais apparaître dans Google
export const metadata: Metadata = {
  title: textes.titreOnglet,
  robots: { index: false, follow: false },
};

// Racine de l'espace Admin (séparée du site public, qui vit dans src/app/[lang]). Interface en français.
export default function RacineAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="fr" className={`${policeTitres.variable} ${policeTexte.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* Applique le mode sombre choisi sur le site avant l'affichage */}
        <script dangerouslySetInnerHTML={{ __html: scriptTheme }} />
      </head>
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
