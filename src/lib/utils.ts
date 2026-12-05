import { createCn } from "cn/config"

// `cn` fusionne les classes Tailwind en supprimant les doublons.
// On lui apprend nos tailles de texte personnalisées (globals.css) : sans cela,
// il prend `text-corps` pour une COULEUR et efface la vraie couleur du texte.
// Règle : toujours importer `cn` depuis "@/lib/utils", jamais depuis "cn".
export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["h1", "h2", "h3", "corps", "petit", "etiquette"] }],
    },
  },
})
