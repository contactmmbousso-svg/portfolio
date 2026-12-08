import {
  AtSign,
  FileText,
  FolderKanban,
  Images,
  Inbox,
  Info,
  LayoutDashboard,
  Palette,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Type,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import textesAdmin from "@/i18n/dictionnaires/admin.json";

export type CleModule = keyof typeof textesAdmin.modules;
export type GroupeModule = keyof typeof textesAdmin.menu.groupes;

export type ModuleAdmin = {
  cle: CleModule;
  href: string;
  icone: LucideIcon;
  groupe: GroupeModule;
  /** Faux tant que le module n'est pas construit (étape 12) : il affiche alors une page « à venir ». */
  pret: boolean;
};

// Liste unique des modules de l'Admin (menu latéral, raccourcis du tableau de bord, pages « à venir »).
// Ordre = ordre du menu. Les adresses suivent REGLES_PROJET.md (section 2).
export const MODULES: ModuleAdmin[] = [
  { cle: "accueil", href: "/admin", icone: LayoutDashboard, groupe: "principal", pret: true },
  { cle: "messages", href: "/admin/messages", icone: Inbox, groupe: "principal", pret: true },
  { cle: "profil", href: "/admin/profil", icone: UserRound, groupe: "contenu", pret: true },
  { cle: "a-propos", href: "/admin/a-propos", icone: Info, groupe: "contenu", pret: true },
  { cle: "competences", href: "/admin/competences", icone: Sparkles, groupe: "contenu", pret: true },
  { cle: "projets", href: "/admin/projets", icone: FolderKanban, groupe: "contenu", pret: true },
  { cle: "creations", href: "/admin/creations", icone: Images, groupe: "contenu", pret: true },
  { cle: "experiences", href: "/admin/experiences", icone: Route, groupe: "contenu", pret: true },
  { cle: "contact", href: "/admin/contact", icone: AtSign, groupe: "contenu", pret: true },
  { cle: "cv", href: "/admin/cv", icone: FileText, groupe: "contenu", pret: true },
  { cle: "textes", href: "/admin/textes", icone: Type, groupe: "contenu", pret: true },
  { cle: "apparence", href: "/admin/apparence", icone: Palette, groupe: "reglages", pret: true },
  { cle: "seo", href: "/admin/seo", icone: Search, groupe: "reglages", pret: true },
  { cle: "securite", href: "/admin/securite", icone: ShieldCheck, groupe: "reglages", pret: true },
];

export const GROUPES: GroupeModule[] = ["principal", "contenu", "reglages"];

/** Module correspondant à une adresse (/admin/projets/… → Projets). */
export function moduleDeLAdresse(chemin: string) {
  return (
    MODULES.filter((m) => m.href !== "/admin").find((m) => chemin === m.href || chemin.startsWith(`${m.href}/`)) ??
    (chemin === "/admin" ? MODULES[0] : undefined)
  );
}
