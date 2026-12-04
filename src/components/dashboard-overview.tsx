import { useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUpRight, ChartLine, CreditCard, Package, Palette, Percent, Plus, ShoppingBag, Sparkles, Users, Zap,
  ExternalLink, RefreshCw, type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { StoreOverviewCard } from "@/components/store-overview-card";
import { Button } from "@/components/ui/button";
import { getAnalytics, type AnalyticsReport } from "@/lib/analytics.functions";
import { lastDays, previousDays } from "@/lib/report-rules";
import { getBillingOverview } from "@/lib/billing.functions";
import { listOrders } from "@/lib/orders.functions";
import { getStoreSettings } from "@/lib/store.functions";
import { STATUS_LABELS, formatMoney, type OrderStatus } from "@/lib/order-rules";
import { formatLimit } from "@/lib/plan-rules";

type Days = 7 | 30 | 90;
type Daily = AnalyticsReport["daily"];

/** The selected period, and the period of the same length just before it. India dates, because orders are counted by India day. */
function periods(days: number) {
  return { current: lastDays(days), previous: previousDays(days) };
}

const conversion = (t?: AnalyticsReport["totals"]) => (t && t.visitors > 0 ? (t.orders / t.visitors) * 100 : null);

/** Percentage change; null when there is nothing to compare with. */
function change(now?: number | null, before?: number | null) {
  if (now == null || before == null || before === 0) return null;
  return ((now - before) / before) * 100;
}

function Delta({ value }: { value: number | null }) {
  if (value === null) return <small>No earlier data to compare</small>;
  return (
    <small>
      <em className={value < 0 ? "down" : ""}>
        {value < 0 ? "↓" : "↑"} {Math.abs(value).toFixed(1)}%
      </em>{" "}
      vs previous period
    </small>
  );
}

function CardHead({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="sv-card-head">
      <span className="sv-icon">
        <Icon />
      </span>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

function path(values: number[], width: number, height: number) {
  const max = Math.max(1, ...values);
  return values
    .map((v, i) => `${i ? "L" : "M"}${values.length < 2 ? 0 : (i / (values.length - 1)) * width} ${height - 4 - (v / max) * (height - 8)}`)
    .join(" ");
}

function Spark({ values, bars }: { values: number[]; bars?: boolean }) {
  if (!values.some((v) => v > 0)) return <div className="sv-spark sv-spark-empty">No activity yet</div>;
  const max = Math.max(...values);
  return (
    <svg className="sv-spark" viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true">
      {bars ? (
        values.map((v, i) => (
          <rect key={i} x={(i * 160) / values.length} y={44 - (v / max) * 42} width={Math.min(3, (160 / values.length) * 0.6)} height={(v / max) * 42} />
        ))
      ) : (
        <path d={path(values, 160, 44)} vectorEffect="non-scaling-stroke" />
      )}
    </svg>
  );
}

/** Revenue (solid, left scale) and orders (dashed, right scale). */
function TrendChart({ daily }: { daily: Daily }) {
  const revenue = daily.map((d) => Number(d.revenue) || 0);
  const orders = daily.map((d) => Number(d.orders) || 0);
  const maxRevenue = Math.max(1, ...revenue);
  const maxOrders = Math.max(1, ...orders);
  const labels = daily.length ? [0, Math.floor(daily.length / 2), daily.length - 1].map((i) => daily[i]?.day.slice(5) ?? "") : [];

  return (
    <div className="sv-chart">
      <div className="sv-axis">
        <span>{formatMoney(maxRevenue).replace(/\.00$/, "")}</span>
        <span>₹0</span>
      </div>
      <svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Revenue and orders per day">
        {[4, 61, 119, 176].map((y) => (
          <line key={y} x1="0" x2="600" y1={y} y2={y} />
        ))}
        {daily.length > 0 && (
          <>
            <path className="area" d={`${path(revenue, 600, 180)} L600 180 L0 180 Z`} />
            <path className="revenue" d={path(revenue, 600, 180)} vectorEffect="non-scaling-stroke" />
            <path className="orders" d={path(orders, 600, 180)} vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      <div className="sv-axis right">
        <span>{maxOrders}</span>
        <span>0</span>
      </div>
      <div className="sv-dates">
        {labels.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
    </div>
  );
}

function LoadError({ what, retry }: { what: string; retry: () => void }) {
  return (
    <div className="sv-empty">
      <p>Could not load {what} right now.</p>
      <Button variant="outline" size="sm" onClick={retry}>
        <RefreshCw />
        Try again
      </Button>
    </div>
  );
}

export function DashboardOverview() {
  const report = useServerFn(getAnalytics);
  const billing = useServerFn(getBillingOverview);
  const orders = useServerFn(listOrders);
  const storeSettings = useServerFn(getStoreSettings);

  const [days, setDays] = useState<Days>(30);
  const range = useMemo(() => periods(days), [days]);

  const analytics = useQuery({ queryKey: ["analytics", range.current], queryFn: () => report({ data: range.current }), retry: 1 });
  const before = useQuery({ queryKey: ["analytics", range.previous], queryFn: () => report({ data: range.previous }), retry: 1 });
  const plan = useQuery({ queryKey: ["billing"], queryFn: () => billing(), retry: 1 });
  const recent = useQuery({ queryKey: ["orders"], queryFn: () => orders(), retry: 1 });
  const store = useQuery({ queryKey: ["store-settings"], queryFn: () => storeSettings(), retry: 1 });
  const { data: profile } = useQuery({
    queryKey: ["store-profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      const { data } = await supabase.from("profiles")
        .select("store_name, store_slug, category, onboarding_completed")
        .eq("id", user!.id).single();
      return data;
    },
  });
  const { data: productCount } = useQuery({
    queryKey: ["product-count"],
    queryFn: async () => {
      const { count } = await supabase.from("products").select("id", { count: "exact", head: true });
      return count ?? 0;
    },
  });

  const totals = analytics.data?.totals;
  const old = before.data?.totals;
  const daily = analytics.data?.daily ?? [];
  const usage = plan.data?.usage;
  const currentPlan = plan.data?.plans.find((p) => p.id === usage?.plan_id);

  // "…" while loading and "—" on failure, so a failed request never looks like a real zero.
  const show = (value: string | null) => (value !== null ? value : analytics.isPending ? "…" : "—");
  const revenue = show(totals ? formatMoney(totals.revenue) : null);
  const orderCount = show(totals ? totals.orders.toLocaleString("en-IN") : null);
  const visitors = show(totals ? totals.visitors.toLocaleString("en-IN") : null);
  const rate = conversion(totals);

  const status = analytics.data?.status ?? {};
  const statusTotal = Object.values(status).reduce((sum, n) => sum + Number(n), 0);
  const share = (key: string) => (statusTotal ? Math.round((Number(status[key] ?? 0) / statusTotal) * 100) : 0);
  const delivered = share("delivered");
  const cancelled = share("cancelled");

  const revenueChange = change(totals?.revenue, old?.revenue);
  const waiting = recent.data?.filter((o) => o.status === "pending").length ?? 0;
  const best = analytics.data?.top_products[0];

  const shopSlug = store.data?.store_slug;
  const storeName = store.data?.store_name;

  const setup = [
    { label: "Name your store", done: !!storeName, to: "/settings" as const },
    { label: "Set your store link", done: !!shopSlug, to: "/settings" as const },
    { label: "Add a product", done: Number(usage?.products ?? 0) > 0, to: "/products" as const },
    { label: "Receive your first order", done: (recent.data?.length ?? 0) > 0, to: "/orders" as const },
  ];
  const setupDone = Math.round((setup.filter((s) => s.done).length / setup.length) * 100);
  const setupReady = store.isSuccess && plan.isSuccess && recent.isSuccess;

  const insights = [
    best ? `${best.title} is your top product: ${best.units} sold.` : "No product sales in this period yet.",
    recent.isSuccess
      ? waiting
        ? `${waiting} new ${waiting === 1 ? "order is" : "orders are"} waiting for confirmation.`
        : "No new orders are waiting for confirmation."
      : "Order information is not available yet.",
    rate === null ? "Share your store link to start getting visitors." : `${rate.toFixed(1)} orders for every 100 visitors.`,
  ];

  return (
    <div className="sv-overview">
      {profile && productCount !== undefined && (
        <StoreOverviewCard profile={profile} productCount={productCount} />
      )}
      <div className="sv-main">
        <section className="sv-hero">
          <div>
            <span className="sv-eyebrow">SMARTER SELLING. BETTER DECISIONS.</span>
            <h1>
              Your business,<span>at a glance.</span>
            </h1>
            <p>Track performance, manage your store and grow with confidence.</p>
          </div>
          <div className="sv-insights">
            <Link to="/analytics">
              <b>
                <Zap /> Insight <ArrowUpRight />
              </b>
              {revenueChange === null ? (
                <h3>
                  Revenue <strong>{revenue}</strong>
                </h3>
              ) : (
                <h3>
                  Your revenue {revenueChange < 0 ? "fell" : "grew"} <strong>{Math.abs(revenueChange).toFixed(0)}%</strong>
                </h3>
              )}
              <small>Last {days} days</small>
            </Link>
            <Link to="/orders">
              <ArrowUpRight />
              <h3>{recent.isSuccess ? `${waiting} new orders` : "Orders"}</h3>
            </Link>
            <Link to="/products">
              <ArrowUpRight />
              <h3>
                {typeof usage?.products === "number" ? usage.products : "—"} / {currentPlan ? formatLimit(currentPlan.product_limit) : "—"} products
              </h3>
            </Link>
          </div>
        </section>

        <div className="sv-toolbar">
          <select aria-label="Analytics period" value={days} onChange={(e) => setDays(Number(e.target.value) as Days)}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          {shopSlug && (
            <Button asChild variant="outline" size="sm">
              <a href={`/shop/${shopSlug}`} target="_blank" rel="noreferrer">
                <ExternalLink />
                View live store
              </a>
            </Button>
          )}
          <Button asChild variant="outline" size="sm">
            <Link to="/design">
              <Palette />
              Edit store
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/products">
              <Plus />
              Add product
            </Link>
          </Button>
        </div>

        {analytics.isError && <LoadError what="your analytics" retry={() => void analytics.refetch()} />}

        <section className="sv-kpis">
          <article className="sv-card">
            <CardHead icon={CreditCard} title="Total Revenue" />
            <strong className="sv-value">{revenue}</strong>
            <Delta value={revenueChange} />
            <Spark values={daily.map((d) => Number(d.revenue) || 0)} />
          </article>
          <article className="sv-card">
            <CardHead icon={ShoppingBag} title="Total Orders" />
            <strong className="sv-value">{orderCount}</strong>
            <Delta value={change(totals?.orders, old?.orders)} />
            <Spark bars values={daily.map((d) => Number(d.orders) || 0)} />
          </article>
          <article className="sv-card">
            <CardHead icon={Package} title="Order Status" />
            {statusTotal ? (
              <>
                <svg className="sv-gauge" viewBox="0 0 120 68" role="img" aria-label={`${delivered}% delivered`}>
                  <path d="M12 62a48 48 0 0 1 96 0" />
                  {delivered > 0 && <path className="done" d="M12 62a48 48 0 0 1 96 0" pathLength={100} strokeDasharray={`${delivered} 100`} />}
                  <text x="60" y="58">{delivered}%</text>
                </svg>
                <small className="sv-legend">
                  <span>Delivered {delivered}%</span>
                  <span>In progress {Math.max(0, 100 - delivered - cancelled)}%</span>
                  <span>Cancelled {cancelled}%</span>
                </small>
              </>
            ) : (
              <p className="sv-empty">{analytics.isPending ? "Loading…" : "No orders in this period."}</p>
            )}
          </article>
          <article className="sv-card">
            <CardHead icon={Users} title="Store Visitors" />
            <strong className="sv-value">{visitors}</strong>
            <Delta value={change(totals?.visitors, old?.visitors)} />
            <Spark bars values={daily.map((d) => Number(d.visitors) || 0)} />
          </article>
        </section>

        <div className="sv-middle">
          <section className="sv-card">
            <CardHead icon={ChartLine} title="Revenue vs Orders">
              <Link to="/analytics" className="sv-more">
                Full analytics <ArrowUpRight />
              </Link>
            </CardHead>
            <div className="sv-key">
              <span>Revenue</span>
              <span>Orders</span>
            </div>
            <TrendChart daily={daily} />
          </section>
          <section className="sv-card sv-totals">
            {[
              { icon: CreditCard, label: "Revenue", value: revenue },
              { icon: ShoppingBag, label: "Average order", value: show(totals ? formatMoney(totals.revenue / Math.max(1, totals.orders - totals.cancelled)) : null) },
              { icon: Percent, label: "Conversion rate", value: show(totals ? (rate === null ? "—" : `${rate.toFixed(1)}%`) : null) },
            ].map((item) => (
              <div key={item.label}>
                <span className="sv-icon">
                  <item.icon />
                </span>
                <div>
                  <small>{item.label}</small>
                  <strong>{item.value}</strong>
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className="sv-bottom">
          <section className="sv-card">
            <CardHead icon={ArrowUpRight} title="Store Setup Progress" />
            {setupReady ? (
              <div className="sv-setup">
                <div className="sv-ring" style={{ background: `conic-gradient(var(--sv-green) ${setupDone}%, var(--sv-line) 0)` }}>
                  <span>{setupDone}%</span>
                </div>
                <ul>
                  {setup.map((s) => (
                    <li key={s.label} className={s.done ? "done" : ""}>
                      <Link to={s.to}>{s.label}</Link>
                      <small>{s.done ? "Done" : "To do"}</small>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="sv-empty">{store.isError || plan.isError || recent.isError ? "Setup progress is not available." : "Loading…"}</p>
            )}
          </section>

          <section className="sv-card">
            <CardHead icon={ShoppingBag} title="Recent Orders">
              <Link to="/orders" className="sv-more">
                View all <ArrowUpRight />
              </Link>
            </CardHead>
            {recent.isError ? (
              <LoadError what="your orders" retry={() => void recent.refetch()} />
            ) : (
              <ul className="sv-list">
                {(recent.data ?? []).slice(0, 5).map((o) => (
                  <li key={o.id}>
                    <span>
                      #{o.order_number ?? "—"} · {o.customer_name}
                    </span>
                    <small>{STATUS_LABELS[o.status as OrderStatus] ?? o.status}</small>
                    <strong>{formatMoney(o.total)}</strong>
                  </li>
                ))}
              </ul>
            )}
            {recent.isSuccess && !recent.data.length && <p className="sv-empty">No orders yet.</p>}
          </section>
        </div>

        <section className="sv-card">
          <CardHead icon={Package} title="Top Products">
            <Link to="/products" className="sv-more">
              Manage <ArrowUpRight />
            </Link>
          </CardHead>
          <ul className="sv-list">
            {(analytics.data?.top_products ?? []).slice(0, 4).map((p) => (
              <li key={p.title}>
                <span>{p.title}</span>
                <small>{p.units} sold</small>
                <strong>{formatMoney(p.revenue)}</strong>
              </li>
            ))}
          </ul>
          {analytics.isSuccess && !analytics.data.top_products.length && <p className="sv-empty">No sales in the last {days} days.</p>}
        </section>
      </div>

      <aside className="sv-card sv-assistant">
        <CardHead icon={Sparkles} title="AI Assistant" />
        <p>Highlights from your store data:</p>
        <ol>
          {insights.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ol>
        <Button asChild>
          <Link to="/ai-studio">
            <Sparkles />
            Open AI Studio
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/whatsapp">Manage with WhatsApp</Link>
        </Button>
      </aside>
    </div>
  );
                  }
