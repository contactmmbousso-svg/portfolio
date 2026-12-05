import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Navigation } from "@/components/public/Navigation";
import { PiedDePage } from "@/components/public/PiedDePage";
import { langueCourante } from "@/i18n/dictionnaires";
import { langues } from "@/i18n/config";
import { lireSeo } from "@/lib/data/contenu";
import { scriptTheme } from "@/lib/theme";
import "../globals.css";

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

// Titre, description et image de partage du site : table `seo` (modifiable depuis l'Admin)
export async function generateMetadata(): Promise<Metadata> {
  const seo = await lireSeo(await langueCourante());
  return {
    title: seo.titre,
    description: seo.description,
    openGraph: { title: seo.titre, description: seo.description, images: seo.image ? [seo.image] : undefined },
  };
}

// Une version de chaque page est préparée pour chaque langue
export async function generateStaticParams() {
  return langues.map((lang) => ({ lang }));
}

export default async function RacinePublique({ children }: LayoutProps<"/[lang]">) {
  return (
    <html
      lang={await langueCourante()}
      className={`${policeTitres.variable} ${policeTexte.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        {/* Applique le mode sombre choisi par le visiteur avant l'affichage */}
        <script dangerouslySetInnerHTML={{ __html: scriptTheme }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Navigation />
        {/* Décalage pour la barre de navigation fixe (64 px mobile, 80 px ordinateur) */}
        <main id="contenu" className="flex-1 pt-16 lg:pt-20">
          {children}
        </main>
        <PiedDePage />
      </body>
    </html>
  );
}
