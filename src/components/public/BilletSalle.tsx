"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type MouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// Durée de la coupure du billet avant d'entrer dans la salle (lente, pour bien la voir)
const DUREE_COUPURE = 1400;

// Billet de cinéma de l'accueil (section Parcours) : un seul clic. Le talon se coupe lentement
// le long des pointillés et tombe, puis on entre dans la salle (où les rideaux s'ouvrent).
// Ctrl / Cmd + clic (nouvel onglet) et « réduire les animations » : on entre tout de suite, sans coupure.
export function BilletSalle({ href, label, principal, talon }: { href: string; label: string; principal: ReactNode; talon: ReactNode }) {
  const router = useRouter();
  const [coupe, setCoupe] = useState(false);

  const entrer = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (coupe) return;
    setCoupe(true);
    setTimeout(() => router.push(href), DUREE_COUPURE);
  };

  return (
    <Link
      href={href}
      aria-label={label}
      onClick={entrer}
      className={cn(
        "group relative flex w-full max-w-3xl -rotate-2 flex-col text-left text-foreground no-underline drop-shadow-[0_24px_30px_color-mix(in_srgb,var(--encre),transparent_65%)] transition-transform duration-300 sm:flex-row",
        coupe ? "animer-secousse-billet" : "hover:-translate-y-1 hover:rotate-0",
      )}
    >
      {/* Partie principale du billet */}
      <div className="flex flex-1 flex-col gap-4 rounded-t-3xl bg-background p-6 sm:rounded-l-3xl sm:rounded-tr-none sm:p-8">
        {principal}
      </div>

      {/* Talon (avec la ligne de coupe en pointillés et les deux encoches) : il se détache au clic */}
      <div
        className={cn(
          "relative origin-top-left rounded-b-3xl bg-background sm:rounded-r-3xl sm:rounded-bl-none",
          coupe && "animer-coupure-talon",
        )}
      >
        <div
          aria-hidden
          className="absolute inset-x-6 top-0 border-t-2 border-dashed sm:inset-x-auto sm:inset-y-6 sm:left-0 sm:border-t-0 sm:border-l-2"
        />
        <span aria-hidden className="absolute -top-4 -left-4 hidden size-8 rounded-full bg-primary sm:block" />
        <span aria-hidden className="absolute -bottom-4 -left-4 hidden size-8 rounded-full bg-primary sm:block" />
        <div className="flex items-center justify-center gap-4 p-6 sm:h-full sm:w-48 sm:flex-col sm:p-8">{talon}</div>
      </div>
    </Link>
  );
}
