import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";

// Polices autorisées par REGLES_DESIGN.md (section 3)
const policeTitres = Bricolage_Grotesque({
  variable: "--font-titres",
  subsets: ["latin"],
  weight: ["600", "800"],
  display: "swap",
});

const policeTexte = DM_Sans({
  variable: "--font-texte",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

// Provisoire : le titre et la description viendront de la table `seo` (étape 9)
export const metadata: Metadata = {
  title: "Mame Bousso THIOUNE — Portfolio",
  description: "Chargée de projet & coordination · Référente Digital",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${policeTitres.variable} ${policeTexte.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
