/*
 * Hero product composition: a laptop showing a sample storefront, a phone showing
 * the same store on mobile, a STORVA dashboard panel and a few floating UI cards.
 * All names, prices and numbers are sample data for illustration only.
 */
import {
  BarChart3,
  Check,
  Heart,
  LayoutGrid,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Store,
  TrendingUp,
  User,
  Box,
} from "lucide-react";

import banner from "@/assets/hero-store-banner.webp";
import vase from "@/assets/hero-product-vase.webp";
import candle from "@/assets/hero-product-candle.webp";
import linen from "@/assets/hero-product-linen.webp";
import { cn } from "@/lib/utils";

const products = [
  { name: "Sage ceramic vase", price: "₹1,450", src: vase },
  { name: "Amber soy candle", price: "₹690", src: candle },
  { name: "Linen throw", price: "₹2,190", src: linen },
];

function Storefront() {
  return (
    <div className="screen-laptop flex h-full flex-col bg-card text-store-ink">
      <div className="flex h-[3.6em] shrink-0 items-center justify-between border-b border-border/70 px-[3em]">
        <span className="font-serif text-[1.9em] italic leading-none">Kora Living</span>
        <span className="flex gap-[2.2em] text-[1em] font-medium text-store-ink/70">
          <span className="text-store-ink">Shop</span>
          <span>Collections</span>
          <span>Journal</span>
          <span>About</span>
        </span>
        <span className="flex items-center gap-[1.4em]">
          <Search className="size-[1.3em]" />
          <User className="size-[1.3em]" />
          <span className="relative">
            <ShoppingBag className="size-[1.3em]" />
            <span className="absolute -right-[0.7em] -top-[0.6em] grid size-[1.2em] place-items-center rounded-full bg-primary text-[0.7em] font-bold text-primary-foreground">
              2
            </span>
          </span>
        </span>
      </div>
      <div className="relative h-[21em] shrink-0 overflow-hidden bg-store-cream">
        <img src={banner} alt="" className="absolute inset-0 size-full object-cover object-right" loading="eager" />
        <div className="relative flex h-full max-w-[52%] flex-col justify-center px-[3em]">
          <span className="text-[0.85em] font-semibold uppercase tracking-[0.25em] text-store-ink/60">New season</span>
          <span className="mt-[0.5em] font-serif text-[3.6em] leading-[0.98]">Crafted for slow living</span>
          <span className="mt-[0.9em] text-[1.05em] leading-snug text-store-ink/70">
            Handmade ceramics, candles and linen for calm homes.
          </span>
          <span className="mt-[1.4em] inline-flex w-fit items-center gap-[0.5em] rounded-full bg-store-ink px-[1.5em] py-[0.7em] text-[0.95em] font-semibold text-store-cream">
            Shop collection
          </span>
        </div>
      </div>
      <div className="flex-1 px-[3em] pt-[1.8em]">
        <div className="flex items-end justify-between">
          <span className="font-serif text-[1.8em] leading-none">Bestsellers</span>
          <span className="text-[0.95em] font-medium text-store-ink/60">View all</span>
        </div>
        <div className="mt-[1.2em] grid grid-cols-4 gap-[1.2em]">
          {[...products, products[0]!].map((p, i) => (
            <div key={i}>
              <div className="relative aspect-[4/3.4] overflow-hidden rounded-[0.6em] bg-store-cream">
                <img src={p.src} alt="" className="size-full object-cover" loading="eager" />
                <Heart className="absolute right-[0.6em] top-[0.6em] size-[1.1em] text-store-ink/50" />
              </div>
              <div className="mt-[0.6em] flex justify-between text-[0.95em]">
                <span className="font-medium">{i === 3 ? "Stoneware bowl" : p.name}</span>
                <span className="text-store-ink/70">{i === 3 ? "₹890" : p.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Laptop({ className }: { className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <div className="rounded-[2.2%/3.4%] bg-device p-[1.3%] shadow-elevated ring-1 ring-foreground/10">
        <div className="device-screen relative aspect-[16/10] overflow-hidden rounded-[0.8%/1.3%] bg-card">
          <Storefront />
        </div>
      </div>
      <div className="relative -mx-[5%] h-[clamp(8px,1.6vw,18px)] rounded-b-[40%_100%] bg-gradient-to-b from-device-base to-border shadow-soft">
        <span className="absolute left-1/2 top-0 h-1/2 w-[14%] -translate-x-1/2 rounded-b-md bg-device-base brightness-90" />
      </div>
    </div>
  );
}

function PhoneStorefront() {
  return (
    <div className="screen-phone flex h-full flex-col bg-card text-store-ink">
      <div className="flex h-[2.6em] shrink-0 items-center justify-center pt-[0.6em]">
        <span className="h-[1.3em] w-[6em] rounded-full bg-device" />
      </div>
      <div className="flex items-center justify-between px-[1.2em] py-[0.7em]">
        <Menu className="size-[1.2em]" />
        <span className="font-serif text-[1.35em] italic leading-none">Kora Living</span>
        <ShoppingBag className="size-[1.2em]" />
      </div>
      <div className="relative mx-[1em] h-[11em] shrink-0 overflow-hidden rounded-[0.9em] bg-store-cream">
        <img src={banner} alt="" className="absolute inset-0 size-full object-cover object-[78%_50%]" loading="eager" />
        <div className="relative flex h-full max-w-[62%] flex-col justify-end p-[1em]">
          <span className="font-serif text-[1.55em] leading-[1]">Crafted for slow living</span>
          <span className="mt-[0.7em] w-fit rounded-full bg-store-ink px-[0.9em] py-[0.4em] text-[0.7em] font-semibold text-store-cream">
            Shop now
          </span>
        </div>
      </div>
      <div className="flex gap-[0.5em] px-[1em] pt-[1em] text-[0.75em] font-medium">
        {["All", "Ceramics", "Candles"].map((c, i) => (
          <span
            key={c}
            className={cn(
              "rounded-full px-[0.9em] py-[0.35em]",
              i === 0 ? "bg-store-ink text-store-cream" : "border border-border text-store-ink/70",
            )}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-2 gap-[0.8em] px-[1em] pt-[0.9em]">
        {products.slice(0, 2).map((p) => (
          <div key={p.name}>
            <div className="aspect-square overflow-hidden rounded-[0.7em] bg-store-cream">
              <img src={p.src} alt="" className="size-full object-cover" loading="eager" />
            </div>
            <p className="mt-[0.4em] truncate text-[0.75em] font-medium">{p.name}</p>
            <p className="text-[0.75em] text-store-ink/60">{p.price}</p>
          </div>
        ))}
      </div>
      <div className="m-[1em] mt-auto rounded-full bg-primary py-[0.75em] text-center text-[0.8em] font-semibold text-primary-foreground">
        Add to cart · ₹1,450
      </div>
    </div>
  );
}

function Phone({ className }: { className?: string }) {
  return (
    <div className={cn("rounded-[16%/7.6%] bg-device p-[3.5%] shadow-elevated ring-1 ring-foreground/10", className)}>
      <div className="device-screen aspect-[9/19.5] overflow-hidden rounded-[13%/6%] bg-card">
        <PhoneStorefront />
      </div>
    </div>
  );
}

const week = [38, 52, 44, 66, 58, 80, 72];

function DashboardPanel({ className }: { className?: string }) {
  return (
    <div className={cn("device-screen overflow-hidden rounded-2xl border border-border bg-card shadow-elevated", className)}>
      <div className="screen-panel">
        <div className="flex items-center justify-between border-b border-border bg-mint/70 px-[1.2em] py-[0.8em]">
          <span className="flex items-center gap-[0.5em]">
            <span className="grid size-[1.7em] place-items-center rounded-[0.45em] bg-primary-gradient text-primary-foreground">
              <Box className="size-[1em]" />
            </span>
            <span className="text-[1em] font-extrabold tracking-tight">
              STORVA<span className="text-primary">.</span>
            </span>
          </span>
          <span className="rounded-full border border-border bg-card px-[0.7em] py-[0.15em] text-[0.7em] text-muted-foreground">
            Sample data
          </span>
        </div>
        <div className="flex">
          <div className="flex flex-col items-center gap-[0.9em] border-r border-border px-[0.8em] py-[1.1em] text-muted-foreground">
            <span className="grid size-[1.9em] place-items-center rounded-[0.5em] bg-accent text-primary">
              <LayoutGrid className="size-[1em]" />
            </span>
            <Package className="size-[1em]" />
            <ShoppingBag className="size-[1em]" />
            <BarChart3 className="size-[1em]" />
            <Store className="size-[1em]" />
            <Settings className="size-[1em]" />
          </div>
          <div className="min-w-0 flex-1 p-[1.2em]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[0.75em] text-muted-foreground">Kora Living</p>
                <p className="text-[1.15em] font-semibold tracking-tight">Overview</p>
              </div>
              <span className="inline-flex items-center gap-[0.4em] rounded-full bg-accent px-[0.7em] py-[0.25em] text-[0.7em] font-semibold text-accent-foreground">
                <span className="size-[0.5em] rounded-full bg-primary" /> Store live
              </span>
            </div>
            <div className="mt-[1em] grid grid-cols-3 gap-[0.7em]">
              {[
                { l: "Sales today", v: "₹8,420" },
                { l: "Orders", v: "24" },
                { l: "Products", v: "48" },
              ].map((s) => (
                <div key={s.l} className="rounded-[0.7em] border border-border p-[0.7em]">
                  <p className="text-[0.7em] text-muted-foreground">{s.l}</p>
                  <p className="mt-[0.2em] text-[1.2em] font-bold tracking-tight">{s.v}</p>
                </div>
              ))}
            </div>
            <div className="mt-[0.9em] rounded-[0.7em] border border-border p-[0.8em]">
              <div className="flex items-center justify-between text-[0.75em]">
                <span className="font-semibold">Sales this week</span>
                <span className="text-muted-foreground">Mon–Sun</span>
              </div>
              <div className="mt-[0.7em] flex h-[5em] items-end gap-[0.5em]">
                {week.map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className={cn("flex-1 rounded-t-[0.3em]", i === 5 ? "bg-primary-gradient" : "bg-accent")}
                  />
                ))}
              </div>
            </div>
            <div className="mt-[0.9em] space-y-[0.5em]">
              {[
                { n: "Meera J.", i: "Sage ceramic vase", t: "₹1,450", s: "New" },
                { n: "Arjun P.", i: "Linen throw", t: "₹2,190", s: "Packed" },
              ].map((o) => (
                <div key={o.n} className="flex items-center gap-[0.6em] text-[0.8em]">
                  <span className="grid size-[2em] place-items-center rounded-full bg-accent text-[0.8em] font-bold text-accent-foreground">
                    {o.n.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-medium">{o.n}</span> <span className="text-muted-foreground">· {o.i}</span>
                  </span>
                  <span className="font-semibold">{o.t}</span>
                  <span
                    className={cn(
                      "rounded-full px-[0.6em] py-[0.1em] text-[0.8em] font-semibold",
                      o.s === "New" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {o.s}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FloatCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "absolute z-30 flex items-center gap-2.5 rounded-2xl border border-border/80 bg-card/95 p-2 pr-3 shadow-elevated backdrop-blur sm:gap-3 sm:p-2.5 sm:pr-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-6xl pb-6 md:pb-16">
      <div className="absolute inset-x-[8%] bottom-[6%] top-[12%] -z-10 rounded-[4rem] bg-primary/20 blur-3xl" aria-hidden />

      <Laptop className="relative z-10 w-[94%] md:mx-auto md:w-[74%]" />

      <DashboardPanel className="relative z-20 -mt-[18%] w-[70%] md:absolute md:bottom-[3%] md:left-0 md:mt-0 md:w-[36%]" />

      <Phone className="absolute bottom-[2%] right-0 z-20 w-[31%] md:bottom-[1%] md:right-[3%] md:w-[15.5%]" />

      <FloatCard className="left-[2%] top-[-5%] animate-float md:left-[4%] md:top-[7%]">
        <span className="grid size-8 place-items-center rounded-xl bg-accent text-primary sm:size-10">
          <ShoppingBag className="size-4 sm:size-5" />
        </span>
        <span className="leading-tight">
          <span className="block text-[11px] font-semibold sm:text-[13px]">New order received</span>
          <span className="block text-[10px] text-muted-foreground sm:text-xs">Sage ceramic vase · ₹1,450</span>
        </span>
      </FloatCard>

      <FloatCard className="right-[1%] top-[-9%] hidden animate-float [animation-delay:1.2s] sm:flex md:right-[2%] md:top-[4%]">
        <span className="grid size-10 place-items-center rounded-xl bg-primary-gradient text-primary-foreground">
          <TrendingUp className="size-5" />
        </span>
        <span className="leading-tight">
          <span className="block text-xs text-muted-foreground">Sales today</span>
          <span className="block text-base font-bold tracking-tight">₹8,420</span>
        </span>
        <span className="ml-1 flex h-7 items-end gap-0.5">
          {[40, 60, 45, 75, 90].map((h, i) => (
            <span key={i} style={{ height: `${h}%` }} className="w-1.5 rounded-sm bg-primary/70" />
          ))}
        </span>
      </FloatCard>

      <FloatCard className="right-[19%] top-[40%] hidden animate-float [animation-delay:2.4s] lg:flex">
        <img src={vase} alt="" className="size-11 rounded-xl bg-store-cream object-cover" />
        <span className="leading-tight">
          <span className="block text-[13px] font-semibold">Sage ceramic vase</span>
          <span className="block text-xs text-muted-foreground">₹1,450 · 12 in stock</span>
        </span>
        <span className="ml-1 grid size-6 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      </FloatCard>
    </div>
  );
}
