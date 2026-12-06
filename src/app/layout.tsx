import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { ImageProvider } from "@/context/ImageContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AdSlot } from "@/components/ads/AdSlot";
import { AnalyticsTracker } from "@/components/shared/AnalyticsTracker";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "IMVORA — Free, Private, Browser-Side Image Tools",
    template: "%s | IMVORA",
  },
  description:
    "Compress, resize, crop, convert, watermark, and edit images instantly in your browser. 100% client-side processing with zero uploads, no account required, and complete privacy.",
  keywords: [
    "image compressor",
    "image resizer",
    "image cropper",
    "jpg to png",
    "png to jpg",
    "webp converter",
    "avif converter",
    "image to base64",
    "background remover",
    "image watermark",
    "passport photo maker",
    "privacy-first image tools",
  ],
  openGraph: {
    title: "IMVORA — All Your Image Tools in One Place",
    description:
      "Compress, resize, convert and edit images instantly. Free, secure and private — 100% browser-side.",
    type: "website",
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
            <div className="px-4 sm:px-6 lg:px-8">
              <AdSlot placement="header" />
            </div>
            <main className="flex-1">{children}</main>
            <div className="px-4 sm:px-6 lg:px-8">
              <AdSlot placement="footer" />
            </div>
            <Footer />
          </ImageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
