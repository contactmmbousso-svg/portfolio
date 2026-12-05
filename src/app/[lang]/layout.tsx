import type { Metadata } from "next";
import { Navigation } from "@/components/public/Navigation";
import { PiedDePage } from "@/components/public/PiedDePage";
import { StyleApparence } from "@/components/StyleApparence";
import { langueCourante } from "@/i18n/dictionnaires";
import { langues } from "@/i18n/config";
import { lireApparence, lireSeo } from "@/lib/data/contenu";
import { classesPolices } from "@/lib/polices";
import { scriptTheme } from "@/lib/theme";
import "../globals.css";

// Titre, description et image de partage du site : table `seo` (modifiable depuis l'Admin)
export async function generateMetadata(): Promise<Metadata> {
  const seo = await lireSeo(await langueCourante());
  return {
    title: seo.titre,
    description: seo.description,
    openGraph: { title: seo.titre, description: seo.description, images: seo.image ? [seo.image] : undefined },
    // Avec une image de partage : grande carte sur X (Twitter) et les réseaux qui lisent ces balises
    twitter: seo.image ? { card: "summary_large_image", title: seo.titre, description: seo.description, images: [seo.image] } : undefined,
  };
}

// Une version de chaque page est préparée pour chaque langue
export async function generateStaticParams() {
  return langues.map((lang) => ({ lang }));
}

export default async function RacinePublique({ children }: LayoutProps<"/[lang]">) {
  // Couleurs, polices et mode sombre choisis dans le module Admin « Apparence »
  const apparence = await lireApparence();
  return (
    <html
      lang={await langueCourante()}
      className={`${classesPolices(apparence)} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <StyleApparence couleurs={apparence} />
        {/* Applique le mode sombre choisi par le visiteur avant l'affichage (si le bouton est activé dans l'Admin) */}
        {apparence.mode_sombre_actif && <script dangerouslySetInnerHTML={{ __html: scriptTheme }} />}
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
