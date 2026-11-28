import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The STORVA premium button system. It wraps the project's own Button, so keyboard focus, `asChild`, `form`, `type`
 * and every other native attribute keep working, and only changes the look. To change the look everywhere, edit the
 * class strings below (the emerald colour is the one place to change the primary colour).
 *
 *   primary   – emerald green, white text. Main action (Save product).
 *   secondary – neutral background, subtle border.
 *   upload    – emerald-tinted outline with an upload icon. Choose / replace an image.
 *   cancel    – quiet and borderless-looking. Cancel / dismiss.
 *   danger    – quiet, turns red on hover. Remove.
 */
export type StorvaTone = "primary" | "secondary" | "upload" | "cancel" | "danger";

type ButtonProps = ComponentProps<typeof Button>;

const VARIANT: Record<StorvaTone, ButtonProps["variant"]> = { primary: "default", secondary: "outline", upload: "outline", cancel: "ghost", danger: "ghost" };

const BASE = "gap-2 rounded-md font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out focus-visible:ring-[3px] active:translate-y-px disabled:opacity-100 motion-reduce:transition-none motion-reduce:active:translate-y-0";

const TONE: Record<StorvaTone, string> = {
  primary: "border border-emerald-700/40 bg-emerald-600 text-white shadow-[0_1px_2px_rgb(4_120_87/0.30),inset_0_1px_0_rgb(255_255_255/0.14)] hover:bg-emerald-700 hover:shadow-[0_2px_6px_rgb(4_120_87/0.28),inset_0_1px_0_rgb(255_255_255/0.14)] active:bg-emerald-800 focus-visible:border-emerald-700 focus-visible:ring-emerald-600/30 disabled:border-transparent disabled:bg-emerald-600/40 disabled:text-white disabled:shadow-none",
  secondary: "border border-border bg-card text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] hover:border-foreground/25 hover:bg-muted/60 active:bg-muted focus-visible:border-foreground/30 focus-visible:ring-foreground/15 disabled:bg-muted/50 disabled:text-muted-foreground disabled:shadow-none",
  upload: "border border-emerald-600/30 bg-emerald-50 text-emerald-800 hover:border-emerald-600/60 hover:bg-emerald-100 active:bg-emerald-100/70 focus-visible:border-emerald-600 focus-visible:ring-emerald-600/25 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20 [&_svg]:transition-transform hover:[&_svg]:-translate-y-0.5 motion-reduce:hover:[&_svg]:translate-y-0 disabled:border-border disabled:bg-muted/50 disabled:text-muted-foreground",
  cancel: "border border-border/70 bg-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground active:bg-muted focus-visible:border-foreground/30 focus-visible:ring-foreground/15 disabled:text-muted-foreground/60",
  danger: "border border-transparent bg-transparent text-muted-foreground hover:bg-destructive/10 hover:text-destructive active:bg-destructive/15 focus-visible:ring-destructive/25 disabled:text-muted-foreground/60",
};

/** While loading the button is disabled but should still look "on", not greyed out. */
const LOADING: Partial<Record<StorvaTone, string>> = {
  primary: "disabled:bg-emerald-600",
  secondary: "disabled:bg-card disabled:text-foreground",
  upload: "disabled:border-emerald-600/30 disabled:bg-emerald-50 disabled:text-emerald-800 dark:disabled:bg-emerald-500/10 dark:disabled:text-emerald-300",
};

// 44px tall on phones (comfortable to tap), 40px on larger screens.
const SIZE = {
  default: "h-11 px-5 text-sm has-[>svg]:px-5 sm:h-10",
  sm: "h-10 px-3.5 text-[13px] has-[>svg]:px-3.5 sm:h-9",
  icon: "size-10 p-0 has-[>svg]:p-0 sm:size-9",
};

type Props = Omit<ButtonProps, "variant" | "size"> & {
  tone?: StorvaTone;
  size?: keyof typeof SIZE;
  /** Disables the button, shows a spinner in place of the icon, and sets aria-busy. */
  loading?: boolean;
  /** Replaces the label while loading, for example "Saving…". */
  loadingText?: string;
  /** Leading icon. Swapped for a spinner while loading. */
  icon?: ReactNode;
};

export function StorvaButton({ tone = "secondary", size = "default", loading = false, loadingText, icon, disabled, className, children, type = "button", ...rest }: Props) {
  return (
    <Button
      type={type}
      variant={VARIANT[tone]}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-tone={tone}
      className={cn(BASE, TONE[tone], SIZE[size], loading && LOADING[tone], className)}
      {...rest}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : icon}
      {loading && loadingText ? loadingText : children}
    </Button>
  );
}
