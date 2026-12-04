import { useEffect, useState } from "react";
import { Loader2, Check, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { checkStoreSlugAvailability } from "@/lib/onboarding.functions";

type P = {
  store_name: string; store_slug: string; country_name: string; country_code: string;
  currency: string; timezone: string; tax_inclusive: boolean; default_tax_rate: number;
  tax_registration_id: string; calling_code: string; phone: string; street_address: string;
  city: string; state: string; pin_code: string; category: string; store_description: string;
};

const COUNTRIES = [
  { code: "IN", name: "India", currency: "INR", dial: "+91", tz: "Asia/Kolkata" },
  { code: "US", name: "United States", currency: "USD", dial: "+1", tz: "America/New_York" },
  { code: "GB", name: "United Kingdom", currency: "GBP", dial: "+44", tz: "Europe/London" },
  { code: "AE", name: "United Arab Emirates", currency: "AED", dial: "+971", tz: "Asia/Dubai" },
  { code: "SG", name: "Singapore", currency: "SGD", dial: "+65", tz: "Asia/Singapore" },
  { code: "AU", name: "Australia", currency: "AUD", dial: "+61", tz: "Australia/Sydney" },
  { code: "CA", name: "Canada", currency: "CAD", dial: "+1", tz: "America/Toronto" },
];
const CURRENCIES = ["INR", "USD", "GBP", "AED", "SGD", "AUD", "CAD", "EUR"];
const TIMEZONES = ["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Europe/London", "America/New_York", "America/Los_Angeles", "America/Toronto", "Australia/Sydney", "UTC"];
const CATEGORIES = ["Fashion & Apparel", "Food & Beverages", "Electronics", "Home & Living", "Beauty & Wellness", "Jewellery & Accessories", "Books & Stationery", "Sports & Fitness", "Kids & Baby", "Pet Supplies", "Automotive", "Art & Crafts", "Plants & Garden", "Gifts & Handmade", "Other"];
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/;
const COLS = "store_name, store_slug, country_name, country_code, currency, timezone, tax_inclusive, default_tax_rate, tax_registration_id, calling_code, phone, street_address, city, state, pin_code, category, store_description";

const cls = (e?: string) =>
  `w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-700/30 ${e ? "border-red-400" : "border-neutral-300 focus:border-emerald-800"}`;

function F({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-neutral-800">{label}</span>
      {children}
      {error && <span className="mt-1 flex items-center gap-1 text-xs text-red-600"><AlertCircle size={12} />{error}</span>}
    </label>
  );
}

export function StoreProfileSettings() {
  const [uid, setUid] = useState("");
  const [orig, setOrig] = useState<P | null>(null);
  const [f, setF] = useState<P | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const [slugState, setSlugState] = useState<"idle" | "checking" | "ok" | "taken">("idle");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUid(user.id);
      const { data } = await supabase.from("profiles").select(COLS).eq("id", user.id).single();
      const p = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [k, v ?? (k === "tax_inclusive" ? false : k === "default_tax_rate" ? 0 : "")])) as unknown as P;
      setOrig(p); setF(p);
    })();
  }, []);

  useEffect(() => {
    if (!f || !orig) return;
    if (f.store_slug === orig.store_slug) return setSlugState("idle");
    if (!SLUG_RE.test(f.store_slug)) return setSlugState("idle");
    setSlugState("checking");
    let dead = false;
    const t = setTimeout(async () => {
      try {
        const r: any = await checkStoreSlugAvailability({ data: { slug: f.store_slug } });
        if (!dead) setSlugState(r?.available ? "ok" : "taken");
      } catch { if (!dead) setSlugState("idle"); }
    }, 400);
    return () => { dead = true; clearTimeout(t); };
  }, [f?.store_slug]);

  if (!f || !orig) return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-emerald-800" /></div>;

  const set = <K extends keyof P>(k: K, v: P[K]) => { setF({ ...f, [k]: v }); setErr({ ...err, [k]: "" }); setMsg(null); };

  const save = async () => {
    const e: Record<string, string> = {};
    if (f.store_name.trim().length < 2) e.store_name = "Enter your store name.";
    if (!SLUG_RE.test(f.store_slug)) e.store_slug = "3–30 letters, numbers or hyphens.";
    if (slugState === "taken") e.store_slug = "This subdomain is already taken.";
    if (!/^\d{6,12}$/.test(f.phone) && f.phone) e.phone = "Digits only.";
    if (f.country_code === "IN" && f.pin_code && !/^[1-9][0-9]{5}$/.test(f.pin_code)) e.pin_code = "Enter a valid 6-digit PIN code.";
    if (!(f.default_tax_rate >= 0 && f.default_tax_rate <= 100)) e.default_tax_rate = "Enter 0–100.";
    setErr(e);
    if (Object.keys(e).length) return;
    setSaving(true); setMsg(null);
    const { error } = await supabase.from("profiles").update({
      ...f, store_name: f.store_name.trim(), store_description: f.store_description.trim(),
    }).eq("id", uid);
    setSaving(false);
    if (error) {
      const dup = error.code === "23505";
      if (dup) setErr({ store_slug: "This subdomain is already taken." });
      return setMsg({ ok: false, text: dup ? "Subdomain unavailable." : "Couldn't save changes. Please try again." });
    }
    setOrig(f); setMsg({ ok: true, text: "Store profile saved." });
  };

  const dirty = JSON.stringify(f) !== JSON.stringify(orig);

  return (
    <section className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-neutral-900">Store profile</h2>
        <p className="text-sm text-neutral-500">Manage how your STORVA store appears and operates.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <F label="Store name" error={err.store_name}>
          <input className={cls(err.store_name)} value={f.store_name} onChange={(e) => set("store_name", e.target.value)} />
        </F>
        <F label="Store address" error={err.store_slug}>
          <div className="flex items-center overflow-hidden rounded-lg border border-neutral-300 focus-within:border-emerald-800">
            <input className="w-full px-3.5 py-2.5 text-sm outline-none" value={f.store_slug}
              onChange={(e) => set("store_slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 30))} />
            <span className="whitespace-nowrap bg-neutral-100 px-3 py-2.5 text-sm text-neutral-600">.storva.in</span>
          </div>
          <span className="mt-1 block min-h-4 text-xs">
            {slugState === "checking" && <span className="text-neutral-500">Checking…</span>}
            {slugState === "ok" && <span className="flex items-center gap-1 text-emerald-700"><Check size={12} />Available</span>}
            {slugState === "taken" && <span className="text-red-600">Already taken</span>}
          </span>
        </F>
        <F label="Category">
          <select className={cls()} value={f.category} onChange={(e) => set("category", e.target.value)}>
            <option value="">Select category</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </F>
        <F label="Country">
          <select className={cls()} value={f.country_code}
            onChange={(e) => {
              const c = COUNTRIES.find((x) => x.code === e.target.value);
              if (c) setF({ ...f, country_code: c.code, country_name: c.name, currency: c.currency, calling_code: c.dial, timezone: c.tz });
            }}>
            {!COUNTRIES.some((c) => c.code === f.country_code) && <option value={f.country_code}>{f.country_name || "Select"}</option>}
            {COUNTRIES.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </F>
        <F label="Currency">
          <select className={cls()} value={f.currency} onChange={(e) => set("currency", e.target.value)}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </F>
        <F label="Timezone">
          <select className={cls()} value={f.timezone} onChange={(e) => set("timezone", e.target.value)}>
            {[...new Set([f.timezone, ...TIMEZONES].filter(Boolean))].map((t) => <option key={t}>{t}</option>)}
          </select>
        </F>
      </div>

      <div className="space-y-5 border-t border-neutral-100 pt-6">
        <h3 className="text-sm font-semibold text-neutral-900">Tax</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <F label="Default tax rate (%)" error={err.default_tax_rate}>
            <input type="number" min={0} max={100} step="0.01" className={cls(err.default_tax_rate)} value={f.default_tax_rate}
              onChange={(e) => set("default_tax_rate", Number(e.target.value))} />
          </F>
          <F label="Tax registration ID (GSTIN / VAT)">
            <input className={cls()} value={f.tax_registration_id} onChange={(e) => set("tax_registration_id", e.target.value.toUpperCase())} />
          </F>
        </div>
        <label className="flex items-center gap-2 text-sm text-neutral-800">
          <input type="checkbox" className="h-4 w-4 accent-emerald-800" checked={f.tax_inclusive} onChange={(e) => set("tax_inclusive", e.target.checked)} />
          Product prices include tax
        </label>
      </div>

      <div className="space-y-5 border-t border-neutral-100 pt-6">
        <h3 className="text-sm font-semibold text-neutral-900">Contact & address</h3>
        <F label="Business phone" error={err.phone}>
          <div className="flex gap-2">
            <input className={`${cls()} w-24`} value={f.calling_code} onChange={(e) => set("calling_code", e.target.value)} />
            <input className={cls(err.phone)} inputMode="numeric" value={f.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} />
          </div>
        </F>
        <F label="Street address"><input className={cls()} value={f.street_address} onChange={(e) => set("street_address", e.target.value)} /></F>
        <div className="grid gap-5 sm:grid-cols-3">
          <F label="City"><input className={cls()} value={f.city} onChange={(e) => set("city", e.target.value)} /></F>
          <F label="State"><input className={cls()} value={f.state} onChange={(e) => set("state", e.target.value)} /></F>
          <F label={f.country_code === "IN" ? "PIN code" : "Postal code"} error={err.pin_code}>
            <input className={cls(err.pin_code)} inputMode="numeric" maxLength={f.country_code === "IN" ? 6 : 10} value={f.pin_code} onChange={(e) => set("pin_code", e.target.value)} />
          </F>
        </div>
      </div>

      <F label="Store description">
        <textarea rows={4} maxLength={500} className={cls()} value={f.store_description} onChange={(e) => set("store_description", e.target.value)} />
        <span className="mt-1 block text-right text-xs text-neutral-400">{f.store_description.length}/500</span>
      </F>

      <div className="flex items-center justify-between">
        <span className={`text-sm ${msg?.ok ? "text-emerald-700" : "text-red-600"}`}>{msg?.text}</span>
        <button onClick={save} disabled={saving || !dirty || slugState === "checking"}
          className="flex items-center gap-2 rounded-lg bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50">
          {saving && <Loader2 size={16} className="animate-spin" />}Save changes
        </button>
      </div>
    </section>
  );
    }
