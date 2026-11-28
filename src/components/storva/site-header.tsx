import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

import { Link } from "@tanstack/react-router";

import { useSignedIn } from "@/hooks/use-signed-in";
import { cn } from "@/lib/utils";
import { Logo } from "./brand";

const navLinks = [
  { href: "/#services", label: "Services" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const signedIn = useSignedIn();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 transition-all duration-300",
        scrolled || open
          ? "border-b border-border/70 bg-background/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-1 rounded-full border border-border/70 bg-card/60 p-1 text-sm font-medium text-muted-foreground shadow-soft backdrop-blur md:flex">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-4 py-1.5 transition-colors hover:bg-secondary hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to={signedIn ? "/dashboard" : "/login"}
            className="hidden rounded-full px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            {signedIn ? "My dashboard" : "Log in"}
          </Link>
          <a
            href="/#start"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary-gradient px-4 py-2 text-sm font-semibold text-primary-foreground shadow-cta transition-transform hover:-translate-y-0.5"
          >
            Start for free <ArrowUpRight className="size-4" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-9 place-items-center rounded-full border border-border bg-card text-foreground md:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-border/70 px-5 pb-5 pt-2 md:hidden animate-in fade-in slide-in-from-top-2">
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-border/60 py-3.5 text-base font-medium"
            >
              {l.label}
              <ArrowUpRight className="size-4 text-muted-foreground" />
            </a>
          ))}
          <Link
            to={signedIn ? "/dashboard" : "/login"}
            onClick={() => setOpen(false)}
            className="flex items-center justify-between py-3.5 text-base font-medium"
          >
            {signedIn ? "My dashboard" : "Log in"}
            <ArrowUpRight className="size-4 text-muted-foreground" />
          </Link>
        </nav>
      )}
    </header>
  );
}
