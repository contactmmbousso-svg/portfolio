import type { ReactNode } from "react";

// En-tête commun des pages de l'Admin : petit sur-titre orange, grand titre, phrase d'explication.
export function EnTeteAdmin({ surTitre, titre, children }: { surTitre: string; titre: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3">
      <p className="text-petit font-medium uppercase tracking-widest text-lien">{surTitre}</p>
      <h1 className="text-h2">{titre}</h1>
      {children && <div className="texte-lisible text-muted-foreground">{children}</div>}
    </header>
  );
}
