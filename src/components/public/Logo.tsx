import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

// Logo (REGLES_DESIGN.md, section 1) : l'image envoyée dans le module Admin « Apparence » ;
// à défaut, « Mame Bousso. » en police des titres, point final orange.
export function Logo({ nom, href, image, className }: { nom: string; href: string; image?: string; className?: string }) {
  if (image) {
    return (
      <Link href={href} className="inline-flex shrink-0 no-underline">
        <Image src={image} alt={nom} width={200} height={48} className={cn("h-10 w-auto max-w-48 object-contain", className)} />
      </Link>
    );
  }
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
