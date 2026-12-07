import { Analytics } from "@vercel/analytics/next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import type { Viewport } from "next";
import "./globals.css";
import "./brand-v2.css";
import "./adaptive-video.css";
import "./brand-v4.css";
import "./homepage-v5.css";
import "./homepage-v6.css";
import "./pilot-thumbnails.css";
import "./pilot-thumbnails-premium.css";
import "./homepage-v6-3.css";
import "./pilot-feature-editorial.css";
import "./observations-editorial.css";
import "./reflexions-editorial.css";
import "./observations-page-v2.css";
import "./homepage-premium.css";
import "./studio-live.css";
import "./studio-workspace.css";
import "./studio-universe.css";
const display = localFont({
  src: "../node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-italic.woff2",
  variable: "--font-display",
  display: "swap",
});
const sans = localFont({
  src: [
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-400-normal.woff2",
      weight: "400",
    },
    {
      path: "../node_modules/@fontsource/inter/files/inter-latin-600-normal.woff2",
      weight: "600",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});
export const viewport: Viewport = {
  themeColor: "#0A0A0A",
  colorScheme: "dark",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lang =
    (await headers()).get("x-site-locale") === "en" ? "en-CA" : "fr-CA";
  return (
    <html
      lang={lang}
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable}`}
    >
      <body>{children}<Analytics /></body>
    </html>
  );
}
