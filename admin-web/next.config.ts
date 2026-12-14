import type { NextConfig } from "next";

// EXPORT=1 genera una versión estática (carpeta out/) solo para la vista previa del diseño.
const isExport = process.env.EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isExport
    ? { output: "export" as const, images: { unoptimized: true } }
    : {
        cacheComponents: true,
        partialPrefetching: true,
        images: {
          remotePatterns: [
            { protocol: "https", hostname: "*.supabase.co" },
          ],
        },
      }),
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
