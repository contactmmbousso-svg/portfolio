// Outils serveur pour les images envoyées depuis l'Admin.

export type FormatImage = "image/jpeg" | "image/png" | "image/webp";

/** Reconnaît le vrai format d'un fichier à ses premiers octets (on ne croit pas seulement son nom ou son type annoncé). */
export function formatReel(octets: Uint8Array): FormatImage | null {
  const debut = (n: number) => Array.from(octets.slice(0, n)).join();
  if (debut(3) === [0xff, 0xd8, 0xff].join()) return "image/jpeg";
  if (debut(8) === [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].join()) return "image/png";
  const texte = new TextDecoder().decode(octets.slice(0, 12));
  if (texte.startsWith("RIFF") && texte.slice(8, 12) === "WEBP") return "image/webp";
  return null;
}

export const EXTENSIONS: Record<FormatImage, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
