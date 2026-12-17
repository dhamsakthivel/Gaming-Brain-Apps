import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { Providers } from "@/components/Providers";
import { copy } from "@/content/copy";
import { theme, themeCssVars } from "@/theme/default";
import "./globals.css";

const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: copy.appName,
  description: copy.tagline,
  applicationName: copy.appName,
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: { capable: true, title: copy.appName, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: theme.color.bg,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={sans.variable} style={themeCssVars() as CSSProperties}>
      <body>
        <div className="starfield" aria-hidden="true">
          <div className="starfield-far" />
          <div className="starfield-near" />
        </div>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
