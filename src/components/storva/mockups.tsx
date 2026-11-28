/*
 * Illustrative product previews for the landing page. Every value shown here is
 * sample data that demonstrates an existing STORVA feature, not a real metric.
 */
import {
  Box,
  Check,
  Bell,
  FileText,
  Truck,
  Users,
  ImagePlus,
  LayoutGrid,
  Monitor,
  Package,
  Palette,
  Plus,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";

import { cn } from "@/lib/utils";

export function AiDraftMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-3 shadow-soft", className)}>
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-xl bg-accent">
        <div className="absolute inset-0 bg-grid opacity-70" />
        <ImagePlus className="relative size-8 text-primary/70" />
        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-card px-2 py-1 text-[11px] font-semibold text-primary shadow-soft">
          <Sparkles className="size-3" /> Draft ready
        </span>
      </div>
      <div className="space-y-2 px-1 pb-1 pt-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold">Handmade ceramic mug</p>
          <p className="text-sm font-semibold text-primary">₹480</p>
        </div>
        <div className="space-y-1.5">
          <div className="h-1.5 w-full rounded-full bg-muted" />
          <div className="h-1.5 w-4/5 rounded-full bg-muted" />
        </div>
        <div className="flex gap-2 pt-1.5">
          <span className="flex-1 rounded-lg border border-border py-1.5 text-center text-xs font-medium">Edit</span>
          <span className="flex-1 rounded-lg bg-primary py-1.5 text-center text-xs font-semibold text-primary-foreground">
            Review
          </span>
        </div>
      </div>
    </div>
  );
}

const checklist = [
  { label: "Store name", done: true },
  { label: "Business details", done: true },
  { label: "First product", done: true },
  { label: "Delivery & GST settings", done: false },
];

export function SetupMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-4 shadow-soft", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">Store setup</span>
        <span className="text-muted-foreground">3 of 4</span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-3/4 rounded-full bg-primary-gradient" />
      </div>
      <ul className="mt-4 space-y-2.5">
        {checklist.map((c) => (
          <li key={c.label} className="flex items-center gap-2.5 text-[13px]">
            <span
              className={cn(
                "grid size-5 place-items-center rounded-full",
                c.done ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-primary/40",
              )}
            >
              {c.done && <Check className="size-3" strokeWidth={3} />}
            </span>
            <span className={c.done ? "text-muted-foreground line-through decoration-border" : "font-medium"}>
              {c.label}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const swatches = ["bg-primary", "bg-deep", "bg-chart-1", "bg-chart-3", "bg-chart-4"];

export function DesignerMock({ className }: { className?: string }) {
  return (
    <div className={cn("grid w-full gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]", className)}>
      <div className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-soft">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <Palette className="size-3.5" /> Color
          </p>
          <div className="mt-2 flex gap-2">
            {swatches.map((s, i) => (
              <span
                key={s}
                className={cn("size-6 rounded-full", s, i === 0 && "ring-2 ring-primary ring-offset-2 ring-offset-card")}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Font</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <span className="rounded-lg border-2 border-primary bg-mint py-1.5 text-center text-sm font-semibold">Aa Sans</span>
            <span className="rounded-lg border border-border py-1.5 text-center font-serif text-base italic">Aa Serif</span>
          </div>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <LayoutGrid className="size-3.5" /> Layout
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={cn(
                  "grid h-9 gap-0.5 rounded-md border p-1",
                  i === 0 ? "grid-cols-2 border-primary bg-mint" : i === 1 ? "grid-cols-1 border-border" : "grid-cols-3 border-border",
                )}
              >
                {Array.from({ length: i === 1 ? 1 : i === 0 ? 2 : 3 }).map((_, j) => (
                  <span key={j} className="rounded-sm bg-primary/20" />
                ))}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex items-center justify-between border-b border-border px-3 py-2">
          <span className="flex gap-1">
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
          </span>
          <span className="flex gap-1 text-muted-foreground">
            <Monitor className="size-3.5 text-primary" />
            <Smartphone className="size-3.5" />
          </span>
        </div>
        <div className="p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">Your store</span>
            <ShoppingBag className="size-3.5 text-primary" />
          </div>
          <div className="mt-2.5 rounded-xl bg-primary-gradient p-3 text-primary-foreground">
            <p className="text-sm font-semibold leading-tight">New collection</p>
            <span className="mt-2 inline-block rounded-full bg-card px-2.5 py-0.5 text-[10px] font-semibold text-primary">
              Shop now
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            {[0, 1].map((i) => (
              <div key={i} className="space-y-1">
                <div className="aspect-square rounded-lg bg-accent" />
                <div className="h-1.5 w-3/4 rounded-full bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const orders = [
  { name: "Ananya R.", item: "Croissant box ×2", total: "₹480", status: "New" },
  { name: "Rahul K.", item: "Linen kurta", total: "₹1,250", status: "Packed" },
  { name: "Fathima S.", item: "Gift hamper", total: "₹899", status: "Delivered" },
];

const stats = [
  { label: "Orders today", value: "12", icon: ShoppingBag },
  { label: "Products", value: "48", icon: Package },
  { label: "Low stock", value: "3", icon: Box },
];

export function DashboardMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full overflow-hidden rounded-3xl border border-border bg-card text-foreground shadow-elevated", className)}>
      <div className="flex items-center justify-between border-b border-border bg-mint/60 px-4 py-3">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </span>
        <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          Sample data
        </span>
      </div>
      <div className="grid sm:grid-cols-[150px_minmax(0,1fr)]">
        <aside className="hidden space-y-1 border-r border-border p-3 text-[13px] sm:block">
          {[
            { label: "Overview", icon: LayoutGrid, active: true },
            { label: "Products", icon: Package },
            { label: "Orders", icon: ShoppingBag },
            { label: "Design", icon: Palette },
            { label: "Store", icon: Store },
          ].map((n) => (
            <span
              key={n.label}
              className={cn(
                "flex items-center gap-2 rounded-lg px-2.5 py-2",
                n.active ? "bg-accent font-semibold text-accent-foreground" : "text-muted-foreground",
              )}
            >
              <n.icon className="size-3.5" /> {n.label}
            </span>
          ))}
        </aside>
        <div className="min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs text-muted-foreground">Overview</p>
              <p className="text-base font-semibold tracking-tight">Your store is live</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-foreground">
              <span className="size-1.5 rounded-full bg-primary" /> Online
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-border p-2.5 sm:p-3">
                <s.icon className="size-3.5 text-primary" />
                <p className="mt-2 text-lg font-bold tracking-tight sm:text-xl">{s.value}</p>
                <p className="text-[10px] leading-tight text-muted-foreground sm:text-[11px]">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold">Recent orders</p>
            <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
              {orders.map((o) => (
                <li key={o.name} className="flex items-center gap-3 px-3 py-2.5 text-[12px]">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
                    {o.name.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block truncate font-medium">{o.name}</span>
                    <span className="block truncate text-muted-foreground">{o.item}</span>
                  </span>
                  <span className="font-semibold">{o.total}</span>
                  <span
                    className={cn(
                      "hidden rounded-full px-2 py-0.5 text-[10px] font-semibold min-[400px]:inline",
                      o.status === "New" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {o.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Compact previews used by the features bento grid (sample data only) */
/* ------------------------------------------------------------------ */

const catalog = [
  { name: "Chocolate truffle cake", price: "₹650", stock: "10 in stock", low: false, thumb: "from-store-cream to-chart-5/50" },
  { name: "Handmade ceramic mug", price: "₹480", stock: "2 left", low: true, thumb: "from-accent to-primary/30" },
  { name: "Festive gift hamper", price: "₹899", stock: "18 in stock", low: false, thumb: "from-chart-1/25 to-store-cream" },
];

export function ProductsMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-3.5 shadow-soft", className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold">Products</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold text-primary-foreground">
          <Plus className="size-3" strokeWidth={3} /> Add
        </span>
      </div>
      <div className="mt-3 flex gap-1.5 text-[10px] font-medium">
        {["All", "Cakes", "Gifts", "Home"].map((c, i) => (
          <span
            key={c}
            className={cn(
              "rounded-full px-2.5 py-1",
              i === 0 ? "bg-deep text-deep-foreground" : "border border-border text-muted-foreground",
            )}
          >
            {c}
          </span>
        ))}
      </div>
      <ul className="mt-3 space-y-2">
        {catalog.map((p) => (
          <li key={p.name} className="flex items-center gap-2.5 rounded-xl border border-border/70 p-2">
            <span className={cn("size-9 shrink-0 rounded-lg bg-linear-to-br", p.thumb)} />
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[12px] font-semibold">{p.name}</span>
              <span className="block text-[11px] text-muted-foreground">{p.price}</span>
            </span>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                p.low ? "bg-chart-4/25 text-store-ink" : "bg-accent text-accent-foreground",
              )}
            >
              {p.stock}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const orderSteps = ["Placed", "Packed", "Delivered"];

const availability = [
  { name: "Linen kurta", stock: "6 in stock", on: true },
  { name: "Gift hamper", stock: "Out of stock", on: false },
];

export function OrdersInventoryMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full space-y-2.5", className)}>
      <div className="rounded-2xl border border-border bg-card p-3.5 shadow-soft">
        <div className="flex items-center justify-between gap-2">
          <span className="leading-tight">
            <span className="block text-[12px] font-semibold">Order #1042</span>
            <span className="block text-[11px] text-muted-foreground">Ananya R. · Croissant box ×2</span>
          </span>
          <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">Packed</span>
        </div>
        <ol className="mt-3.5 flex items-center">
          {orderSteps.map((s, i) => (
            <li key={s} className={cn("flex items-center", i < orderSteps.length - 1 && "flex-1")}>
              <span className="flex flex-col items-center gap-1">
                <span
                  className={cn(
                    "grid size-5 place-items-center rounded-full",
                    i < 2 ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-primary/40 bg-card",
                  )}
                >
                  {i < 2 && <Check className="size-3" strokeWidth={3} />}
                </span>
                <span className={cn("text-[10px]", i < 2 ? "font-semibold" : "text-muted-foreground")}>{s}</span>
              </span>
              {i < orderSteps.length - 1 && (
                <span className={cn("mx-1.5 mb-4 h-0.5 flex-1 rounded-full", i === 0 ? "bg-primary" : "bg-border")} />
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="rounded-2xl border border-border bg-card p-3.5 shadow-soft">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Availability</p>
        <ul className="mt-2 space-y-2">
          {availability.map((a) => (
            <li key={a.name} className="flex items-center gap-2.5 text-[12px]">
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate font-medium">{a.name}</span>
                <span className="block text-[11px] text-muted-foreground">{a.stock}</span>
              </span>
              <span
                className={cn(
                  "flex h-[18px] w-8 shrink-0 items-center rounded-full p-0.5 transition-colors",
                  a.on ? "justify-end bg-primary" : "justify-start bg-muted ring-1 ring-border",
                )}
                aria-hidden
              >
                <span className="size-3.5 rounded-full bg-card shadow-soft" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CheckoutMock({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full", className)}>
      <div className="rounded-2xl border border-border bg-card p-3.5 shadow-soft">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold">Cart & checkout</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
            <ShoppingBag className="size-3" /> 2 items
          </span>
        </div>
        <ul className="mt-3 space-y-1.5 text-[12px]">
          <li className="flex justify-between gap-2">
            <span className="truncate text-muted-foreground">Ceramic mug ×1</span>
            <span className="font-medium">₹480</span>
          </li>
          <li className="flex justify-between gap-2">
            <span className="truncate text-muted-foreground">Truffle cake ×1</span>
            <span className="font-medium">₹650</span>
          </li>
        </ul>
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-border pt-2.5">
          <span className="text-[12px] font-semibold">Total</span>
          <span className="text-sm font-bold">₹1,130</span>
        </div>
        <span className="mt-3 flex items-center gap-2 rounded-lg border border-primary bg-mint px-3 py-2 text-[11px] font-semibold text-primary">
          <Wallet className="size-3.5" /> Cash on delivery
        </span>
        <span className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl bg-primary-gradient py-2 text-[12px] font-semibold text-primary-foreground shadow-cta">
          <Check className="size-3.5" strokeWidth={3} /> Place order
        </span>
      </div>
      <div className="-mt-3 ml-auto mr-3 flex w-fit items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 shadow-elevated">
        <span className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-3" strokeWidth={3} />
        </span>
        <span className="text-[11px] font-semibold">Order placed</span>
      </div>
    </div>
  );
}

const weekSales = [42, 58, 36, 70, 64, 88, 76];
const weekDays = ["M", "T", "W", "T", "F", "S", "S"];
const funnelRows = [
  { label: "Visited", w: "w-full" },
  { label: "Added to cart", w: "w-3/5" },
  { label: "Started checkout", w: "w-2/5" },
  { label: "Ordered", w: "w-1/4" },
];
const sourceRows = [
  { label: "Direct", w: "w-4/5" },
  { label: "Search", w: "w-3/5" },
  { label: "Social", w: "w-2/5" },
];
const bestSellers = [
  { name: "Truffle cake", units: "34 sold" },
  { name: "Gift hamper", units: "21 sold" },
  { name: "Ceramic mug", units: "15 sold" },
];

export function AnalyticsMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full overflow-hidden rounded-2xl border border-border bg-card p-3.5 text-foreground shadow-soft", className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold">Analytics · last 7 days</span>
        <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold text-primary">Export CSV</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {[
          { label: "Revenue", value: "₹48,200" },
          { label: "Orders", value: "62" },
          { label: "Visitors", value: "1,840" },
        ].map((k) => (
          <div key={k.label} className="rounded-xl bg-mint/80 p-2.5">
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            <p className="mt-0.5 font-display text-sm font-bold">{k.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex h-20 items-end gap-1.5 rounded-xl border border-border/70 p-2.5">
        {weekSales.map((h, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className={cn("w-full rounded-t-md", i === 5 ? "bg-primary-gradient" : "bg-primary/20")}
              style={{ height: `${h}%` }}
            />
            <span className="text-[9px] text-muted-foreground">{weekDays[i]}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Shopping funnel</p>
          <ul className="mt-2 space-y-1.5">
            {funnelRows.map((f) => (
              <li key={f.label}>
                <span className="text-[10px] text-muted-foreground">{f.label}</span>
                <span className={cn("mt-0.5 block h-1.5 rounded-full bg-primary-gradient", f.w)} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Traffic sources</p>
          <ul className="mt-2 space-y-1.5">
            {sourceRows.map((f) => (
              <li key={f.label}>
                <span className="text-[10px] text-muted-foreground">{f.label}</span>
                <span className={cn("mt-0.5 block h-1.5 rounded-full bg-primary/35", f.w)} />
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Top products</p>
          <ul className="mt-2 space-y-1.5">
            {bestSellers.map((b) => (
              <li key={b.name} className="flex justify-between gap-2 text-[11px]">
                <span className="truncate font-medium">{b.name}</span>
                <span className="shrink-0 text-muted-foreground">{b.units}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

const usageRows = [
  { label: "Products", value: "42 / 100", w: "w-2/5" },
  { label: "Orders this month", value: "186 / 500", w: "w-2/5" },
  { label: "Media storage", value: "310 MB / 1 GB", w: "w-1/3" },
  { label: "AI requests", value: "64 / 200", w: "w-1/3" },
];

export function PlanUsageMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-3.5 shadow-soft", className)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold">Subscription & billing</span>
        <span className="rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground">Growth</span>
      </div>
      <ul className="mt-3 space-y-2.5">
        {usageRows.map((u) => (
          <li key={u.label}>
            <div className="flex justify-between text-[11px]">
              <span className="text-muted-foreground">{u.label}</span>
              <span className="font-medium">{u.value}</span>
            </div>
            <span className="mt-1 block h-1.5 rounded-full bg-muted">
              <span className={cn("block h-1.5 rounded-full bg-primary-gradient", u.w)} />
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <span className="rounded-lg border border-border py-1.5 text-center text-[11px] font-semibold">Monthly</span>
        <span className="rounded-lg bg-mint py-1.5 text-center text-[11px] font-semibold text-primary">Yearly</span>
      </div>
    </div>
  );
}

const customerRows = [
  { name: "Fathima S.", meta: "4 orders · ₹3,820", tag: "Repeat" },
  { name: "Rahul K.", meta: "1 order · ₹1,250", tag: "New" },
];

export function CustomersMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-3.5 shadow-soft", className)}>
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
          <Users className="size-3.5 text-primary" /> Customers
        </span>
        <span className="rounded-full bg-mint px-2 py-0.5 text-[10px] font-semibold text-primary">Export CSV</span>
      </div>
      <ul className="mt-3 space-y-2">
        {customerRows.map((c) => (
          <li key={c.name} className="flex items-center gap-2.5 rounded-xl bg-mint/70 p-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-card text-[11px] font-bold text-primary">
              {c.name[0]}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[12px] font-semibold">{c.name}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{c.meta}</span>
            </span>
            <span className="rounded-full border border-border bg-card px-2 py-0.5 text-[10px] font-medium">{c.tag}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between rounded-xl border border-border px-3 py-2 text-[11px]">
        <span className="font-medium">Block cash on delivery</span>
        <span className="h-4 w-7 rounded-full bg-muted p-0.5">
          <span className="block size-3 rounded-full bg-card shadow-soft" />
        </span>
      </div>
    </div>
  );
}

export function InvoiceMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-3.5 shadow-soft", className)}>
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
          <FileText className="size-3.5 text-primary" /> Tax invoice
        </span>
        <span className="text-[10px] text-muted-foreground">Sample</span>
      </div>
      <dl className="mt-3 space-y-1.5 text-[12px]">
        <div className="flex justify-between"><dt className="text-muted-foreground">Taxable value</dt><dd className="font-medium">₹1,009</dd></div>
        <div className="flex justify-between"><dt className="text-muted-foreground">GST</dt><dd className="font-medium">₹121</dd></div>
        <div className="flex justify-between border-t border-dashed border-border pt-2"><dt className="font-semibold">Total</dt><dd className="font-bold">₹1,130</dd></div>
      </dl>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {["GSTIN settings", "Printable invoice", "GST CSV"].map((t) => (
          <span key={t} className="rounded-full bg-mint px-2.5 py-1 text-[10px] font-semibold text-primary">{t}</span>
        ))}
      </div>
    </div>
  );
}

const notifRows = [
  { icon: ShoppingBag, title: "New order", text: "Order from Rahul K." },
  { icon: Package, title: "Low stock", text: "Handmade ceramic mug · 2 left" },
  { icon: Truck, title: "Order shipped", text: "Tracking added to the order" },
];

export function NotificationsMock({ className }: { className?: string }) {
  return (
    <div className={cn("w-full rounded-2xl border border-border bg-card p-3.5 shadow-soft", className)}>
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
        <Bell className="size-3.5 text-primary" /> Notifications
      </span>
      <ul className="mt-3 space-y-2">
        {notifRows.map((n) => (
          <li key={n.title} className="flex items-center gap-2.5 rounded-xl bg-mint/70 p-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card text-primary">
              <n.icon className="size-4" />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[12px] font-semibold">{n.title}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{n.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
