import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, FileText, Package, Sparkles, Store, Truck } from "lucide-react";

import { Eyebrow, Logo } from "@/components/storva/brand";
import { FeatureCarousel } from "@/components/storva/feature-carousel";
import { PricingSection } from "@/components/storva/pricing";
import { DashboardMock } from "@/components/storva/mockups";
import { Reveal } from "@/components/storva/reveal";
import { SiteFooter } from "@/components/storva/site-footer";
import { SiteHeader } from "@/components/storva/site-header";
import { StoreShowcase } from "@/components/storva/store-showcase";
import landingCss from "../landing.css?url";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "STORVA · Launch and run your online store" },
      {
        name: "description",
        content:
          "STORVA helps small businesses launch a branded online store, manage products and orders, and sell with AI-assisted listings, checkout and shipping tools.",
      },
      { property: "og:title", content: "STORVA · Launch and run your online store" },
      {
        property: "og:description",
        content:
          "STORVA helps small businesses launch a branded online store, manage products and orders, and sell with AI-assisted listings, checkout and shipping tools.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    // The home page has its own design system (landing.css); __root skips the app stylesheet here.
    links: [
      { rel: "stylesheet", href: landingCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800&family=Instrument+Serif:ital@0;1&display=swap",
      },
    ],
  }),
  component: Index,
});

const steps = [
  { title: "Create Your Store", text: "Set up your store name and business information." },
  { title: "Add Your Products", text: "Manually upload product images, descriptions, prices and stock through your dashboard." },
  { title: "Customize Your Store", text: "Choose themes, colours, fonts and layouts." },
  { title: "Launch Your Store", text: "Publish your storefront, configure available delivery and COD settings, and share your store link." },
];

const businesses = ["Boutiques", "Bakeries", "Handmade sellers", "Home businesses", "Gift shops"];
const promises = ["No coding needed", "Free plan available", "Made for mobile"];

const pillars = [
  { icon: Store, title: "Your storefront", text: "A branded shop on its own link, no coding." },
  { icon: Package, title: "Products", text: "Photos, prices, stock and categories." },
  { icon: Truck, title: "Orders", text: "Statuses, delivery details and tracking." },
  { icon: FileText, title: "GST & invoices", text: "Tax settings, invoices and CSV reports." },
  { icon: Sparkles, title: "AI Studio", text: "Titles, descriptions, SEO and more." },
];

const faqs = [
  {
    q: "Do I need technical skills to launch a store?",
    a: "No. You add your details and products, choose colours, fonts and layouts in the live designer, and share your store link. There is nothing to code.",
  },
  {
    q: "Can I start for free?",
    a: "Yes. The Free plan includes a storefront with up to 25 products, the live store designer, order and customer management, GST invoicing and cash on delivery.",
  },
  {
    q: "How do my customers pay?",
    a: "Storefront checkout uses cash on delivery. You can set a COD fee and order limit, and block COD for individual customers.",
  },
  {
    q: "How do I handle shipping?",
    a: "You move each order through its statuses and add the courier and tracking details yourself, right on the order.",
  },
  {
    q: "Does STORVA handle GST?",
    a: "Yes. Add your GSTIN and GST rates, and STORVA calculates tax on orders, creates printable invoices, and exports GST and HSN reports as CSV.",
  },
  {
    q: "What can the AI do?",
    a: "It writes titles, descriptions and SEO content, suggests categories and prices, and can read product details from a photo. Marketing copy and social captions come with higher plans, and it works in English, Malayalam and Hindi. You review every draft.",
  },
  {
    q: "What insights does the analytics section give me?",
    a: "Revenue and sales over time, visitors, traffic sources, the shopping funnel from visit to order, and your top-selling products. Orders, GST invoices and HSN summaries export to CSV.",
  },
  {
    q: "How do plans and billing work?",
    a: "Plans set your product, order, storage and AI limits, and you can track usage in the dashboard. Growth and Pro include a 14-day trial, and you can upgrade, downgrade, cancel, or switch to yearly billing for two months free.",
  },
];

function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary-gradient px-7 py-3.5 text-[15px] font-semibold text-primary-foreground shadow-cta transition-all hover:-translate-y-0.5 hover:brightness-105 sm:w-auto"
    >
      {children}
    </a>
  );
}

function Index() {
  return (
    <div id="top" className="relative min-h-screen overflow-x-clip bg-background text-foreground">
      <div className="absolute inset-x-0 top-0 -z-0 h-[900px] bg-hero" aria-hidden />

      <SiteHeader />

      <main className="relative">
        {/* Hero */}
        <section className="px-5 pb-12 pt-8 sm:pb-16 sm:pt-16">
          <div className="mx-auto max-w-4xl text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-foreground/80 shadow-soft backdrop-blur">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary/50" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Built for small businesses
            </p>
            <h1 className="mt-7 text-[2.4rem] font-bold leading-[1.04] min-[400px]:text-[2.65rem] sm:text-6xl lg:text-[5.25rem]">
              Launch your online store.
              <br />
              <span className="font-serif font-normal italic tracking-normal text-primary">Run it from one place.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-muted-foreground sm:text-lg">
              <strong className="font-semibold text-foreground">STORVA</strong> gives you a beautiful storefront,
              product and order management, GST invoicing, analytics and an AI writing assistant, all in one dashboard.
            </p>
            <div className="mx-auto mt-9 flex max-w-sm flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row">
              <PrimaryLink href="#start">
                Start for free <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </PrimaryLink>
              <a
                href="#services"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-border bg-card/80 px-7 py-3.5 text-[15px] font-semibold shadow-soft backdrop-blur transition-colors hover:bg-card sm:w-auto"
              >
                See what you get <ArrowRight className="size-4" />
              </a>
            </div>
            <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-muted-foreground">
              {promises.map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <span className="grid size-4 place-items-center rounded-full bg-accent">
                    <Check className="size-2.5 text-primary" strokeWidth={3} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto mt-12 max-w-5xl animate-in fade-in slide-in-from-bottom-8 duration-1000 sm:mt-16">
            <div className="absolute -inset-x-10 -bottom-10 top-10 -z-10 rounded-[3rem] bg-primary/15 blur-3xl" aria-hidden />
            <StoreShowcase />
          </div>
        </section>

        {/* Pillars */}
        <section className="px-5 pb-12 sm:pb-16">
          <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-border bg-border shadow-soft lg:grid-cols-5">
            {pillars.map((p) => (
              <li key={p.title} className="bg-card p-4 transition-colors last:col-span-2 hover:bg-mint/60 sm:p-6 lg:last:col-span-1">
                <span className="grid size-10 place-items-center rounded-xl bg-accent text-primary">
                  <p.icon className="size-5" strokeWidth={1.75} />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold">{p.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{p.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Businesses */}
        <section className="border-y border-border bg-mint/70 py-5">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 md:flex-row md:gap-8">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
              Built for your business
            </span>
            <div className="w-full overflow-hidden mask-fade-x">
              <div className="flex w-max animate-marquee gap-10 pr-10">
                {[...businesses, ...businesses, ...businesses, ...businesses].map((b, i) => (
                  <span
                    key={`${b}-${i}`}
                    className="flex items-center gap-10 whitespace-nowrap font-display text-[15px] font-semibold text-foreground/70"
                    aria-hidden={i >= businesses.length}
                  >
                    {b}
                    <span className="size-1 rounded-full bg-primary/40" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <FeatureCarousel />

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-16 px-3 sm:px-5">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-deep-gradient px-5 py-14 text-deep-foreground sm:rounded-[2.5rem] sm:px-10 sm:py-20 lg:px-16">
            <div className="absolute inset-0 bg-grid opacity-40 mask-fade-b" aria-hidden />
            <div className="relative grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
              <div>
                <Reveal>
                  <Eyebrow tone="inverse">From idea to open for business</Eyebrow>
                  <h2 className="mt-4 text-[2rem] font-bold leading-[1.08] sm:text-5xl">
                    Your store in{" "}
                    <span className="font-serif font-normal italic tracking-normal text-primary-glow">four steps.</span>
                  </h2>
                </Reveal>
                <ol className="relative mt-10 space-y-1">
                  <span className="absolute bottom-6 left-[19px] top-6 w-px bg-deep-foreground/15" aria-hidden />
                  {steps.map((s, i) => (
                    <Reveal key={s.title} delay={i * 90}>
                      <li className="relative flex gap-5 rounded-2xl p-2 transition-colors hover:bg-deep-foreground/5">
                        <span className="relative grid size-10 shrink-0 place-items-center rounded-full border border-deep-foreground/20 bg-deep font-display text-sm font-bold text-primary-glow">
                          0{i + 1}
                        </span>
                        <div className="pb-4 pt-1.5">
                          <h3 className="text-lg font-semibold">{s.title}</h3>
                          <p className="mt-1 text-[15px] leading-relaxed text-deep-muted">{s.text}</p>
                        </div>
                      </li>
                    </Reveal>
                  ))}
                </ol>
              </div>
              <Reveal delay={150}>
                <div className="relative">
                  <div className="absolute -inset-6 -z-0 rounded-[2.5rem] bg-primary-glow/20 blur-3xl" aria-hidden />
                  <DashboardMock className="relative" />
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <PricingSection />

        {/* Start */}
        <section id="start" className="scroll-mt-16 px-5 py-14 sm:py-20">
          <Reveal className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-deep-gradient px-6 py-16 text-center text-deep-foreground shadow-elevated sm:rounded-[2.5rem] sm:px-12 sm:py-24">
            <div className="absolute inset-0 bg-grid opacity-40 mask-fade-b" aria-hidden />
            <div className="absolute -top-24 left-1/2 h-48 w-2/3 -translate-x-1/2 rounded-full bg-primary-glow/25 blur-3xl" aria-hidden />
            <div className="relative">
              <Eyebrow tone="inverse">Your next chapter starts here</Eyebrow>
              <h2 className="mt-4 text-[2.1rem] font-bold leading-[1.05] sm:text-6xl">
                Ready to open{" "}
                <span className="font-serif font-normal italic tracking-normal text-primary-glow">your store?</span>
              </h2>
              <p className="mx-auto mt-5 max-w-md text-[17px] text-deep-muted">
                Start on the free plan and upgrade only when you grow.
              </p>
              <div className="mx-auto mt-9 flex max-w-sm justify-center sm:max-w-none">
                <a
                  href="/login"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-foreground shadow-elevated transition-all hover:-translate-y-0.5 sm:w-auto"
                >
                  Create my store <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
              <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-deep-muted">
                {promises.map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-primary-glow" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16 px-5 pt-4 pb-14 sm:pb-20">
          <div className="mx-auto max-w-3xl">
            <Reveal className="text-center">
              <Eyebrow>Questions</Eyebrow>
              <h2 className="mt-4 text-[2rem] font-bold leading-[1.08] sm:text-5xl">
                Good to{" "}
                <span className="font-serif font-normal italic tracking-normal text-primary">know.</span>
              </h2>
            </Reveal>
            <div className="mt-10 divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card shadow-soft">
              {faqs.map((f) => (
                <details key={f.q} className="group px-5 py-4 sm:px-7 sm:py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[15px] font-semibold sm:text-base [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 pr-6 text-[15px] leading-relaxed text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
      }
