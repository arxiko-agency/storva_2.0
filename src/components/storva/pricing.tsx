import { useState } from "react";
import { ArrowUpRight, Check, Minus, Sparkles, Zap, Package } from "lucide-react";

import { Eyebrow } from "@/components/storva/brand";
import { Reveal } from "@/components/storva/reveal";
import { plans, type Plan } from "@/lib/plans";
import { cn } from "@/lib/utils";

// Filter out enterprise for the main 3-tier grid (Enterprise is featured in the dedicated banner below)
const displayPlans = plans.filter((p) => p.id !== "enterprise");

function PlanCard({ plan, yearly }: { plan: Plan; yearly: boolean }) {
  const isFree = plan.id === "free";
  const isRecommended = !!plan.recommended;

  return (
    <article
      className={cn(
        "group relative isolate flex h-full flex-col overflow-hidden rounded-2xl border p-6 transition-all duration-300 sm:p-7",
        isRecommended
          ? "border-primary bg-card shadow-xl ring-2 ring-primary/20 hover:shadow-2xl hover:-translate-y-1.5"
          : isFree
          ? "border-border/80 bg-card/90 shadow-sm hover:border-primary/40 hover:shadow-md hover:-translate-y-1"
          : "border-border bg-card shadow-sm hover:border-primary/40 hover:shadow-md hover:-translate-y-1",
      )}
    >
      {/* Recommended Top Ribbon/Badge */}
      {isRecommended && (
        <div className="absolute top-0 right-0">
          <div className="inline-flex items-center gap-1.5 rounded-bl-xl bg-primary px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground shadow-sm">
            <Sparkles className="size-3" />
            Recommended
          </div>
        </div>
      )}

      {/* Plan Header */}
      <div>
        <div className="flex items-center justify-between">
          <span
            className={cn(
              "text-xs font-bold uppercase tracking-widest",
              isRecommended ? "text-primary" : "text-muted-foreground",
            )}
          >
            {plan.name}
          </span>
          {isFree && (
            <span className="rounded-full bg-mint px-2.5 py-0.5 text-[10px] font-semibold text-primary border border-primary/20">
              Free Forever
            </span>
          )}
        </div>

        {/* Pricing */}
        <div className="mt-4 flex items-baseline gap-1.5">
          <span className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {yearly ? plan.yearlyPrice : plan.price}
          </span>
          <span className="text-sm font-medium text-muted-foreground">
            {isFree ? "/forever" : yearly ? "/year" : "/month"}
          </span>
        </div>

        {/* Product Limit — Simple, Clean & Elegant */}
        <div className="mt-4 flex items-center justify-between rounded-xl border border-primary/15 bg-mint/50 px-4 py-2.5">
          <div>
            <span className="block font-display text-xl font-bold tracking-tight text-foreground leading-none">
              {plan.productLimit.toLocaleString()}
            </span>
            <span className="block text-[11px] font-medium text-muted-foreground mt-0.5">
              Products limit
            </span>
          </div>
          <span className="text-xs font-semibold text-primary bg-card/80 px-2.5 py-1 rounded-md border border-primary/10">
            {plan.orderLimitText}
          </span>
        </div>

        {/* Short Summary */}
        <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground min-h-[36px]">
          {plan.summary}
        </p>
      </div>

      {/* Primary CTA Button */}
      <div className="mt-6">
        <a
          href={`/signup?plan=${plan.id}`}
          className={cn(
            "inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 active:scale-[0.99]",
            isRecommended
              ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/95 hover:shadow-lg"
              : isFree
              ? "border border-primary/30 bg-mint/60 text-primary hover:bg-primary hover:text-primary-foreground hover:border-primary"
              : "border border-border bg-secondary/60 text-foreground hover:border-primary hover:bg-mint/80 hover:text-primary",
          )}
        >
          {plan.cta.label}
          <ArrowUpRight className="size-4" />
        </a>
      </div>

      {/* Plan Features Section */}
      <div className="mt-6 flex-1 border-t border-border/70 pt-5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80 mb-3.5">
          Included Features:
        </div>

        <ul className="space-y-2.5 text-[13px] leading-snug">
          {plan.features.map((feature, idx) => (
            <li
              key={idx}
              className={cn(
                "flex items-start gap-2.5 transition-colors",
                feature.included ? "text-foreground" : "text-muted-foreground/45",
              )}
            >
              {feature.included ? (
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                  <Check className="size-2.5 stroke-[3]" />
                </span>
              ) : (
                <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-muted/60 text-muted-foreground/40">
                  <Minus className="size-2.5 stroke-[2]" />
                </span>
              )}
              <span className={cn(feature.highlight && "font-semibold text-foreground")}>
                {feature.text}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Trial / Footnote indicator */}
      {plan.trialDays && (
        <div className="mt-5 pt-3 border-t border-border/50 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">
            <Zap className="size-3" /> Includes 14-day full feature trial
          </span>
        </div>
      )}
    </article>
  );
}

export function PricingSection() {
  const [yearly, setYearly] = useState(false);
  return (
    <section id="pricing" className="relative scroll-mt-16 px-5 py-14 sm:py-20">
      {/* Soft background glow */}
      <div className="absolute inset-x-0 top-1/4 -z-10 h-3/4 bg-mint/50 mask-fade-y" aria-hidden />

      <div className="relative mx-auto max-w-6xl">
        {/* Section Header */}
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>Simple, Transparent Pricing</Eyebrow>
          <h2 className="mt-4 text-3xl font-bold leading-[1.08] sm:text-5xl text-foreground">
            Pick the plan that fits{" "}
            <span className="font-serif font-normal italic tracking-normal text-primary">your store.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-muted-foreground">
            Start for free and scale seamlessly. Customer storefront checkout currently supports cash on delivery; Razorpay handles paid STORVA plan subscriptions. AI Studio tools and monthly request limits vary by plan.
          </p>
        </Reveal>

        <div className="mt-8 flex justify-center">
          <div role="group" aria-label="Billing period" className="inline-flex rounded-full border border-border bg-card p-1 text-sm font-semibold shadow-soft">
            {[
              { label: "Monthly", value: false },
              { label: "Yearly · 2 months free", value: true },
            ].map((o) => (
              <button
                key={o.label}
                type="button"
                aria-pressed={yearly === o.value}
                onClick={() => setYearly(o.value)}
                className={cn(
                  "rounded-full px-4 py-1.5 transition-colors",
                  yearly === o.value ? "bg-primary-gradient text-primary-foreground shadow-cta" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3-Column Responsive Grid */}
        <div className="mt-10 grid gap-6 sm:mt-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-7 items-stretch">
          {displayPlans.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 90} className="h-full">
              <PlanCard plan={plan} yearly={yearly} />
            </Reveal>
          ))}
        </div>

        {/* Enterprise Callout Banner */}
        <Reveal delay={280} className="mt-10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-border bg-card/80 p-5 sm:p-6 shadow-sm backdrop-blur">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Package className="size-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-foreground">Selling at high volume?</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Our <strong className="font-semibold text-foreground">Enterprise Plan</strong> (₹2,499/mo) removes product and order limits and includes 50 GB of media storage.
                </p>
              </div>
            </div>
            <a
              href="/signup?plan=enterprise"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-primary/20 bg-mint px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              Choose Enterprise <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </Reveal>

        <p className="mt-7 text-center text-xs text-muted-foreground">
          All prices are in Indian Rupees (₹).
        </p>
      </div>
    </section>
  );
}
