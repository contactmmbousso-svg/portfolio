import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// Boutons personnalisés selon REGLES_DESIGN.md (section 5) :
// - forme pilule, hauteur 48 px pour les boutons d'action ;
// - survol : légère montée (−2 px) ; clic : 98 % ; désactivé : opacité 50 % ;
// - focus clavier : anneau orange 2 px (défini globalement dans globals.css).
// Boutons « vivants » (principal et secondaire, validés le 2026-12-15, inspiration Blackbuur) :
// au survol, un cercle se remplit depuis l'endroit où la souris est entrée (--x / --y, posés par
// SourisBoutons.tsx ; sinon depuis le centre) et le libellé sort par le haut puis revient par le bas.
const VIVANT =
  "relative isolate overflow-hidden before:pointer-events-none before:absolute before:top-[var(--y,50%)] before:left-[var(--x,50%)] before:-z-10 before:size-3 before:-translate-1/2 before:scale-0 before:rounded-full before:transition-transform before:duration-500 before:ease-out hover:before:scale-[60]"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[transform,background-color,border-color,color] duration-200 outline-none select-none hover:-translate-y-0.5 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Principal : fond orange, texte encre (jamais de blanc sur l'orange)
        default: `${VIVANT} bg-primary text-primary-foreground before:bg-[color-mix(in_srgb,var(--primary),var(--encre)_14%)]`,
        // Secondaire : contour 2 px orange, texte orange foncé, rempli d'orange au survol
        outline: `${VIVANT} border-2 border-primary bg-transparent text-lien before:bg-primary hover:text-primary-foreground`,
        // Plein encre : réservé à l'espace Admin (interdit en aplat sur le site public)
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--secondary),var(--primary)_15%)]",
        // Bouton icône discret (navigation : langue, thème, menu)
        ghost:
          "text-foreground hover:translate-y-0 hover:bg-muted aria-expanded:bg-muted",
        destructive:
          "bg-destructive text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--destructive),var(--encre)_15%)] dark:text-fond-clair",
        // Texte : souligné orange foncé, avec flèche
        link: "rounded-none px-0 text-lien underline decoration-2 underline-offset-4 hover:translate-y-0 hover:decoration-primary",
      },
      size: {
        default: "h-12 px-6 text-corps",
        sm: "h-10 px-4 text-petit",
        lg: "h-14 px-8 text-corps",
        icon: "size-12",
        "icon-sm": "size-10",
      },
    },
    compoundVariants: [{ variant: "link", className: "h-auto px-0" }],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

// Libellé animé des boutons vivants (voir VIVANT)
function Libelle({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 group-hover/button:animate-[relancer-libelle_0.55s_cubic-bezier(0.2,0.9,0.3,1)]">
      {children}
    </span>
  )
}

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  // Boutons vivants : on enveloppe le libellé (avec asChild, celui du lien reçu)
  let contenu = children
  if (variant === "default" || variant === "outline") {
    if (asChild && React.isValidElement<{ children?: React.ReactNode }>(children)) {
      contenu = React.cloneElement(children, undefined, <Libelle>{children.props.children}</Libelle>)
    } else if (!asChild) {
      contenu = <Libelle>{children}</Libelle>
    }
  }

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {contenu}
    </Comp>
  )
}

export { Button, buttonVariants }
