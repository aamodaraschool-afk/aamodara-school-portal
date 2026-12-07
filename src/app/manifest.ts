import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Aamodara Dainik Aayojan - ANU Education",
    short_name: "Dainik Aayojan",
    description:
      "દૈનિક તાસવાર આયોજન (ધોરણ ૬ થી ૮ ગણિત-વિજ્ઞાન) - શ્રી આમોદરા પ્રાથમિક શાળા",
    start_url: "/dainik-aayojan",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#1d4ed8",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
