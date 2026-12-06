import type { NextConfig } from "next";
import { registry } from "./lib/registry";

const nextConfig: NextConfig = {
  /* Renamed components keep their old docs urls working; a retired one
     goes to the full list.                                           */
  async redirects() {
    return [
      ...registry.flatMap((e) =>
        (e.aliases ?? []).map((old) => ({
          source: `/docs/components/${old}`,
          destination: `/docs/components/${e.slug}`,
          permanent: true,
        })),
      ),
      { source: "/docs/components/reading-time", destination: "/docs/components", permanent: true },
    ];
  },
};

export default nextConfig;
