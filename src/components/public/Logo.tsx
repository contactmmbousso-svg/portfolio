import Link from "next/link";
import { cn } from "@/lib/utils";

// Logo provisoire (REGLES_DESIGN.md, section 1) : « Mame Bousso. » en Bricolage
// Grotesque 800, point final orange. Sera remplacé par l'image du logo (Admin).
export function Logo({ nom, href, className }: { nom: string; href: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("font-heading text-xl font-extrabold tracking-tight text-current no-underline", className)}
    >
      {nom}
      <span className="text-primary">.</span>
    </Link>
  );
}
