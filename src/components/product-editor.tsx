import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { AlertCircle, Check, ChevronDown, ChevronRight, RefreshCw, TriangleAlert, WifiOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ProductImageUploader } from "@/components/product-image-uploader";
import { ProductPreview } from "@/components/product-preview";
import { StorvaButton } from "@/components/storva-button";
import { formatMoney, productSchema } from "@/lib/order-rules";
import { GST_RATES } from "@/lib/pricing-rules";
import { classifySaveProblem, discountPercent, parseAmount, stockStatus } from "@/lib/product-form-rules";
import { cn } from "@/lib/utils";

/** The editable product form state. Unchanged from the original dialog so saving, validation and uploads behave the same. */
export type ProductDraft = {
  id?: string;
  title: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  compareAtPrice: string;
  hsnCode: string;
  gstRate: string;
  imagePath?: string;
  imageUrl: string | null;
};

type Props = {
  draft: ProductDraft;
  setDraft: (draft: ProductDraft) => void;
  /** An error from saving (server side). Field problems are shown under their own fields instead. */
  problem: string;
  busy: boolean;
  /** Categories already used in this store, offered as suggestions (free text is still allowed). */
  categories: string[];
  /** The store's low-stock alert level from notification settings; null when it could not be loaded. */
  lowStockThreshold: number | null;
  onSubmit: (e: FormEvent) => void;
  onCancel: () => void;
};

/* ---------- validation (uses the same productSchema the save uses, with friendly wording) ---------- */

type FieldKey = "title" | "description" | "price" | "compareAtPrice" | "gstRate" | "stock" | "hsnCode" | "category";
const FIELD_ORDER: [FieldKey, string][] = [
  ["title", "pe-title"], ["description", "pe-description"], ["price", "pe-price"], ["compareAtPrice", "pe-compare"],
  ["gstRate", "pe-gst"], ["stock", "pe-stock"], ["hsnCode", "pe-hsn"], ["category", "pe-category"],
];
const FALLBACK: Record<FieldKey, string> = {
  title: "Enter a product name.", description: "Check the description.", price: "Enter a valid selling price.", compareAtPrice: "Enter a valid compare-at price.",
  gstRate: "Choose a valid GST rate.", stock: "Enter a whole number for stock.", hsnCode: "HSN code must be 4–8 digits.", category: "Check the category.",
};
const LABEL: Record<FieldKey, string> = { title: "Product name", description: "Description", price: "Selling price", compareAtPrice: "Compare-at price", gstRate: "GST rate", stock: "Stock quantity", hsnCode: "HSN code", category: "Category" };
const KNOWN = new Set(["Enter a product name.", "Price cannot be negative.", "Stock cannot be negative.", "HSN code must be 4–8 digits.", "Choose a valid GST rate."]);

function validate(d: ProductDraft): Partial<Record<FieldKey, string>> {
  const errors: Partial<Record<FieldKey, string>> = {};
  if (d.price.trim() === "") errors.price = "Enter a selling price.";
  if (d.stock.trim() === "") errors.stock = "Enter a stock quantity.";
  const parsed = productSchema.safeParse({
    id: d.id, title: d.title, description: d.description, category: d.category,
    price: Number(d.price.trim() === "" ? 0 : d.price), stock: Number(d.stock.trim() === "" ? 0 : d.stock),
    compareAtPrice: d.compareAtPrice.trim() === "" ? null : Number(d.compareAtPrice),
    hsnCode: d.hsnCode, gstRate: d.gstRate === "" ? null : Number(d.gstRate), imagePath: d.imagePath,
  });
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as FieldKey | undefined;
      if (!key || !(key in FALLBACK) || errors[key]) continue;
      errors[key] = KNOWN.has(issue.message) ? issue.message : key === "compareAtPrice" && /higher than/.test(issue.message) ? "Must be higher than the selling price." : FALLBACK[key];
    }
  }
  return errors;
}

/** True while the browser has a connection. Used only for a gentle notice; a save is still attempted either way. */
function subscribeOnline(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => { window.removeEventListener("online", onChange); window.removeEventListener("offline", onChange); };
}
const useOnline = () => useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);

/** Keeps a price field to digits and at most two decimals, so a negative or malformed amount can't be typed or pasted. */
const cleanMoney = (v: string) => v.replace(/[^\d.]/g, "").replace(/^(\d*\.?\d{0,2}).*$/, "$1");
const cleanCount = (v: string) => v.replace(/\D/g, "");

/* ---------- styling ---------- */

const field = "h-11 rounded-md border border-input bg-muted/40 px-3 text-base shadow-none transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-muted-foreground/70 hover:bg-muted/60 focus-visible:border-primary focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:bg-destructive/5 aria-invalid:focus-visible:ring-destructive/20 motion-reduce:transition-none sm:h-10 sm:text-sm";

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-lg border border-border bg-card">
      <header className="border-b border-border px-4 py-3.5 sm:px-5 sm:py-4">
        <h2 className="font-display text-[15px] font-semibold leading-tight">{title}</h2>
        {description && <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{description}</p>}
      </header>
      <div className="grid gap-4 p-4 sm:gap-5 sm:p-5">{children}</div>
    </section>
  );
}

function Field({ id, label, hint, error, optional, aside, children }: { id: string; label: string; hint?: ReactNode; error?: string; optional?: boolean; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-w-0 gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-medium">
          {label}
          {optional && <span className="ml-1.5 font-normal text-muted-foreground">Optional</span>}
        </label>
        {aside}
      </div>
      {children}
      {error
        ? <p id={`${id}-error`} className="text-xs leading-snug text-destructive">{error}</p>
        : hint ? <p className="text-xs leading-snug text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function Rupee({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
      {children}
    </div>
  );
}

export function ProductEditor({ draft, setDraft, problem, busy, categories, lowStockThreshold, onSubmit, onCancel }: Props) {
  const isEdit = !!draft.id;
  const snapshot = (d: ProductDraft) => JSON.stringify([d.title, d.description, d.price, d.stock, d.category, d.compareAtPrice, d.hsnCode, d.gstRate, d.imagePath ?? null, d.imageUrl]);
  const initial = useRef(snapshot(draft));
  const dirty = snapshot(draft) !== initial.current;
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const alertRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const online = useOnline();

  useEffect(() => { window.scrollTo({ top: 0 }); }, []);
  useEffect(() => { if (problem) alertRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }, [problem]);

  const errors = validate(draft);
  const err = (k: FieldKey) => (attempted || touched[k] ? errors[k] : undefined);
  /** Shared props that wire a control to its error message and mark it as visited. */
  const bind = (k: FieldKey, id: string, error?: string) => ({
    id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    onBlur: () => setTouched(t => (t[k] ? t : { ...t, [k]: true })),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (uploading) return; // wait for the image upload to finish
    const firstInvalid = FIELD_ORDER.find(([k]) => errors[k]);
    if (firstInvalid) {
      setAttempted(true);
      const el = document.getElementById(firstInvalid[1]);
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      el?.focus({ preventScroll: true });
      return;
    }
    onSubmit(e);
    // Save errors from the server appear in the banner; bring it into view even if the text repeats.
    window.setTimeout(() => alertRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }), 60);
  }

  function requestCancel() {
    if (busy) return;
    if (dirty) setConfirmLeave(true);
    else onCancel();
  }

  const price = parseAmount(draft.price);
  const compare = parseAmount(draft.compareAtPrice);
  const compareTooLow = compare !== null && price !== null && compare <= price;
  const discount = discountPercent(price, compare);
  const stock = stockStatus(draft.stock, lowStockThreshold);
  const hasImage = !!draft.imageUrl && draft.imagePath !== "";
  const saveProblem = problem ? classifySaveProblem(problem, online) : null;
  const invalidLabels = FIELD_ORDER.filter(([k]) => errors[k]).map(([k]) => LABEL[k]);
  const previewProps = { title: draft.title, category: draft.category, price: draft.price, compareAtPrice: draft.compareAtPrice, stock: draft.stock, imageUrl: draft.imageUrl, hasImage, lowStockThreshold };

  const compareError = err("compareAtPrice") ?? (compareTooLow ? "Must be higher than the selling price." : undefined);

  const cancelBtn = (cls = "") => <StorvaButton tone="cancel" disabled={busy} onClick={requestCancel} className={cls}>Cancel</StorvaButton>;
  const saveBtn = (cls = "") => (
    <StorvaButton type="submit" form="product-form" tone="primary" icon={<Check />} loading={busy || uploading} loadingText={busy ? "Saving…" : "Uploading image…"} className={cls}>
      {isEdit ? "Save changes" : "Save product"}
    </StorvaButton>
  );

  return (
    <main className="mx-auto max-w-6xl overflow-x-clip px-5 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <button type="button" onClick={requestCancel} className="rounded-sm transition-colors hover:text-foreground">Products</button>
            <ChevronRight className="size-3.5" aria-hidden />
            <span aria-current="page" className="font-medium text-foreground">{isEdit ? "Edit Product" : "Add Product"}</span>
          </nav>
          <h1 className="mt-3 font-display text-2xl font-semibold leading-tight sm:text-[28px]">{isEdit ? "Edit product" : "Add a new product"}</h1>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            {isEdit ? "Update this product's details, image, pricing and inventory." : "Add product details, images, pricing and inventory to your store."}
          </p>
        </div>
        <div className="hidden shrink-0 items-center gap-2.5 sm:flex">{cancelBtn()}{saveBtn()}</div>
      </header>

      {!online && saveProblem?.kind !== "network" && (
        <div role="status" className="mt-6 flex items-start gap-2.5 rounded-lg bg-[var(--gold)] px-4 py-3 text-sm text-[var(--gold-ink)]">
          <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p><b className="font-semibold">You're offline.</b> You can keep editing. Uploading an image or saving needs a connection.</p>
        </div>
      )}

      {saveProblem && (
        <div ref={alertRef} role="alert" className="mt-6 flex flex-wrap items-start gap-x-3 gap-y-3 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm">
          {saveProblem.kind === "network"
            ? <WifiOff className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
            : <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />}
          <div className="min-w-0 flex-1 basis-56">
            <p className="font-medium">{saveProblem.title}</p>
            <p className="mt-0.5 text-muted-foreground">{saveProblem.text}</p>
          </div>
          {saveProblem.retryable && (
            <StorvaButton tone="secondary" size="sm" icon={<RefreshCw />} disabled={busy || uploading} onClick={() => formRef.current?.requestSubmit()} className="shrink-0">Try again</StorvaButton>
          )}
        </div>
      )}

      {attempted && invalidLabels.length > 0 && (
        <div role="alert" className="mt-6 flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          <p><b className="font-semibold">Fix {invalidLabels.length === 1 ? "1 field" : `${invalidLabels.length} fields`} to save.</b> <span className="text-muted-foreground">{invalidLabels.join(", ")}.</span></p>
        </div>
      )}

      <form ref={formRef} id="product-form" noValidate onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main column */}
        <div className="grid min-w-0 content-start gap-6">
          <Section title="Basic information" description="The name, description and category shoppers see on your shop page.">
            <Field id="pe-title" label="Product name" error={err("title")}>
              <Input {...bind("title", "pe-title", err("title"))} required maxLength={200} placeholder="e.g. Hand-poured soy candle" className={field} value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <Field id="pe-description" label="Description" optional aside={<span className="text-xs tabular-nums text-muted-foreground">{draft.description.length}/5000</span>}>
              <Textarea id="pe-description" rows={5} maxLength={5000} placeholder="Materials, size, care instructions, what makes it special…" className={cn(field, "h-auto min-h-28 py-2.5 leading-relaxed sm:h-auto")} value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} />
            </Field>
            <Field id="pe-category" label="Category" optional hint="Pick an existing category or type a new one.">
              <Input {...bind("category", "pe-category", err("category"))} maxLength={80} list="pe-categories" placeholder="e.g. Home decor" className={field} value={draft.category} onChange={e => setDraft({ ...draft, category: e.target.value })} />
              <datalist id="pe-categories">{categories.map(c => <option key={c} value={c} />)}</datalist>
            </Field>
          </Section>

          <Section title="Product image" description="Shown on your shop page and in the preview.">
            <ProductImageUploader
              hasImage={hasImage}
              imageUrl={draft.imageUrl}
              onUploaded={(path, previewUrl) => setDraft({ ...draft, imagePath: path, imageUrl: previewUrl })}
              onRemove={() => setDraft({ ...draft, imagePath: "", imageUrl: null })}
              onBusyChange={setUploading}
            />
          </Section>

          <Section title="Pricing" description="Set what shoppers pay and how this product is taxed.">
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <Field id="pe-price" label="Selling price" error={err("price")} hint={price !== null ? <span className="tabular-nums">Shown as {formatMoney(price)}</span> : "The amount shoppers pay, in rupees."}>
                <Rupee><Input {...bind("price", "pe-price", err("price"))} required type="text" inputMode="decimal" autoComplete="off" maxLength={11} placeholder="0.00" className={cn(field, "pl-7 tabular-nums")} value={draft.price} onChange={e => setDraft({ ...draft, price: cleanMoney(e.target.value) })} /></Rupee>
              </Field>
              <Field
                id="pe-compare"
                label="Compare-at price"
                optional
                error={compareError}
                hint={compare !== null ? <span className="tabular-nums">Shown as {formatMoney(compare)}</span> : "The original price, shown crossed out."}
              >
                <Rupee><Input {...bind("compareAtPrice", "pe-compare", compareError)} type="text" inputMode="decimal" autoComplete="off" maxLength={11} placeholder="0.00" className={cn(field, "pl-7 tabular-nums")} value={draft.compareAtPrice} onChange={e => setDraft({ ...draft, compareAtPrice: cleanMoney(e.target.value) })} /></Rupee>
              </Field>
            </div>

            {discount > 0 && compare !== null && price !== null && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-md bg-primary/5 px-3.5 py-2.5 text-[13px]">
                <span className="rounded bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">{discount}% off</span>
                <span className="tabular-nums">Shoppers see <b className="font-semibold">{formatMoney(price)}</b> <s className="text-muted-foreground">{formatMoney(compare)}</s></span>
                <span className="tabular-nums text-muted-foreground">They save {formatMoney(compare - price)}</span>
              </div>
            )}

            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2 sm:gap-5 sm:pt-5">
              <Field id="pe-gst" label="GST rate" error={err("gstRate")} hint="Store default uses the rate from your store settings.">
                <div className="relative">
                  <select {...bind("gstRate", "pe-gst", err("gstRate"))} className={cn(field, "w-full appearance-none pr-9 outline-none")} value={draft.gstRate} onChange={e => setDraft({ ...draft, gstRate: e.target.value })}>
                    <option value="">Store default</option>
                    {GST_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
                  </select>
                  <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                </div>
              </Field>
              <Field id="pe-hsn" label="HSN code" optional error={err("hsnCode")} hint="4 to 8 digits, used on GST invoices.">
                <Input {...bind("hsnCode", "pe-hsn", err("hsnCode"))} inputMode="numeric" maxLength={8} placeholder="e.g. 6109" className={field} value={draft.hsnCode} onChange={e => setDraft({ ...draft, hsnCode: e.target.value.replace(/\D/g, "") })} />
              </Field>
            </div>
          </Section>
        </div>

        {/* Side column */}
        <aside className="flex min-w-0 flex-col gap-6">
          <Section title="Status">
            <div className="flex items-start gap-3">
              <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
              <div>
                <p className="text-sm font-medium">Active</p>
                <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{isEdit ? "Visible on your shop page." : "Goes live on your shop page as soon as you save."}</p>
              </div>
            </div>
          </Section>

          <Section title="Inventory">
            <Field id="pe-stock" label="Stock quantity" error={err("stock")} hint="Stock quantity automatically updates when orders are placed.">
              <Input {...bind("stock", "pe-stock", err("stock"))} required type="text" inputMode="numeric" autoComplete="off" maxLength={7} placeholder="0" className={cn(field, "tabular-nums")} value={draft.stock} onChange={e => setDraft({ ...draft, stock: cleanCount(e.target.value) })} />
            </Field>
            {stock.kind === "out" && (
              <p className="flex items-start gap-2 rounded-md bg-destructive/5 px-3 py-2.5 text-[13px] leading-snug">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
                <span><b className="font-semibold">Out of stock.</b> Shoppers can't order this product until you add stock.</span>
              </p>
            )}
            {stock.kind === "low" && (
              <p className="flex items-start gap-2 rounded-md bg-[var(--gold)] px-3 py-2.5 text-[13px] leading-snug text-[var(--gold-ink)]">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span><b className="font-semibold">Low stock.</b> {stock.detail}, at or below your alert level of {lowStockThreshold}. You can change this in notification settings.</span>
              </p>
            )}
          </Section>

          {/* Small screens: the preview sits below the form fields. Large screens show it beside them (below). */}
          <div className="lg:hidden">
            <Section title="Preview" description="A quick look at how this product appears in your shop.">
              <ProductPreview {...previewProps} />
            </Section>
          </div>

          {/* Preview and save actions stay in view on large screens. Small screens use the bottom bar instead. */}
          <div className="hidden gap-6 lg:sticky lg:top-6 lg:grid">
            <Section title="Preview" description="A quick look at how this product appears in your shop.">
              <ProductPreview {...previewProps} />
            </Section>
            <div className="grid gap-2.5 rounded-lg border border-border bg-card p-4">
              {saveBtn("w-full")}
              {cancelBtn("w-full")}
            </div>
          </div>
        </aside>

        {/* Small screens: the header buttons are hidden, so keep the actions reachable at the bottom. */}
        <div className="sticky bottom-0 z-10 -mx-5 flex items-center gap-2.5 border-t border-border bg-background/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden">
          {cancelBtn("flex-1")}{saveBtn("flex-[2]")}
        </div>
      </form>

      <AlertDialog open={confirmLeave} onOpenChange={setConfirmLeave}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
            <AlertDialogDescription>You have unsaved changes to this product. If you leave now, they will be lost.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setConfirmLeave(false); onCancel(); }}>Discard</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
      }
