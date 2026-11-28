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
  points: string[];
  where: string;
};

// "How to create a store" steps. Every card is the same green square.
const features: Feature[] = [
  {
    icon: UserPlus,
    title: "Create your account",
    points: ["Tap Start for free", "Continue with your Google account", "Confirm your mobile number"],
    where: "Start for free",
  },
  {
    icon: Rocket,
    title: "Create your store",
    points: ["Enter your store name", "Add your business details", "Get your link (/shop/your-name)"],
    where: "Dashboard → Store settings",
  },
  {
    icon: Package,
    title: "Add your products",
    points: ["Upload photos, prices and stock", "Sort items into categories", "Let AI studio draft descriptions"],
    where: "Dashboard → Products",
  },
  {
    icon: Palette,
    title: "Design your storefront",
    points: ["Pick colours, fonts and layouts", "Preview on desktop and mobile", "Add sections and extra pages"],
    where: "Dashboard → Store designer",
  },
  {
    icon: FileText,
    title: "Set up delivery and GST",
    points: ["Turn on cash on delivery", "Add your GSTIN and GST rate", "Print invoices from orders"],
    where: "Dashboard → Store settings",
  },
  {
    icon: Store,
    title: "Publish and share",
    points: ["Preview, then publish", "Share your store link", "Follow orders on the Orders page"],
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
        style={{ paddingLeft: gutter, paddingRight: gutter, scrollPaddingLeft: gutter }}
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
              "group relative isolate flex aspect-square w-full shrink-0 snap-start flex-col overflow-hidden rounded-[2rem] border p-5 shadow-soft transition-[box-shadow,opacity] duration-500 sm:w-[26rem] sm:p-7",
              "border-transparent bg-deep-gradient text-deep-foreground",
              i === active ? "opacity-100 shadow-elevated" : "opacity-100 sm:opacity-80",
            )}
          >
            <div className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-40 mask-fade-b" aria-hidden />
            <div className="pointer-events-none absolute -right-16 -top-16 -z-10 size-56 rounded-full bg-primary-glow/20 blur-3xl" aria-hidden />

            <div className="flex items-center justify-between">
              <span className="grid size-11 place-items-center rounded-2xl bg-deep-foreground/10 text-primary-glow ring-1 ring-deep-foreground/15">
                <f.icon className="size-5" strokeWidth={1.75} />
              </span>
              <span className="font-serif text-5xl italic leading-none tabular-nums text-deep-foreground/25">
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>

            <h3 className="mt-4 text-xl font-bold leading-tight sm:text-2xl">{f.title}</h3>
            <ul className="mt-3 space-y-2">
              {f.points.map((t) => (
                <li key={t} className="flex items-start gap-2 text-[14px] leading-snug">
                  <Check className="mt-0.5 size-3.5 shrink-0 text-primary-glow" strokeWidth={2.5} />
                  <span className="text-deep-foreground/90">{t}</span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-4">
              <span className="inline-flex max-w-full items-center gap-2 rounded-full bg-deep-foreground/10 py-2 pl-3 pr-4 text-[13px] font-semibold text-deep-foreground ring-1 ring-deep-foreground/15">
                <ArrowRight className="size-3.5 shrink-0 text-primary-glow" strokeWidth={2.25} />
                <span className="truncate">{f.where}</span>
              </span>
            </div>
          </article>
        ))}
        {/* Lets the last card slide all the way to the start edge. */}
        <div aria-hidden className="w-0 shrink-0 sm:w-[max(1rem,calc(100%-26rem))]" />
      </div>

      <div className="flex justify-center gap-2 sm:hidden" role="group" aria-label="Choose a step">
        {features.map((f, i) => (
          <button
            key={f.title}
            type="button"
            aria-label={`Show ${f.title}`}
            aria-current={i === active}
            onClick={() => manual(i)}
            className={cn("h-2 rounded-full transition-all", i === active ? "w-6 bg-primary" : "w-2 bg-primary/25")}
          />
        ))}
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
