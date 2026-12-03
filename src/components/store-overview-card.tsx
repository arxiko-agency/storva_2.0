import { Link } from "@tanstack/react-router";
import { ExternalLink, CheckCircle2, Clock, PackagePlus, Store } from "lucide-react";

export type StoreProfile = {
  store_name: string | null;
  store_slug: string | null;
  category: string | null;
  onboarding_completed: boolean | null;
};

export function StoreOverviewCard({ profile, productCount }: { profile: StoreProfile; productCount: number }) {
  const url = profile.store_slug ? `https://${profile.store_slug}.storva.in` : null;
  const done = !!profile.onboarding_completed;

  return (
    <div className="space-y-4">
      <section className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800"><Store size={22} /></div>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-neutral-900">{profile.store_name || "Your store"}</h2>
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-emerald-800 hover:underline">
                {url.replace("https://", "")}<ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {profile.category && <span className="rounded-full bg-neutral-100 px-3 py-1 font-medium capitalize text-neutral-700">{profile.category}</span>}
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium ${done ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-800"}`}>
            {done ? <CheckCircle2 size={12} /> : <Clock size={12} />}{done ? "Setup complete" : "Setup incomplete"}
          </span>
        </div>
      </section>

      {productCount === 0 && (
        <section className="flex flex-col items-center rounded-2xl border border-dashed border-emerald-800/40 bg-emerald-50/50 px-6 py-8 text-center">
          <PackagePlus size={32} className="mb-3 text-emerald-800" />
          <h3 className="text-base font-semibold text-neutral-900">Add your first product</h3>
          <p className="mt-1 max-w-sm text-sm text-neutral-600">Your store is ready. Add a product to start selling on STORVA.</p>
          <Link to="/dashboard/products/new" className="mt-5 rounded-lg bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900">
            Add Product
          </Link>
        </section>
      )}
    </div>
  );
}
