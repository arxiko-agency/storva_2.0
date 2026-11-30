export const PRODUCT_FORM_RULES = {
  maxImages: 10,
  minPrice: 0,
} as const;

export function validateProductForm(values: Record<string, unknown> = {}) {
  const errors: Record<string, string> = {};
  const title = String(values.title ?? "").trim();

  if (!title) {
    errors.title = "Product title is required";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
