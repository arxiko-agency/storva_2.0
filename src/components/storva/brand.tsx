import { cn } from "@/lib/utils";
import storvaLogo from "@/assets/storva-logo.png";

export function Logo({ tone = "default" }: { tone?: "default" | "inverse" }) {
  return (
    <a href="/#top" className="flex items-center" aria-label="STORVA home">
      <img
        src={storvaLogo}
        alt="STORVA"
        width={1425}
        height={260}
        draggable={false}
        decoding="async"
        className={cn(
          "h-6 w-auto select-none object-contain sm:h-8 md:h-9",
          tone === "inverse" && "brightness-0 invert",
        )}
      />
    </a>
  );
}

export function Eyebrow({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "inverse" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em]",
        tone === "inverse" ? "text-primary-glow" : "text-primary",
      )}
    >
      <span className={cn("h-px w-6", tone === "inverse" ? "bg-primary-glow/60" : "bg-primary/50")} />
      {children}
    </span>
  );
}
