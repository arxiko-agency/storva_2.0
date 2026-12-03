import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireVerifiedUser } from "@/integrations/supabase/verified-user-middleware";

const progressSchema = z.object({
  step: z.number().int().min(1).max(5),
  draft: z.record(z.string(), z.unknown()),
});

const storeSlugSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/, "Use 3–40 lowercase letters, numbers or hyphens."),
});

const completeSchema = z.object({
  storeName: z.string().trim().min(1).max(80),
  storeSlug: z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/),
  callingCode: z.string().trim().max(8).optional().nullable(),
  phone: z.string().trim().max(32).optional().nullable(),
  streetAddress: z.string().trim().max(240).optional().nullable(),
  city: z.string().trim().max(100).optional().nullable(),
  state: z.string().trim().max(100).optional().nullable(),
  pinCode: z.string().trim().max(20).optional().nullable(),
  countryName: z.string().trim().max(100).optional().nullable(),
  countryCode: z.string().trim().max(3).optional().nullable(),
  currency: z.string().trim().regex(/^[A-Z]{3}$/).optional().nullable(),
  timezone: z.string().trim().max(100).optional().nullable(),
  category: z.string().trim().max(100).optional().nullable(),
  recommendedTheme: z.string().trim().max(100).optional().nullable(),
  referralSource: z.string().trim().max(100).optional().nullable(),
  storeDescription: z.string().trim().max(1000).optional().nullable(),
  taxInclusive: z.boolean().optional(),
  defaultTaxRate: z.number().min(0).max(100).optional(),
  taxRegistrationId: z.string().trim().max(64).optional().nullable(),
});

/** Read the signed-in merchant's saved onboarding progress. */
export const getOnboardingProgress = createServerFn({ method: "GET" })
  .middleware([requireVerifiedUser])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .single();
    if (error) throw new Error("Could not load your store setup progress.");
    const profile = data as typeof data & {
      onboarding_completed?: boolean;
      onboarding_step?: number;
      onboarding_draft?: Record<string, unknown> | null;
    };
    return {
      ...profile,
      onboarding_completed: profile.onboarding_completed ?? false,
      onboarding_step: profile.onboarding_step ?? 1,
      onboarding_draft: profile.onboarding_draft ?? {},
    };
  });

/** Save resumable onboarding progress to the merchant's own profile row. */
export const saveOnboardingProgress = createServerFn({ method: "POST" })
  .middleware([requireVerifiedUser])
  .inputValidator((input: unknown) => progressSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("profiles")
      .update({ onboarding_step: data.step, onboarding_draft: data.draft } as never)
      .eq("id", context.userId);
    if (error) throw new Error("Could not save your store setup progress.");
    return { ok: true };
  });

/** Check a requested .storva.in subdomain, excluding the current merchant's own profile. */
export const checkStoreSlugAvailability = createServerFn({ method: "GET" })
  .middleware([requireVerifiedUser])
  .inputValidator((input: unknown) => storeSlugSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: existing, error } = await context.supabase
      .from("profiles")
      .select("id")
      .eq("store_slug", data.slug)
      .neq("id", context.userId)
      .maybeSingle();
    if (error) throw new Error("Could not check this STORVA store address right now.");
    return { available: !existing, hostname: `${data.slug}.storva.in` };
  });

/** Persist final store details and mark the merchant's onboarding complete. */
export const completeOnboarding = createServerFn({ method: "POST" })
  .middleware([requireVerifiedUser])
  .inputValidator((input: unknown) => completeSchema.parse(input))
  .handler(async ({ context, data }) => {
    const { data: existing, error: lookupError } = await context.supabase
      .from("profiles")
      .select("id")
      .eq("store_slug", data.storeSlug)
      .neq("id", context.userId)
      .maybeSingle();
    if (lookupError) throw new Error("Could not verify this STORVA store address.");
    if (existing) throw new Error("That STORVA store address is already in use.");

    const {
      storeName,
      storeSlug,
      callingCode,
      streetAddress,
      pinCode,
      countryName,
      countryCode,
      taxInclusive,
      defaultTaxRate,
      taxRegistrationId,
      recommendedTheme,
      referralSource,
      storeDescription,
      ...remaining
    } = data;
    const update = {
      store_name: storeName,
      store_slug: storeSlug,
      calling_code: callingCode ?? null,
      phone: remaining.phone ?? null,
      street_address: streetAddress ?? null,
      city: remaining.city ?? null,
      state: remaining.state ?? null,
      pin_code: pinCode ?? null,
      country_name: countryName ?? null,
      country_code: countryCode ?? null,
      currency: remaining.currency ?? null,
      timezone: remaining.timezone ?? null,
      category: remaining.category ?? null,
      recommended_theme: recommendedTheme ?? null,
      referral_source: referralSource ?? null,
      store_description: storeDescription ?? null,
      tax_inclusive: taxInclusive ?? true,
      default_tax_rate: defaultTaxRate ?? 18,
      tax_registration_id: taxRegistrationId ?? null,
      onboarding_completed: true,
      onboarding_step: 5,
      onboarding_draft: null,
    };
    const { error } = await context.supabase
      .from("profiles")
      .update(update as never)
      .eq("id", context.userId);
    if (error) {
      throw new Error(error.code === "23505" ? "That STORVA store address is already in use." : "Could not finish setting up your store.");
    }
    return { ok: true, storeSlug, storeUrl: `https://${storeSlug}.storva.in` };
  });
