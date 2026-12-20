import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Geist_Mono, Manrope } from "next/font/google";
import FluidStage from "./FluidStage";
import UnlockCard from "./UnlockCard";
import "./lumen.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--lm-font-sans", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--lm-font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Lumen — free AI SaaS website in Figma",
  description:
    "Seven pages, live shader backgrounds and a full design system. Follow, repost and get the Lumen Figma file free.",
  alternates: { canonical: "/lumen" },
  openGraph: {
    title: "Lumen — free AI SaaS website in Figma",
    description: "Seven pages, live shader backgrounds and a full design system, free in Figma.",
    url: "/lumen",
    images: [{ url: "/lumen/og.jpg", width: 1200, height: 630, alt: "Lumen AI SaaS website in Figma" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lumen — free AI SaaS website in Figma",
    description: "Seven pages, live shader backgrounds and a full design system, free in Figma.",
    images: ["/lumen/og.jpg"],
  },
};

const previews = [
  { src: "/lumen/hero.webp", label: "Hero", caption: "Live fluid-gradient shader, editable in Figma" },
  { src: "/lumen/how-it-works.webp", label: "How it works", caption: "Checklist stepper beside a code card" },
  { src: "/lumen/agents.webp", label: "Agents", caption: "Agent library with filter chips" },
  { src: "/lumen/pricing.webp", label: "Pricing", caption: "Three plans, comparison table and FAQ" },
];

const included = [
  "Home, Lab, Platform, Agents, Pricing, Sign up and Log in",
  "Components and variables, so a rebrand takes minutes",
  "Custom shaders, with still images for the Figma phone app",
  "Editable vector icons and illustrations",
];

const faqs = [
  {
    q: "Is it really free?",
    a: "Yes. No card, no trial. Follow, repost, tell me where to send it, and the file is yours to use in your own work.",
  },
  {
    q: "Why follow and repost?",
    a: "It helps the file reach more designers, and it's how you'll see the next free file. Nothing checks it. It runs on trust.",
  },
  {
    q: "What happens to my email?",
    a: "I send you the Figma link. If you tick the box, I also send new files and notes about once a month. Unsubscribe in one click.",
  },
];

export default function LumenPage() {
  return (
    <div className={`lm ${manrope.variable} ${geistMono.variable}`}>
      <header className="lm-top">
        <Link href="/" className="lm-brand" aria-label="Joseph Masonda, home">
          <span className="lm-ring" aria-hidden="true" />
          Joseph Masonda <span className="lm-brand-soft">/ Lumen</span>
        </Link>
        <span className="lm-caption">Free Figma file</span>
      </header>

      <main id="main-content">
        <FluidStage className="lm-hero">
          <div className="lm-hero-copy">
            <span className="lm-pill">
              <span aria-hidden="true">✦</span> Free Figma file
            </span>
            <h1>
              <span className="lm-soft">A full AI SaaS website,</span>
              <br />
              free in <strong>Figma</strong>
            </h1>
            <p className="lm-lede">
              Lumen is seven pages with live shader backgrounds and a complete design
              system. Follow me on X, repost the post, and tell me where to send it.
            </p>
            <ul className="lm-tags" aria-label="What you get">
              <li>7 pages</li>
              <li>Design system</li>
              <li>Live shaders</li>
            </ul>
            <figure className="lm-hero-shot">
              <Image
                src="/lumen/cover.webp"
                alt="Lumen website pages laid out in Figma"
                width={1200}
                height={675}
                priority
                sizes="(max-width: 900px) 92vw, 560px"
              />
            </figure>
          </div>
          <div className="lm-hero-card">
            <UnlockCard />
          </div>
        </FluidStage>

        <section className="lm-section" aria-labelledby="lm-inside">
          <div className="lm-head">
            <div>
              <span className="lm-pill lm-pill-dark">
                <span aria-hidden="true">✦</span> Inside the file
              </span>
              <h2 id="lm-inside">
                Every page,
                <br />
                <span className="lm-soft">built from one system.</span>
              </h2>
            </div>
            <ul className="lm-included">
              {included.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="lm-gallery">
            {previews.map((item) => (
              <figure key={item.src} className="lm-shot">
                <Image src={item.src} alt={`Lumen ${item.label} section`} width={1200} height={675} sizes="(max-width: 700px) 92vw, 540px" />
                <figcaption>
                  <strong>{item.label}</strong>
                  <span>{item.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="lm-section" aria-labelledby="lm-faq">
          <div className="lm-head">
            <div>
              <span className="lm-pill lm-pill-dark">
                <span aria-hidden="true">✦</span> Questions
              </span>
              <h2 id="lm-faq">
                Fair questions,
                <br />
                <span className="lm-soft">straight answers.</span>
              </h2>
            </div>
          </div>
          <div className="lm-faqs">
            {faqs.map((item) => (
              <article key={item.q} className="lm-faq">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="lm-foot">
        <span>
          Designed by <Link href="/">Joseph Masonda</Link>, Barons Digital, Dar es Salaam
        </span>
        <span className="lm-caption">© 2026</span>
      </footer>
    </div>
  );
}
