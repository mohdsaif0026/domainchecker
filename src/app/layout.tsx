import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Grotesk, Unbounded } from "next/font/google";
import "./globals.css";

const display = Unbounded({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["700", "800", "900"],
  display: "swap",
  preload: true,
});

const body = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

const SITE = {
  title: "CSDomain — Find Your Next Domain",
  description:
    "Search, scan and verify real-time domain availability. Smart domain generation, brand scores and verified RDAP availability for 17+ extensions.",
  url: "https://csdomain.example",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: "%s · CSDomain",
  },
  description: SITE.description,
  keywords: [
    "domain search",
    "domain availability",
    "domain checker",
    "brand name generator",
    "domain ideas",
    "buy domain",
    ".com",
    ".in",
    ".ai",
    "startup name",
  ],
  authors: [{ name: "CSDomain" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    siteName: "CSDomain",
    title: "THE DOMAIN YOU DIDN'T KNOW WAS AVAILABLE.",
    description: SITE.description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "CSDomain — find your next domain",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="font-body antialiased">
        <div className="noise-overlay" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}