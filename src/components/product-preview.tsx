import { useEffect, useRef, useState } from "react";
import { ImageIcon } from "lucide-react";
import { formatMoney } from "@/lib/order-rules";
import { discountPercent, parseAmount, stockStatus } from "@/lib/product-form-rules";
import { cn } from "@/lib/utils";

/** An image that shows a soft skeleton while it loads and a calm fallback if it can't be shown. `className` sizes the box. */
export function ProductImage({ src, alt = "", className, fallbackLabel = "Image unavailable" }: { src: string; alt?: string; className?: string; fallbackLabel?: string }) {
  const [seen, setSeen] = useState<{ src: string; ok: boolean } | null>(null);
  const el = useRef<HTMLImageElement>(null);
  // The result belongs to one address, so a new image starts at "loading" again.
  const status = seen?.src === src ? (seen.ok ? "loaded" : "error") : "loading";
  // A cached image can finish before React attaches onLoad, so look at the element once it exists.
  useEffect(() => {
    const img = el.current;
    if (img?.complete && img.naturalWidth > 0) setSeen({ src, ok: true });
  }, [src]);

  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {status === "loading" && <div aria-hidden className="absolute inset-0 animate-pulse bg-muted-foreground/10 motion-reduce:animate-none" />}
      {status === "error" ? (
        <div className="grid size-full place-items-center p-2 text-center">
          <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground"><ImageIcon className="size-5" aria-hidden />{fallbackLabel}</span>
        </div>
      ) : (
        <img
          ref={el}
          src={src}
          alt={alt}
          onLoad={() => setSeen({ src, ok: true })}
          onError={() => setSeen({ src, ok: false })}
          className={cn("size-full object-cover transition-opacity duration-200 motion-reduce:transition-none", status === "loaded" ? "opacity-100" : "opacity-0")}
        />
      )}
    </div>
  );
}

const STOCK_STYLE = {
  in: "bg-primary/10 text-primary",
  low: "bg-[var(--gold)] text-[var(--gold-ink)]",
  out: "bg-destructive/10 text-destructive",
  unset: "bg-muted text-muted-foreground",
} as const;

type Props = {
  title: string;
  category: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  imageUrl: string | null;
  hasImage: boolean;
  /** The store's low-stock alert level; null when it could not be loaded. */
  lowStockThreshold: number | null;
};

/**
 * A live card built only from what is typed in the form. A field that is still empty shows a quiet "not added yet"
 * note instead of made-up text, so nothing in the preview is ever invented.
 */
export function ProductPreview({ title, category, price, compareAtPrice, stock, imageUrl, hasImage, lowStockThreshold }: Props) {
  const name = title.trim();
  const cat = category.trim();
  const priceValue = parseAmount(price);
  const compareValue = parseAmount(compareAtPrice);
  const showCompare = priceValue !== null && compareValue !== null && compareValue > priceValue;
  const off = discountPercent(priceValue, compareValue);
  const status = stockStatus(stock, lowStockThreshold);

  return (
    <div role="group" aria-label="Live product preview" className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="relative">
        {hasImage && imageUrl
          ? <ProductImage src={imageUrl} className="aspect-[4/3]" />
          : (
            <div className="grid aspect-[4/3] place-items-center bg-muted">
              <span className="flex flex-col items-center gap-1.5 text-xs text-muted-foreground"><ImageIcon className="size-7 text-muted-foreground/60" aria-hidden />No image added</span>
            </div>
          )}
        {off > 0 && <span className="absolute left-2.5 top-2.5 rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">{off}% off</span>}
      </div>
      <div className="grid gap-2 p-3.5">
        <p className="truncate text-xs text-muted-foreground">{cat || <span className="italic">No category</span>}</p>
        <p className={cn("line-clamp-2 break-words text-sm font-medium", !name && "font-normal italic text-muted-foreground")}>{name || "Product name not added yet"}</p>
        <p className="flex items-baseline gap-2">
          {priceValue !== null
            ? <span className="text-[15px] font-semibold tabular-nums">{formatMoney(priceValue)}</span>
            : <span className="text-sm italic text-muted-foreground">Selling price not set</span>}
          {showCompare && compareValue !== null && <s className="text-xs tabular-nums text-muted-foreground">{formatMoney(compareValue)}</s>}
        </p>
        <span className={cn("inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", STOCK_STYLE[status.kind])}>
          <span aria-hidden className="size-1.5 rounded-full bg-current" />
          {status.label}
          {status.detail && <span className="font-normal opacity-80">· {status.detail}</span>}
        </span>
      </div>
    </div>
  );
}
