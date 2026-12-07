import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { ImageProvider } from "@/context/ImageContext";
import Script from "next/script";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnalyticsTracker } from "@/components/shared/AnalyticsTracker";
import { IssueReportWidget } from "@/components/shared/IssueReportWidget";
import { AdsterraPopunder } from "@/components/ads/AdsterraPopunder";
import { AdsterraSocialBar } from "@/components/ads/AdsterraSocialBar";
import { ADSENSE_CLIENT_ID, ADSENSE_ENABLED } from "@/lib/ads-config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://imvora.sortstoolstack.in"),
  title: {
    default: "IMVORA – Free Online Image Compressor, Resizer & Converter",
    template: "%s | IMVORA",
  },
  description:
    "IMVORA offers free online image compression, resizing, cropping, JPG to PNG, PNG to JPG, WebP and AVIF conversion, background removal, passport photo creation and more.",
  keywords: [
    "IMVORA",
    "IMVORA Image Tools",
    "IMVORA Image Compressor",
    "Free Image Tools",
    "Online Image Compressor",
    "Image Resizer Online",
    "Image Converter",
    "Image Editing Tools",
    "compress image to 50KB",
    "compress image to 100KB",
    "JPG to PNG",
    "PNG to JPG",
    "WebP converter",
    "AVIF converter",
    "image to Base64",
    "background remover",
    "image watermark",
    "watermark remover",
    "passport photo maker",
  ],
  alternates: {
    canonical: "/",
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/imvora-icon.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "IMVORA — All Your Image Tools in One Place",
    description:
      "Compress, resize, convert, remove backgrounds, and create passport photos instantly. Free, secure, and private — 100% browser-side.",
    url: "https://imvora.sortstoolstack.in",
    siteName: "IMVORA",
    locale: "en_US",
    type: "website",
    images: ["/imvora-icon.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "IMVORA — Free Online Image Tools",
    description:
      "Compress, resize, convert, remove backgrounds, and make passport photos privately in your browser.",
    images: ["/imvora-icon.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <ThemeProvider>
          <ImageProvider>
            <AnalyticsTracker />
            <Header />
            <main className="flex-1">{children}</main>
            <IssueReportWidget />
            <Footer />
          </ImageProvider>
        </ThemeProvider>
        {ADSENSE_ENABLED && ADSENSE_CLIENT_ID && (
          <Script
            id="google-adsense"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
            crossOrigin="anonymous"
          />
        )}
        <AdsterraPopunder />
        <AdsterraSocialBar />
      </body>
    </html>
  );
}
