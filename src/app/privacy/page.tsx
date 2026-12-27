import type { Metadata } from "next";
import { openGraphFor } from "@/lib/seo";
import { ShieldCheck } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";

const TITLE = "Privacy Policy";
const DESCRIPTION =
  "How IMVORA handles your data: images are processed in your browser and never uploaded or stored. Learn about cookies, advertising and your choices.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/privacy",
  },
  openGraph: openGraphFor("/privacy", `${TITLE} | IMVORA`, DESCRIPTION),
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 space-y-6">
      <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        <ShieldCheck className="h-4 w-4" />
        Zero-Upload Guarantee
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        Privacy Policy
      </h1>

      <div className="space-y-5 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-zinc-400">
        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
            1. No Image Uploads or Server Storage
          </h2>
          <p>
            All image processing operations on IMVORA—including compression, resizing,
            cropping, format conversion, Base64 encoding, background removal, watermarking, and
            passport photo framing—execute strictly inside your web browser. Your images are never
            transmitted to, stored on, or inspected by any remote server. The same applies to what
            you type into the QR code, barcode, password, random number, name picker and lorem ipsum
            tools.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
            2. No Accounts or Personal Data Collection
          </h2>
          <p>
            IMVORA does not require user registration, login credentials, or email
            addresses. We do not maintain a user database or store personal profiles.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
            3. Local Browser Preferences
          </h2>
          <p>
            IMVORA itself only uses your browser&apos;s <code className="font-mono text-xs">localStorage</code>{" "}
            to remember your light or dark theme preference (<code className="font-mono text-xs">sorts-theme</code>).
            Uploaded images are held solely in temporary in-memory object URLs and are released
            automatically when you clear them or close the tab.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-zinc-100 mb-2">
            4. Advertising &amp; Third-Party Cookies
          </h2>
          <p>
            IMVORA is free to use and supported by advertising. Our pages load Google AdSense.
            Google and other third-party vendors may use cookies, similar technologies and your IP
            address to serve and measure ads, including ads based on your earlier visits to this and
            other websites. IMVORA does not pass your images or the text you enter to advertisers.
          </p>
          <p className="mt-3">
            You can turn off personalised ads in{" "}
            <a
              href="https://adssettings.google.com/"
              target="_blank"
              rel="noopener"
              className="underline font-semibold"
            >
              Google Ads Settings
            </a>
            , read{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener"
              className="underline font-semibold"
            >
              how Google uses information from sites that use its services
            </a>
            , or block and delete cookies in your browser settings. The tools keep working without
            them.
          </p>
        </section>
      </div>

      <AdSlot slotKey="PRIVACY_PAGE" />
    </div>
  );
}

