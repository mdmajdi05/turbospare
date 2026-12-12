import type { Metadata, Viewport } from "next";
import Script from "next/script";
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
import { SITE } from "@/lib/site";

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
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* The no-page-custom-font rule targets pages/_document; this App Router layout loads the font globally. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body suppressHydrationWarning>
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-5RJF58VW');`}
        </Script>
        <Providers>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-white focus:px-4 focus:py-3 focus:font-semibold">Skip to main content</a>
          <Navbar />
          <main id="main">{children}</main>
          <Footer categories={cats} />
          <QuoteDialog />
        </Providers>
      </body>
    </html>
  );
}
