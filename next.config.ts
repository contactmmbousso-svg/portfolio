import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Sécurité (étape 13) : ne pas annoncer la technologie utilisée…
  poweredByHeader: false,
  // … et donner au navigateur des consignes de protection pour toutes les pages
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Aucun autre site ne peut afficher nos pages dans un cadre (protection contre le « clickjacking »),
          // pas de plugins (<object>), formulaires envoyés seulement vers notre site
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
          { key: "X-Frame-Options", value: "DENY" }, // même consigne, pour les anciens navigateurs
          { key: "X-Content-Type-Options", value: "nosniff" }, // le navigateur ne « devine » jamais le type d'un fichier
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, // les autres sites ne voient pas l'adresse complète d'origine
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }, // HTTPS obligatoire (ignoré en local)
        ],
      },
    ];
  },
  // Images stockées dans Supabase Storage (bucket public « images »)
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
