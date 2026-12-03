/**
 * STORVA subscription plans — the single source for the pricing section.
 * Real configured limits: Free (25), Growth (100), Pro (1,000), Enterprise (Unlimited).
 */
export type Plan = {
  id: "free" | "starter" | "growth" | "pro" | "enterprise";
  name: string;
  /** Shown exactly as written. */
  price: string;
  /** Yearly price as configured in the plans table (10 x monthly). */
  yearlyPrice: string;
  /** Numeric price value for computation */
  priceNumber: number;
  /** Set only when confirmed; omitted means "not published yet". */
  productLimit: number;
  /** e.g. "month" — omitted while no billing interval is configured. */
  billingInterval?: string;
  summary: string;
  orderLimitText: string;
  storageText: string;
  aiCreditsText: string;
  features: { text: string; included: boolean; highlight?: boolean }[];
  cta: { label: string; href: string };
  recommended?: boolean;
  trialDays?: number;
};

/** Sign-up destination for the selected pricing tier. */
export const SIGNUP_HREF = (planId: Plan["id"]) => `/signup?plan=${planId}`;

export const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    yearlyPrice: "₹0",
    priceNumber: 0,
    productLimit: 25,
    summary: "Start your online store for free with up to 25 products.",
    orderLimitText: "50 orders / month",
    storageText: "100 MB media storage",
    aiCreditsText: "20 basic AI requests / mo",
    features: [
      { text: "Up to 25 Products", included: true, highlight: true },
      { text: "Storefront with your own link (/shop/name)", included: true },
      { text: "Live Store Designer & custom pages", included: true },
      { text: "Cash on Delivery checkout", included: true },
      { text: "Order & customer management", included: true },
      { text: "GST invoices, analytics & CSV reports", included: true },
      { text: "Order & low-stock notifications", included: true },
      { text: "20 AI requests / month (titles, descriptions, SEO, categories, prices)", included: true },
      { text: "Product details from photos", included: false },
      { text: "Marketing copy & social captions", included: false },
    ],
    cta: { label: "Start for Free", href: SIGNUP_HREF("free") },
  },
  {
    id: "growth",
    name: "Growth",
    price: "₹249",
    yearlyPrice: "₹2,490",
    priceNumber: 249,
    productLimit: 100,
    billingInterval: "month",
    summary: "More room to grow, plus AI product details from photos.",
    orderLimitText: "500 orders / month",
    storageText: "1 GB media storage",
    aiCreditsText: "200 AI requests / mo",
    trialDays: 14,
    features: [
      { text: "Up to 100 Products", included: true, highlight: true },
      { text: "500 Orders per month", included: true },
      { text: "1 GB Media Storage", included: true },
      { text: "Everything in Free", included: true },
      { text: "200 AI requests / month", included: true },
      { text: "Product details from photos", included: true, highlight: true },
      { text: "Marketing copy & social captions", included: false },
    ],
    cta: { label: "Choose Growth", href: SIGNUP_HREF("growth") },
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹899",
    yearlyPrice: "₹8,990",
    priceNumber: 899,
    productLimit: 1000,
    billingInterval: "month",
    summary: "High limits and the full AI toolkit for scaling stores.",
    orderLimitText: "5,000 orders / month",
    storageText: "10 GB media storage",
    aiCreditsText: "1,000 AI requests / mo",
    trialDays: 14,
    recommended: true,
    features: [
      { text: "Up to 1,000 Products", included: true, highlight: true },
      { text: "5,000 Orders per month", included: true },
      { text: "10 GB Media Storage", included: true },
      { text: "Everything in Growth", included: true },
      { text: "1,000 AI requests / month", included: true },
      { text: "Marketing copy & social captions", included: true, highlight: true },
      { text: "English, Malayalam & Hindi AI copy", included: true },
    ],
    cta: { label: "Choose Pro", href: SIGNUP_HREF("pro") },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "₹2,499",
    yearlyPrice: "₹24,990",
    priceNumber: 2499,
    productLimit: 10000,
    billingInterval: "month",
    summary: "Everything in Pro with no product or order limits.",
    orderLimitText: "Unlimited orders",
    storageText: "50 GB media storage",
    aiCreditsText: "5,000 AI requests / mo",
    features: [
      { text: "Unlimited Products & Orders", included: true, highlight: true },
      { text: "50 GB Media Storage", included: true },
      { text: "5,000 AI requests / month", included: true },
      { text: "AI product recommendations", included: true },
      { text: "Everything in Pro", included: true },
    ],
    cta: { label: "Choose Enterprise", href: SIGNUP_HREF("enterprise") },
  },
];
