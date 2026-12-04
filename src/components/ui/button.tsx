import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

// Boutons personnalisés selon REGLES_DESIGN.md (section 5) :
// - forme pilule, hauteur 48 px pour les boutons d'action ;
// - survol : légère montée (−2 px) ; clic : 98 % ; désactivé : opacité 50 % ;
// - focus clavier : anneau orange 2 px (défini globalement dans globals.css).
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-[transform,background-color,border-color,color] duration-200 outline-none select-none hover:-translate-y-0.5 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Principal : fond orange, texte encre (jamais de blanc sur l'orange)
        default:
          "bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary),var(--encre)_12%)]",
        // Secondaire : contour 2 px orange, texte orange foncé, rempli d'orange au survol
        outline:
          "border-2 border-primary bg-transparent text-lien hover:bg-primary hover:text-primary-foreground",
        // Plein encre : réservé à l'espace Admin (interdit en aplat sur le site public)
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--secondary),var(--primary)_15%)]",
        // Bouton icône discret (navigation : langue, thème, menu)
        ghost:
          "text-foreground hover:translate-y-0 hover:bg-muted aria-expanded:bg-muted",
        destructive:
          "bg-destructive text-secondary-foreground hover:bg-[color-mix(in_srgb,var(--destructive),var(--encre)_15%)] dark:text-foreground",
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

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
