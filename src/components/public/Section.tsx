import { cn } from "@/lib/utils";

type Props = {
  id?: string;
  /** Petit sur-titre numéroté au-dessus du titre, ex. « 01 · À propos » */
  surTitre?: string;
  titre?: React.ReactNode;
  introduction?: React.ReactNode;
  /** Fond doux (crème) pour alterner les sections */
  fondDoux?: boolean;
  className?: string;
  children: React.ReactNode;
};

// Bloc de section : conteneur 1200 px + espacement vertical 64 px (mobile) / 96 px (ordinateur)
export function Section({ id, surTitre, titre, introduction, fondDoux, className, children }: Props) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-24 py-16 lg:py-24", fondDoux && "bg-muted", className)}
    >
      <div className="conteneur flex flex-col gap-12">
        {(surTitre || titre || introduction) && (
          <header className="flex flex-col gap-4">
            {surTitre && (
              <p className="flex items-center gap-2 text-petit font-medium uppercase tracking-widest text-muted-foreground">
                <span aria-hidden className="h-0.5 w-8 rounded-full bg-primary" />
                {surTitre}
              </p>
            )}
            {titre && <h2 className="max-w-3xl">{titre}</h2>}
            {introduction && <p className="texte-lisible text-muted-foreground">{introduction}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
