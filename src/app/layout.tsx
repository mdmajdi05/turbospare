import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-sans/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/nav/Navbar";
import { Footer } from "@/components/Footer";
import { QuoteDialog } from "@/components/QuoteDialog";
import { getCategories } from "@/lib/catalog";
import { ADDRESS_LINE, SITE } from "@/lib/site";
import { GoogleTagManager } from "@next/third-parties/google";
import { Phone, MapPin, Mail } from "lucide-react";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Turbospare | Aircraft & Turbine Spare Parts Supplier", template: "%s" },
  description: SITE.tagline,
  applicationName: SITE.name,
  formatDetection: { telephone: false },
  verification: {
    google: "pAjiYSeaUxp30cZ2SyOTfq8fxlKSsL_PSYDPCojV-aU",
    other: { "msvalidate.01": "49F1D9786DD0EE7E989DEA3F617D7A53" }
  },

};
export const viewport: Viewport = { themeColor: "#FFFBF7", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const cats = getCategories().map((c) => ({ slug: c.slug, name: c.name, icon: c.icon, partCount: c.partCount }));
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <GoogleTagManager gtmId="GTM-5RJF58VW" />

      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* The no-page-custom-font rule targets pages/_document; this App Router layout loads the font globally. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-white focus:px-4 focus:py-3 focus:font-semibold">Skip to main content</a>
          <div className="border-b border-line bg-white text-[0.82rem] font-medium text-ink-700">
            <address className="wrap flex flex-col items-center gap-x-8 gap-y-1.5 py-2.5 not-italic sm:flex-row sm:flex-wrap sm:justify-between">
              <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5">
                <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 transition-colors hover:text-leaf-700">
                  <Mail className="size-4 text-leaf-700" aria-hidden />
                  <span className="break-all">{SITE.email}</span>
                </a>
                <a href={`tel:${SITE.phoneHref}`} className="inline-flex items-center gap-2 transition-colors hover:text-leaf-700">
                  <Phone className="size-4 text-leaf-700" aria-hidden />
                  {SITE.phone}
                </a>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_LINE)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-2 text-center transition-colors hover:text-leaf-700 sm:items-center sm:text-left"
              >
                <MapPin className="mt-0.5 size-4 shrink-0 text-leaf-700 sm:mt-0" aria-hidden />
                {ADDRESS_LINE}
              </a>
            </address>
          </div>
          <Navbar />
          <main id="main">{children}</main>
          <Footer categories={cats} />
          <QuoteDialog />
        </Providers>
      </body>
    </html>
  );
}
