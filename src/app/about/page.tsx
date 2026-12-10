import type { ReactNode } from "react";
import type { Metadata } from "next";
import { openGraphFor } from "@/lib/seo";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { AdSlot } from "@/components/ads/AdSlot";

const TITLE = "About Us";
const DESCRIPTION =
  "SORTS ToolStack makes technology, knowledge and digital tools easy for everyone. Meet IMVORA and our other free platforms for students, teachers and developers.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: "/about",
  },
  openGraph: openGraphFor("/about", `${TITLE} | IMVORA`, DESCRIPTION),
};

const PLATFORMS = [
  {
    name: "DevTools",
    url: "https://devtools.sortstoolstack.in/",
    text: "Developer-focused tools that simplify coding, development, and technical tasks.",
  },
  {
    name: "IMVORA",
    url: "https://imvora.sortstoolstack.in/",
    text: "Simple and accessible image editing, conversion, and image-processing tools.",
  },
  {
    name: "NUMIX",
    url: "https://numix.sortstoolstack.in/",
    text: "Everyday calculators and converters designed to make calculations quick and easy.",
  },
  {
    name: "PAGEOX",
    url: "https://pageox.sortstoolstack.in/",
    text: "Digital document and PDF tools to simplify everyday document-related tasks.",
  },
  {
    name: "PLAGIX",
    url: "https://plagix.sortstoolstack.in/",
    text: "Tools designed to support plagiarism checking and originality-related workflows.",
  },
  {
    name: "PULSEGRID",
    url: "https://pulsegrid.sortstoolstack.in/",
    text: "A dedicated platform for useful digital tools and productivity solutions.",
  },
  {
    name: "SORTS ToolStack",
    url: "https://sortstoolstack.in/",
    text: "Our main platform that brings our digital tools and services together.",
  },
];

const MISSION = [
  "Make learning and knowledge easier to access.",
  "Help students and teachers with practical digital tools.",
  "Simplify everyday tasks through technology.",
  "Create user-friendly applications that anyone can understand.",
  "Encourage digital learning, creativity, and productivity.",
  "Continuously improve our platforms based on user feedback.",
];

const COMMITMENTS: { title: string; text: ReactNode }[] = [
  {
    title: "Free and Accessible Tools",
    text: "We aim to make our tools available without charging users for basic access. We want everyone to benefit from useful technology without unnecessary financial barriers.",
  },
  {
    title: "Privacy and Data Protection",
    text: (
      <>
        We respect your privacy. We aim to minimize data collection and protect user information.
        Where tools support browser-based processing, files are processed locally without requiring
        uploads to our servers. Please refer to our{" "}
        <Link href="/privacy" className="font-semibold underline text-[#7828F5] dark:text-[#12D9F5]">
          Privacy Policy
        </Link>{" "}
        for individual tool details.
      </>
    ),
  },
  {
    title: "User-Friendly Experience",
    text: "Our platforms are designed with simplicity in mind. We focus on clean interfaces, easy navigation, and straightforward functionality.",
  },
  {
    title: "Continuous Improvement",
    text: "We regularly work to improve our applications, fix technical issues, introduce useful features, and make the overall experience better.",
  },
];

const h2 = "text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white";
const body = "text-base text-slate-600 dark:text-zinc-400 leading-relaxed";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        About Us
      </h1>

      <section className="mt-8 space-y-4">
        <h2 className={h2}>Welcome to SORTS ToolStack</h2>
        <p className="text-lg font-semibold text-slate-800 dark:text-zinc-200">
          SORTS ToolStack – Making Technology, Knowledge, and Digital Tools Easy for Everyone.
        </p>
        <p className={body}>
          SORTS ToolStack is a growing digital platform dedicated to making everyday technology
          easier, more accessible, and more useful for everyone.
        </p>
        <p className={body}>
          Our primary focus is on students, teachers, educators, developers, and everyday users. We
          aim to provide simple, reliable, and user-friendly digital tools that help people learn new
          skills, improve productivity, solve everyday problems, and explore new possibilities.
        </p>
        <p className={body}>
          We believe that technology should be easy to access and simple to use, without unnecessary
          complexity or barriers.
        </p>
      </section>

      <section className="mt-12 space-y-4">
        <h2 className={h2}>Our Platforms</h2>
        <p className={body}>
          SORTS ToolStack brings together seven dedicated platforms, each designed to serve different
          digital needs.
        </p>
        <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PLATFORMS.map((p, i) => (
            <li
              key={p.name}
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                {i + 1}. {p.name}
                {p.name === "IMVORA" && (
                  <span className="ml-2 rounded-full bg-[#7828F5]/10 px-2 py-0.5 text-[11px] font-semibold text-[#7828F5] dark:text-[#12D9F5]">
                    You are here
                  </span>
                )}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">{p.text}</p>
              <a
                href={p.url}
                target={p.name === "IMVORA" ? undefined : "_blank"}
                rel={p.name === "IMVORA" ? undefined : "noopener"}
                className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-[#7828F5] dark:text-[#12D9F5] hover:underline break-all"
              >
                {p.url.replace(/^https:\/\//, "").replace(/\/$/, "")}
                {p.name !== "IMVORA" && <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 space-y-4">
        <h2 className={h2}>Our Mission</h2>
        <p className={body}>
          Our mission is to make useful digital technology accessible to everyone, especially
          students and teachers.
        </p>
        <p className={body}>We aim to:</p>
        <ul className={`${body} list-disc space-y-1.5 pl-6`}>
          {MISSION.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      <section className="mt-12 space-y-4">
        <h2 className={h2}>Our Commitment to Users</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {COMMITMENTS.map((c, i) => (
            <div
              key={c.title}
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-zinc-100">
                {i + 1}. {c.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 space-y-4">
        <h2 className={h2}>Our Vision</h2>
        <p className={body}>
          We envision a future where students, teachers, developers, and everyday users can access
          useful digital tools in one convenient ecosystem.
        </p>
        <p className={body}>SORTS ToolStack is built with a simple belief:</p>
        <blockquote className="rounded-2xl border-l-4 border-[#7828F5] bg-[#7828F5]/5 px-5 py-4 text-base font-semibold text-slate-800 dark:text-zinc-100">
          Technology should make life easier, knowledge should be accessible, and useful tools should
          be available to everyone.
        </blockquote>
        <p className={body}>Thank you for being part of SORTS ToolStack.</p>
      </section>

      <div className="mt-10">
        <Link
          href="/#all-tools"
          className="inline-flex items-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors"
        >
          Explore All Tools
        </Link>
      </div>

      <AdSlot slotKey="ABOUT_PAGE" />
    </div>
  );
}
