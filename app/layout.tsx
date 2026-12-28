import type {Metadata} from "next";
import localFont from "next/font/local";
import {GreetingRevealProvider} from "@/components/greeting-reveal";
import {MotionProvider} from "@/components/motion-provider";
import {RouteHistoryProvider} from "@/components/route-history";
import {ViewportGlass} from "@/components/viewport-glass";
import {site} from "@/lib/site";
import "./globals.css";

const portfolioSans = localFont({
  src: "./fonts/portfolio-sans.woff2",
  variable: "--font-portfolio",
  weight: "100 900",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  icons: {
    icon: {url: site.favicon, type: "image/png"},
    apple: site.favicon,
  },
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    images: [
      {
        url: site.ogImage,
        width: 2400,
        height: 1260,
        alt: site.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
    images: [site.ogImage],
  },
};

export default function RootLayout({children}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${portfolioSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background text-ink">
        <MotionProvider>
          <GreetingRevealProvider>
            <RouteHistoryProvider>
              <ViewportGlass />
              {children}
            </RouteHistoryProvider>
          </GreetingRevealProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
