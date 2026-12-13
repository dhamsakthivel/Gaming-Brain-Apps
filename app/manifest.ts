import type { MetadataRoute } from "next";
import { copy } from "@/content/copy";
import { theme } from "@/theme/default";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: copy.appName,
    short_name: "Vesper",
    description: copy.tagline,
    start_url: "/",
    display: "standalone",
    background_color: theme.color.bg,
    theme_color: theme.color.bg,
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
