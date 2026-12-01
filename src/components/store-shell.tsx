import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard, Package, ShoppingBag, Users, Palette, ChartNoAxesCombined, Sparkles, MessageCircle,
  CreditCard, Bell, Settings, LogOut, Loader2, X, ShoppingBasket, ArrowUpRight, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { NotificationBell } from "@/components/notification-bell";
import { Brand } from "@/components/storva-brand";
import { isMobileVerified } from "@/lib/mobile-verification";
import { Button } from "@/components/ui/button";

const COLLAPSE_KEY = "storva.sidebar.collapsed";
const MOBILE_QUERY = "(max-width: 900px)";

const NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, group: "MAIN" },
  { to: "/products", label: "Products", icon: Package, group: "MAIN" },
  { to: "/orders", label: "Orders", icon: ShoppingBag, group: "MAIN" },
  { to: "/customers", label: "Customers", icon: Users, group: "MAIN" },
  { to: "/design", label: "Store Builder", icon: Palette, group: "GROWTH" },
  { to: "/analytics", label: "Analytics", icon: ChartNoAxesCombined, group: "GROWTH" },
  { to: "/ai-studio", label: "AI Studio", icon: Sparkles, group: "GROWTH" },
  { to: "/whatsapp", label: "WhatsApp", icon: MessageCircle, group: "GROWTH" },
  { to: "/billing", label: "Subscription & Plans", icon: CreditCard, group: "BUSINESS" },
  { to: "/notifications", label: "Notifications", icon: Bell, group: "BUSINESS" },
  { to: "/settings", label: "Settings", icon: Settings, group: "ACCOUNT" },
] as const;

export function StoreShell({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [storeName, setStoreName] = useState("My Store");
  const [storeSlug, setStoreSlug] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileState, setMobileState] = useState<"checking" | "ok">("checking");
  const client = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  // Restore the desktop collapsed/expanded choice (storage can be unavailable, so never rely on it).
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  // Close the mobile slide-out on route change and when Escape is pressed.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // While the mobile drawer is open, keep the page behind it from scrolling.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // If the window grows past the mobile breakpoint while the drawer is open, close it.
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => {
      if (!e.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  function toggleSidebar() {
    if (window.matchMedia(MOBILE_QUERY).matches) {
      setOpen((v) => !v);
      return;
    }
    setCollapsed((v) => {
      const next = !v;
      try {
        window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setEmail(data.session?.user.email ?? null);
      setReady(true);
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

  async function signOut() {
    await client.cancelQueries();
    client.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/login", replace: true });
  }

  if (!ready || !email || mobileState !== "ok") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background" role="status" aria-live="polite">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  const initial = email.trim().charAt(0).toUpperCase() || "S";
  const current = NAV.find((n) => location.pathname === n.to || location.pathname.startsWith(`${n.to}/`));

  return (
    <div className="dashboard">
      <aside
        id="dashboard-sidebar"
        aria-label="Sidebar"
        className={`print-hidden dashboard-sidebar${open ? " sidebar-open" : ""}${collapsed ? " is-collapsed" : ""}`}
      >
        <div className="sidebar-brand">
          <Link to="/" aria-label="STORVA home" className="sidebar-logo">
            <span className="sidebar-logo-full">
              <Brand />
            </span>
            <span className="sidebar-logo-mark" aria-hidden="true">S</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close navigation"
            className="mobile-menu"
            onClick={() => setOpen(false)}
          >
            <X />
          </Button>
        </div>

        <div className="store-switch" title={storeName}>
          <span className="store-icon" aria-hidden="true">
            <ShoppingBasket />
          </span>
          <div className="min-w-0 flex-1">
            <strong title={storeName}>{storeName}</strong>
            <span title={email}>{storeSlug ? `/shop/${storeSlug}` : email}</span>
          </div>
        </div>

        <nav aria-label="Store navigation" className="min-w-0">
          {(["MAIN", "GROWTH", "BUSINESS", "ACCOUNT"] as const).map((group) => {
            const items = NAV.filter((n) => n.group === group);
            if (!items.length) return null;
            return (
              <div className="nav-group" key={group}>
                <span className="nav-group-label">{group}</span>
                <span className="nav-group-rule" aria-hidden="true" />
                {items.map((n) => (
                  <Button
                    asChild
                    variant="ghost"
                    key={n.to}
                    className={current?.to === n.to ? "sidebar-link selected" : "sidebar-link"}
                  >
                    <Link
                      to={n.to}
                      title={n.label}
                      aria-current={current?.to === n.to ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      <n.icon />
                      <span className="truncate">{n.label}</span>
                    </Link>
                  </Button>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <span className="sidebar-avatar" title={email} aria-hidden="true">{initial}</span>
          <div className="plan-note">
            <div>
              <strong>Account & Plan</strong>
              <span className="small">{initial}</span>
            </div>
            <p className="truncate" title={email}>
              {email}
            </p>
            <Button asChild variant="outline">
              <Link to="/billing" onClick={() => setOpen(false)}>
                Subscription & Plans <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <Button variant="ghost" className="sidebar-link sidebar-logout" title="Log out" onClick={() => void signOut()}>
            <LogOut />
            <span className="truncate">Log out</span>
          </Button>
        </div>
      </aside>

      {open && <div className="sidebar-scrim print-hidden" onClick={() => setOpen(false)} />}

      <div className="dashboard-main">
        <header className="dashboard-top print-hidden">
          <div className="min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="sidebar-toggle shrink-0"
              aria-label={collapsed ? "Show sidebar" : "Hide sidebar"}
              aria-controls="dashboard-sidebar"
              aria-expanded={open || !collapsed}
              title={collapsed ? "Show sidebar" : "Hide sidebar"}
              onClick={toggleSidebar}
            >
              {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            </Button>
            <span className="breadcrumb truncate">
              <span className="truncate">{storeName}</span>
              <span>/</span>
              <strong>{current?.label ?? "Workspace"}</strong>
            </span>
          </div>
          <div className="dashboard-top-actions shrink-0">
            <NotificationBell />
            <span className="user-avatar" title={email}>
              {initial}
            </span>
          </div>
        </header>

        <main className="dashboard-content">
          <div className="workspace-slot">{children}</div>
          <footer className="dashboard-footer print-hidden">
            <span>© 2026 STORVA</span>
            <span>Small steps. Real possibilities.</span>
          </footer>
        </main>
      </div>
    </div>
  );
    }
