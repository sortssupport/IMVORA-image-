import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";

const POPULAR_LINKS = [
  { href: "/image-compressor", label: "Image Compressor" },
  { href: "/image-resizer", label: "Image Resizer" },
  { href: "/image-cropper", label: "Image Cropper" },
  { href: "/watermark-remover", label: "Watermark Remover" },
  { href: "/background-remover", label: "Background Remover" },
  { href: "/passport-photo-maker", label: "Passport Photo Maker" },
];

const CONVERTER_LINKS = [
  { href: "/jpg-to-png", label: "JPG to PNG" },
  { href: "/png-to-jpg", label: "PNG to JPG" },
  { href: "/webp-converter", label: "WebP Converter" },
  { href: "/avif-converter", label: "AVIF Converter" },
  { href: "/image-to-base64", label: "Image to Base64" },
  { href: "/image-watermark", label: "Image Watermark" },
];

const COMPANY_LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms and Conditions" },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-slate-50 dark:bg-[#080B22]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/sorts-logo.png" alt="IMVORA" className="h-14 w-14 object-contain" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/imvora-wordmark.png"
                alt="IMVORA"
                className="h-10 sm:h-11 w-auto object-contain"
              />
            </Link>

            <p className="text-sm text-slate-600 dark:text-[#AAB4D0] max-w-sm leading-relaxed">
              Fast, private image tools that run directly in your browser. Compress, convert, crop,
              and clean photos with zero server uploads.
            </p>

            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white dark:bg-[#0D122B] px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-[#12D9F5]">
              <ShieldCheck className="h-4 w-4 text-[#12D9F5]" />
              100% Browser-Side • Private by Design
            </div>
          </div>

          {/* Popular Tools */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-[#F8FAFC] mb-4">
              Popular Tools
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-[#AAB4D0]">
              {POPULAR_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[#7828F5] dark:hover:text-[#12D9F5] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Converters & Utilities */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-[#F8FAFC] mb-4">
              Converters &amp; Utilities
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-[#AAB4D0]">
              {CONVERTER_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[#7828F5] dark:hover:text-[#12D9F5] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company & Support */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-[#F8FAFC] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-[#AAB4D0]">
              {COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-[#7828F5] dark:hover:text-[#12D9F5] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <a
              href="mailto:support@imvora.tools"
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#12D9F5] hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              support@imvora.tools
            </a>
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-[#AAB4D0]/75">
          <p>© 2026 IMVORA — SORTS ToolStack™. All rights reserved.</p>
          <p>Client-side processing • No uploads • No accounts</p>
        </div>
      </div>
    </footer>
  );
}
