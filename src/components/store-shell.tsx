import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard, Package, ShoppingBag, Users, Palette, ChartNoAxesCombined, Sparkles, MessageCircle,
  CreditCard, Bell, Settings, LogOut, Loader2, ChevronDown, ExternalLink,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { NotificationBell } from "@/components/notification-bell";
import { Brand } from "@/components/storva-brand";
import { isMobileVerified } from "@/lib/mobile-verification";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import "./storva-dashboard.css";

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: Package },
  { to: "/orders", label: "Orders", icon: ShoppingBag },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/design", label: "Store Builder", icon: Palette },
  { to: "/analytics", label: "Analytics", icon: ChartNoAxesCombined },
  { to: "/ai-studio", label: "AI Studio", icon: Sparkles },
  { to: "/whatsapp", label: "WhatsApp", icon: MessageCircle },
  { to: "/billing", label: "Subscription & Plans", icon: CreditCard },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

const TOP_NAV = NAV.filter((n) => ["/dashboard", "/products", "/orders", "/customers", "/analytics"].includes(n.to));
const TAB_NAV = NAV.filter((n) => ["/dashboard", "/products", "/orders", "/analytics", "/ai-studio"].includes(n.to));

export function StoreShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [storeName, setStoreName] = useState("My Store");
  const [storeSlug, setStoreSlug] = useState<string | null>(null);
  const [mobileState, setMobileState] = useState<"checking" | "ok">("checking");
  const [loadFailed, setLoadFailed] = useState(false);
  const client = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setEmail(data.session?.user.email ?? null);
      setReady(true);
    }).catch(() => {
      if (active) setLoadFailed(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
      setReady(true);
      if (!session) client.clear();
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [client]);

  useEffect(() => {
    if (ready && !email) {
      void navigate({ to: "/login", search: { redirect: location.href }, replace: true });
    }
  }, [ready, email, navigate, location.href]);

  useEffect(() => {
    if (!email) return;
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      if (data.user && !isMobileVerified(data.user)) {
        void navigate({ to: "/verify-mobile", search: { redirect: location.href }, replace: true });
        return;
      }
      setMobileState("ok");
    }).catch(() => {
      if (active) setLoadFailed(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [email]);

  useEffect(() => {
    if (!email) return;
    let active = true;
    supabase
      .from("profiles")
      .select("store_name, store_slug")
      .maybeSingle()
      .then(({ data }) => {
        if (!active || !data) return;
        if (data.store_name) setStoreName(data.store_name);
        setStoreSlug(data.store_slug ?? null);
      });
    return () => {
      active = false;
    };
  }, [email]);

  const loading = !ready || !email || mobileState !== "ok";

  // Never spin forever: after 15 seconds offer a retry instead.
  useEffect(() => {
    if (!loading) {
      setLoadFailed(false);
      return;
    }
    const timer = window.setTimeout(() => setLoadFailed(true), 15000);
    return () => window.clearTimeout(timer);
  }, [loading]);

  async function signOut() {
    await client.cancelQueries();
    client.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/login", replace: true });
  }

  if (!ready || !email || mobileState !== "ok") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-6 text-center" role="status" aria-live="polite">
        {loadFailed ? (
          <>
            <p>We could not load your store. Check your connection and try again.</p>
            <Button onClick={() => window.location.reload()}>Try again</Button>
            <Button asChild variant="link"><a href="/login">Go to sign in</a></Button>
          </>
        ) : (
          <Loader2 className="size-6 animate-spin text-primary" />
        )}
      </div>
    );
  }

  const initial = email.trim().charAt(0).toUpperCase() || "S";
  const isCurrent = (to: string) => location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <div className="sv">
      <header className="sv-top print-hidden">
        <Link to="/dashboard" aria-label="STORVA dashboard" className="sv-logo">
          <Brand />
        </Link>

        <nav className="sv-nav" aria-label="Store navigation">
          {TOP_NAV.map((n) => (
            <Link key={n.to} to={n.to} className={isCurrent(n.to) ? "on" : ""} aria-current={isCurrent(n.to) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="sv-actions">
          <NotificationBell />
          <DropdownMenu>
            <DropdownMenuTrigger className="sv-profile" aria-label="Account menu">
              <span className="sv-avatar">{initial}</span>
              <span className="sv-who">
                <strong>{storeName}</strong>
                <small>{storeSlug ? `/shop/${storeSlug}` : email}</small>
              </span>
              <ChevronDown className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {NAV.map((n) => (
                <DropdownMenuItem asChild key={n.to}>
                  <Link to={n.to} aria-current={isCurrent(n.to) ? "page" : undefined}>
                    <n.icon />
                    {n.label}
                  </Link>
                </DropdownMenuItem>
              ))}
              {storeSlug && (
                <DropdownMenuItem asChild>
                  <a href={`/shop/${storeSlug}`} target="_blank" rel="noreferrer">
                    <ExternalLink />
                    View live store
                  </a>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => void signOut()}>
                <LogOut />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="dashboard-content sv-content">
        <div className="workspace-slot">{children}</div>
        <footer className="dashboard-footer print-hidden">
          <span>© 2026 STORVA</span>
          <span>Small steps. Real possibilities.</span>
        </footer>
      </main>

      <nav className="sv-tabs print-hidden" aria-label="Quick navigation">
        {TAB_NAV.map((n) => (
          <Link key={n.to} to={n.to} className={isCurrent(n.to) ? "on" : ""}>
            <n.icon />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
            }
