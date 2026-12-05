import type { Metadata } from "next";
import { StyleApparence } from "@/components/StyleApparence";
import textes from "@/i18n/dictionnaires/admin.json";
import { lireApparence } from "@/lib/data/contenu";
import { classesPolices } from "@/lib/polices";
import { scriptTheme } from "@/lib/theme";
import "../globals.css";

// L'espace Admin ne doit jamais apparaître dans Google
export const metadata: Metadata = {
  title: textes.titreOnglet,
  robots: { index: false, follow: false },
};

// Racine de l'espace Admin (séparée du site public, qui vit dans src/app/[lang]). Interface en français.
// Mêmes couleurs et polices que le site public (module « Apparence ») : l'Admin reste cohérent.
export default async function RacineAdmin({ children }: LayoutProps<"/admin">) {
  const apparence = await lireApparence();
  return (
    <html lang="fr" className={`${classesPolices(apparence)} h-full antialiased`} suppressHydrationWarning>
      <head>
        <StyleApparence couleurs={apparence} />
        {/* Applique le mode sombre choisi sur le site avant l'affichage */}
        <script dangerouslySetInnerHTML={{ __html: scriptTheme }} />
      </head>
      <body className="min-h-full bg-background text-foreground">{children}</body>
    </html>
  );
}
