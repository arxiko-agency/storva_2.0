// src/components/storva/feature-carousel.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Package,
  Palette,
  Rocket,
  Store,
  UserPlus,
  type LucideIcon,
} from "lucide-react";

import { Eyebrow } from "@/components/storva/brand";
import { Reveal } from "@/components/storva/reveal";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 3000;
const SCROLL_LOCK_MS = 800;
const RESUME_DELAY_MS = 6000;
// Cards move on by themselves every 3 seconds; touching or swiping pauses them for a while.
const AUTOPLAY = true;

type Feature = {
  icon: LucideIcon;
  title: string;
  text: string;
  points: string[];
  where: string;
};

// "How to create a store" steps. Every card uses the same green design and the same size.
const features: Feature[] = [
  {
    icon: UserPlus,
    title: "Create your account",
    text: "Sign up free and open your STORVA dashboard.",
    points: ["Tap Start for free", "Sign up with your email", "No coding needed"],
    where: "Start for free",
  },
  {
    icon: Rocket,
    title: "Set up your store",
    text: "Tell STORVA about your business.",
    points: ["Enter your store name", "Add your business details", "Get your own link (/shop/your-name)"],
    where: "Dashboard → Store settings",
  },
  {
    icon: Package,
    title: "Add your products",
    text: "Fill your catalogue from the dashboard.",
    points: ["Upload photos, names, prices and stock", "Sort items into categories", "Let AI studio draft the description, then review it"],
    where: "Dashboard → Products",
  },
  {
    icon: Palette,
    title: "Design your storefront",
    text: "Make the store look like your brand.",
    points: ["Pick colours, fonts and layouts", "Preview on desktop, tablet and mobile", "Add sections and extra pages"],
    where: "Dashboard → Store designer",
  },
  {
    icon: FileText,
    title: "Set up delivery and GST",
    text: "Choose how customers pay and how you bill.",
    points: ["Turn on cash on delivery", "Add your GSTIN and GST rate", "Print invoices straight from orders"],
    where: "Dashboard → Store settings",
  },
  {
    icon: Store,
    title: "Publish and share",
    text: "Go live and start taking orders.",
    points: ["Preview your store, then publish", "Share your store link with customers", "Follow every order from the Orders page"],
    where: "Dashboard → Orders",
  },
];

const gutter = "max(1.25rem, calc((100vw - 72rem) / 2 + 1.25rem))";

export function FeatureCarousel() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const lockUntil = useRef(0);
  const cooldownTimer = useRef<number | undefined>(undefined);

  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [run, setRun] = useState(0);

  const last = features.length - 1;
  const paused = hover || focused || touching || cooldown;
  const autoplay = AUTOPLAY && !reduced && inView && !paused;

  // Respect the reduced-motion setting.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Only move on while the section is on screen and the tab is visible.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let visible = false;
    const sync = () => setInView(visible && !document.hidden);
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = !!entry?.isIntersecting;
        sync();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const scroller = scrollerRef.current;
      const slide = slideRefs.current[index];
      if (!scroller || !slide) return;
      const next = Math.max(0, Math.min(last, index));
      const target = slideRefs.current[next];
      if (!target) return;
      const pad = parseFloat(getComputedStyle(scroller).paddingLeft) || 0;
      lockUntil.current = Date.now() + (reduced ? 0 : SCROLL_LOCK_MS);
      setActive(next);
      scroller.scrollTo({ left: target.offsetLeft - pad, behavior: reduced ? "auto" : "smooth" });
    },
    [last, reduced],
  );

  // Advance every 3 seconds and loop back to the first feature after the last.
  useEffect(() => {
    if (!autoplay) return;
    const id = window.setTimeout(() => goTo(active >= last ? 0 : active + 1), INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [autoplay, active, run, goTo, last]);

  // Restart the progress fill each time autoplay resumes.
  useEffect(() => {
    if (autoplay) setRun((r) => r + 1);
  }, [autoplay]);

  // Keep the active feature in sync with manual scrolling and swiping.
  const onScroll = () => {
    if (Date.now() < lockUntil.current) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;
    if (scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2) {
      setActive(last);
      return;
    }
    const pad = parseFloat(getComputedStyle(scroller).paddingLeft) || 0;
    let best = 0;
    let bestDistance = Infinity;
    slideRefs.current.forEach((slide, i) => {
      if (!slide) return;
      const d = Math.abs(slide.offsetLeft - pad - scroller.scrollLeft);
      if (d < bestDistance) {
        bestDistance = d;
        best = i;
      }
    });
    setActive(best);
  };

  // After touch or wheel use, stay paused for a while before resuming.
  const holdPause = () => {
    setCooldown(true);
    window.clearTimeout(cooldownTimer.current);
    cooldownTimer.current = window.setTimeout(() => setCooldown(false), RESUME_DELAY_MS);
  };
  useEffect(() => () => window.clearTimeout(cooldownTimer.current), []);

  const manual = (index: number) => {
    holdPause();
    goTo(index);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      manual(active + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      manual(active - 1);
    }
  };

  const arrow = (dir: -1 | 1) => {
    const disabled = dir < 0 ? active === 0 : active === last;
    const Icon = dir < 0 ? ArrowLeft : ArrowRight;
    return (
      <button
        type="button"
        aria-label={dir < 0 ? "Previous feature" : "Next feature"}
        disabled={disabled}
        onClick={() => manual(active + dir)}
        className="grid size-11 place-items-center rounded-full border border-border bg-card text-foreground shadow-soft transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary disabled:pointer-events-none disabled:opacity-35"
      >
        <Icon className="size-4" />
      </button>
    );
  };

  return (
    <section ref={sectionRef} id="services" className="scroll-mt-16 overflow-x-clip py-16 sm:py-24">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 sm:flex-row sm:items-end sm:justify-between">
        <Reveal className="max-w-2xl">
          <Eyebrow>How to create a store</Eyebrow>
          <h2 className="mt-4 text-[2rem] font-bold leading-[1.08] sm:text-5xl">
            Create your store in{" "}
            <span className="font-serif font-normal italic tracking-normal text-primary">six simple steps.</span>
          </h2>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
            Follow these steps from your STORVA dashboard and your shop is ready to share.
          </p>
        </Reveal>
        <div className="hidden items-center gap-2 sm:flex">
          {arrow(-1)}
          {arrow(1)}
        </div>
      </div>

      <div
        ref={scrollerRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Steps to create your store"
        aria-live={autoplay ? "off" : "polite"}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onScroll={onScroll}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHover(false)}
        onPointerDown={(e) => e.pointerType !== "mouse" && setTouching(true)}
        onPointerUp={() => {
          if (touching) {
            setTouching(false);
            holdPause();
          }
        }}
        onPointerCancel={() => {
          setTouching(false);
          holdPause();
        }}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => {
          setTouching(false);
          holdPause();
        }}
        onWheel={holdPause}
        onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
        style={{ paddingLeft: gutter, paddingRight: gutter }}
        className="mt-10 flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto overscroll-x-contain pb-6 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-ring/40 sm:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {features.map((f, i) => (
          <article
            key={f.title}
            ref={(el) => {
              slideRefs.current[i] = el;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${features.length}: ${f.title}`}
            className={cn(
              "group relative isolate flex w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-[2rem] border p-6 shadow-soft transition-[box-shadow,opacity] duration-500 sm:w-[34rem] sm:p-8 lg:w-[40rem]",
              "border-transparent bg-deep-gradient text-deep-foreground",
              i === active ? "opacity-100 shadow-elevated" : "opacity-100 sm:opacity-80",
            )}
          >
            <div className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-40 mask-fade-b" aria-hidden />

            <div className="flex items-center justify-between">
              <span
                className="grid size-12 place-items-center rounded-2xl bg-deep-foreground/10 text-primary-glow ring-1 ring-deep-foreground/15"
              >
                <f.icon className="size-5" strokeWidth={1.75} />
              </span>
              <span
                className="font-serif text-5xl italic leading-none tabular-nums text-deep-foreground/25"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>

            <h3 className="mt-6 text-2xl font-bold leading-tight sm:text-[1.7rem]">{f.title}</h3>
            <p className="mt-2 max-w-md text-[15px] leading-relaxed text-deep-muted">
              {f.text}
            </p>
            <ul className="mt-4 space-y-1.5">
              {f.points.map((t) => (
                <li key={t} className="flex items-start gap-2 text-[13.5px] leading-snug">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-primary-glow" strokeWidth={2.5} />
                  <span className="text-deep-foreground/90">{t}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-6">
              <div className="flex items-center gap-3 rounded-2xl bg-deep-foreground/5 p-4 ring-1 ring-deep-foreground/10">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-glow/20 text-primary-glow">
                  <ArrowRight className="size-4" strokeWidth={2.25} />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-deep-muted">Where to find it</p>
                  <p className="mt-0.5 truncate text-[15px] font-semibold text-deep-foreground">{f.where}</p>
                </div>
              </div>
            </div>
          </article>
        ))}
        {/* Lets the last card slide all the way to the start edge. */}
        <div aria-hidden className="w-[14%] shrink-0 sm:w-[max(1rem,calc(100%-34rem))] lg:w-[max(1rem,calc(100%-40rem))]" />
      </div>

      <div className="mx-auto mt-2 hidden max-w-6xl items-center gap-4 px-5 sm:flex">
        <span className="w-14 shrink-0 font-display text-sm font-semibold tabular-nums text-foreground">
          {String(active + 1).padStart(2, "0")}
          <span className="text-muted-foreground"> / {String(features.length).padStart(2, "0")}</span>
        </span>
        <ol className="flex flex-1 gap-1.5" aria-label="Choose a feature">
          {features.map((f, i) => (
            <li key={f.title} className="flex-1">
              <button
                type="button"
                aria-label={`Show ${f.title}`}
                aria-current={i === active}
                onClick={() => manual(i)}
                className="group/seg block h-5 w-full"
              >
                <span className="relative mt-2 block h-1 overflow-hidden rounded-full bg-primary/15 transition-colors group-hover/seg:bg-primary/30">
                  {i < active && <span className="absolute inset-0 rounded-full bg-primary" />}
                  {i === active &&
                    (autoplay ? (
                      <span
                        key={`${i}-${run}`}
                        className="absolute inset-0 origin-left rounded-full bg-primary"
                        style={{ animation: `carousel-fill ${INTERVAL_MS}ms linear forwards` }}
                      />
                    ) : (
                      <span className="absolute inset-0 rounded-full bg-primary" />
                    ))}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-2 sm:hidden">
          {arrow(-1)}
          {arrow(1)}
        </div>
      </div>
    </section>
  );
}
