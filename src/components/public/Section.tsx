import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  /** Petit sur-titre au-dessus du titre, ex. « 01 · À propos » */
  surTitre?: string;
  titre?: React.ReactNode;
  introduction?: React.ReactNode;
  /** Fond blanc (par défaut) ou, ponctuellement, bande pleine orange (texte encre) */
  fond?: "blanc" | "orange";
  className?: string;
  children: React.ReactNode;
};

// Bloc de section : conteneur 1200 px + espacement vertical 64 px (mobile) / 96 px (ordinateur).
// Règle de couleurs : fonds blancs ; l'orange en bande pleine reste ponctuel.
export function Section({ id, surTitre, titre, introduction, fond = "blanc", className, children }: Props) {
  const orange = fond === "orange";
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 py-16 lg:py-24",
        orange ? "bg-primary text-primary-foreground" : "bg-background",
        className
      )}
    >
      <div className="conteneur flex flex-col gap-12">
        {(surTitre || titre || introduction) && (
          <header className="apparition-defilement flex flex-col gap-4">
            {surTitre && (
              <p
                className={cn(
                  "flex items-center gap-2 text-petit font-medium uppercase tracking-widest",
                  orange ? "text-primary-foreground" : "text-muted-foreground"
                )}
              >
                <span aria-hidden className={cn("h-0.5 w-8 rounded-full", orange ? "bg-primary-foreground" : "bg-primary")} />
                {surTitre}
              </p>
            )}
            {titre && <h2 className="max-w-3xl">{titre}</h2>}
            {introduction && (
              <p className={cn("texte-lisible", orange ? "text-primary-foreground" : "text-muted-foreground")}>
                {introduction}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
