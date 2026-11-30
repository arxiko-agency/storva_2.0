export function parseAmount(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[^0-9.-]/g, "");
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function discountPercent(price: unknown, compareAtPrice: unknown): number {
  const p = parseAmount(price);
  const c = parseAmount(compareAtPrice);
  if (c <= 0 || p <= 0 || p >= c) return 0;
  return Math.round(((c - p) / c) * 100);
}

export function stockStatus(stock: unknown): {
  label: string;
  inStock: boolean;
  lowStock: boolean;
} {
  if (stock === null || stock === undefined || stock === "") {
    return { label: "In stock", inStock: true, lowStock: false };
  }
  const qty = Number(stock);
  if (!Number.isFinite(qty)) {
    return { label: "In stock", inStock: true, lowStock: false };
  }
  if (qty <= 0) {
    return { label: "Out of stock", inStock: false, lowStock: false };
  }
  if (qty <= 5) {
    return { label: `Low stock (${qty})`, inStock: true, lowStock: true };
  }
  return { label: "In stock", inStock: true, lowStock: false };
}

export function classifySaveProblem(error: unknown): string {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  const lower = msg.toLowerCase();

  if (!lower) return "Could not save product. Please try again.";
  if (lower.includes("network") || lower.includes("fetch")) {
    return "Network error while saving. Check your connection and try again.";
  }
  if (lower.includes("permission") || lower.includes("unauthorized") || lower.includes("403")) {
    return "You do not have permission to save this product.";
  }
  if (lower.includes("duplicate") || lower.includes("unique") || lower.includes("23505")) {
    return "A product with this detail already exists.";
  }
  return msg;
}

export function validateProductForm(input: Record<string, unknown> = {}) {
  const errors: Record<string, string> = {};
  const title = String(input.title ?? "").trim();

  if (!title) {
    errors.title = "Product title is required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export const PRODUCT_FORM_RULES = {
  maxImages: 10,
  minPrice: 0,
} as const;
