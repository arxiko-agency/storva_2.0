import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  CreditCard,
  FileText,
  Package,
  Palette,
  Rocket,
  Sparkles,
  Store,
  Truck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Eyebrow } from "@/components/storva/brand";
import {
  AiDraftMock,
  AnalyticsMock,
  CheckoutMock,
  CustomersMock,
  DesignerMock,
  InvoiceMock,
  NotificationsMock,
  OrdersInventoryMock,
  PlanUsageMock,
  ProductsMock,
  SetupMock,
} from "@/components/storva/mockups";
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
  dark?: boolean;
  visual: React.ReactNode;
};

const features: Feature[] = [
  {
    icon: Rocket,
    title: "Online Store Creation",
    text: "Launch your own storefront without writing code.",
    points: ["Your own store link (/shop/your-name)", "No coding required", "Store name and business details"],
    visual: <SetupMock className="mx-auto max-w-xs" />,
  },
  {
    icon: Package,
    title: "Product Management",
    text: "Add and organise your catalogue from the dashboard.",
    points: ["Add products manually with photos", "Names, descriptions, prices and stock", "Categories and bulk edit"],
    visual: <ProductsMock className="mx-auto max-w-sm" />,
  },
  {
    icon: Palette,
    title: "Live Store Designer",
    text: "Make the storefront yours and preview it before you publish.",
    points: ["Colours, fonts and layouts", "Desktop, tablet and mobile preview", "Sections and extra pages"],
    visual: <DesignerMock />,
  },
  {
    icon: Store,
    title: "Storefront & Shopping",
    text: "A catalogue your customers can browse and buy from.",
    points: ["Product pages, search and categories", "Shopping cart and checkout", "Cash on delivery"],
    visual: <CheckoutMock className="mx-auto max-w-[17rem]" />,
  },
  {
    icon: Truck,
    title: "Order Management",
    text: "Follow every order from new to delivered.",
    points: ["Customer details and delivery address", "Order status updates", "Courier and tracking added by hand"],
    visual: <OrdersInventoryMock className="mx-auto max-w-sm" />,
  },
  {
    icon: Users,
    title: "Customer Management",
    text: "Know who is buying and what they ordered.",
    points: ["Records and order history", "Notes and tags", "Block cash on delivery per customer"],
    visual: <CustomersMock className="mx-auto max-w-sm" />,
  },
  {
    icon: FileText,
    title: "GST & Invoicing",
    text: "Set up your GST details once and let STORVA do the maths.",
    points: ["GSTIN and GST rate settings", "Tax calculated on orders", "Printable invoices, GST and HSN CSV reports"],
    visual: <InvoiceMock className="mx-auto max-w-sm" />,
  },
  {
    icon: Bell,
    title: "Notifications",
    text: "Stay on top of new orders and stock levels in your dashboard.",
    points: ["New-order alerts in the app", "Low-stock alerts with your own threshold", "A notification inbox and preferences"],
    visual: <NotificationsMock className="mx-auto max-w-sm" />,
  },
  {
    icon: Sparkles,
    title: "AI Studio",
    text: "Write better listings in less time, then review every draft.",
    points: [
      "Titles, descriptions, SEO, categories and prices",
      "Product details from a photo (Growth and above)",
      "Marketing copy and captions (Pro and above) in English, Malayalam and Hindi",
    ],
    dark: true,
    visual: <AiDraftMock className="mx-auto max-w-[17rem]" />,
  },
  {
    icon: BarChart3,
    title: "Business Analytics",
    text: "See what sells, who visits and where shoppers drop off.",
    points: ["Revenue and sales analytics", "Visitors, traffic sources and shopping funnel", "Top products and CSV report exports"],
    visual: <AnalyticsMock className="mx-auto max-w-xl" />,
  },
  {
    icon: CreditCard,
    title: "Subscription Management",
    text: "Start free, then change plans as your store grows.",
    points: ["Product, order, storage and AI limits", "Usage tracking in your dashboard", "Upgrade, downgrade, cancel, monthly or yearly"],
    dark: true,
    visual: <PlanUsageMock className="mx-auto max-w-sm" />,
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
          <Eyebrow>One platform</Eyebrow>
          <h2 className="mt-4 text-[2rem] font-bold leading-[1.08] sm:text-5xl">
            Everything you need to run{" "}
            <span className="font-serif font-normal italic tracking-normal text-primary">your online business.</span>
          </h2>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-muted-foreground">
            Eleven tools that already live in your STORVA dashboard.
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
        aria-label="STORVA features"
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
              f.dark ? "border-transparent bg-deep-gradient text-deep-foreground" : "border-border bg-card",
              i === active ? "opacity-100 shadow-elevated" : "opacity-100 sm:opacity-80",
            )}
          >
            {f.dark && <div className="pointer-events-none absolute inset-0 -z-10 bg-grid opacity-40 mask-fade-b" aria-hidden />}
            {!f.dark && <div className="pointer-events-none absolute inset-0 -z-10 bg-tint-tr" aria-hidden />}

            <div className="flex items-center justify-between">
              <span
                className={cn(
                  "grid size-12 place-items-center rounded-2xl ring-1",
                  f.dark ? "bg-deep-foreground/10 text-primary-glow ring-deep-foreground/15" : "bg-card text-primary shadow-soft ring-border",
                )}
              >
                <f.icon className="size-5" strokeWidth={1.75} />
              </span>
              <span
                className={cn(
                  "font-serif text-5xl italic leading-none tabular-nums",
                  f.dark ? "text-deep-foreground/25" : "text-primary/25",
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
            </div>

            <h3 className="mt-6 text-2xl font-bold leading-tight sm:text-[1.7rem]">{f.title}</h3>
            <p className={cn("mt-2 max-w-md text-[15px] leading-relaxed", f.dark ? "text-deep-muted" : "text-muted-foreground")}>
              {f.text}
            </p>
            <ul className="mt-4 space-y-1.5">
              {f.points.map((t) => (
                <li key={t} className="flex items-start gap-2 text-[13.5px] leading-snug">
                  <Check className={cn("mt-0.5 size-3.5 shrink-0", f.dark ? "text-primary-glow" : "text-primary")} strokeWidth={2.5} />
                  <span className={f.dark ? "text-deep-foreground/90" : "text-foreground/80"}>{t}</span>
                </li>
              ))}
            </ul>

            <div
              className={cn(
                "mt-5 flex h-72 items-start justify-center overflow-hidden rounded-2xl p-3 ring-1 sm:mt-6 sm:h-auto sm:flex-1 sm:items-center sm:p-5",
                f.dark ? "bg-deep-foreground/5 ring-deep-foreground/10" : "bg-mint/80 ring-border/70",
              )}
            >
              <div className="h-full w-full [mask-image:linear-gradient(to_bottom,#000_85%,transparent)] sm:h-auto sm:[mask-image:none]">{f.visual}</div>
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
      <p className="mx-auto mt-5 max-w-6xl px-5 text-xs text-muted-foreground">
        Screens shown use sample data.
      </p>
    </section>
  );
        }
