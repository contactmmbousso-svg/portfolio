import { cn } from "@/lib/utils";

// Petite étiquette arrondie (technologies, catégories)
export function Pastille({ children, accent, className }: { children: React.ReactNode; accent?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-petit font-medium",
        accent ? "border-transparent bg-primary text-primary-foreground" : "bg-background text-foreground",
        className
      )}
    >
      {children}
    </span>
  );
}
