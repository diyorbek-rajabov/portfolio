"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Settings,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

import { adminApi } from "@/lib/admin/client";
import { cn } from "@/lib/utils";
import type { AdminUser, DashboardData } from "@/types/api";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/skills", label: "Skills", icon: Layers },
  { href: "/admin/experience", label: "Experience", icon: Briefcase },
  { href: "/admin/education", label: "Education", icon: GraduationCap },
  { href: "/admin/services", label: "Services", icon: Sparkles },
  { href: "/admin/messages", label: "Messages", icon: Mail, badge: true },
  { href: "/admin/profile", label: "Profile", icon: UserRound },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface AdminContextValue {
  user: AdminUser;
  unread: number;
  refreshUnread: () => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminShell");
  return ctx;
}

function Sidebar({ unread, onNavigate }: { unread: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex flex-1 flex-col gap-0.5">
      <p className="label-mono mb-2 px-3 text-[10px] text-subtle">Manage</p>
      {NAV.map(({ href, label, icon: Icon, badge }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex h-9 items-center gap-3 rounded-[9px] px-3 text-[13px] transition-colors",
              active ? "bg-white/[0.06] text-fg" : "text-muted hover:bg-white/[0.03] hover:text-fg",
            )}
          >
            {active && <motion.span layoutId="admin-nav" className="absolute inset-y-2 left-0 w-0.5 rounded-full bg-accent" />}
            <Icon className={cn("size-4", active && "text-accent")} strokeWidth={1.75} />
            {label}
            {badge && unread > 0 && (
              <span className="ml-auto rounded-full bg-accent px-1.5 py-px font-mono text-[10px] font-semibold text-[#03110d]">
                {unread}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [unread, setUnread] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    adminApi
      .get<AdminUser>("auth/me/")
      .then(setUser)
      .catch(() => router.replace("/admin/login"));
  }, [router]);

  const refreshUnread = useCallback(() => {
    adminApi
      .get<DashboardData>("admin/dashboard/")
      .then((d) => setUnread(d.stats.unread_messages))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (user) refreshUnread();
  }, [user, refreshUnread, pathname]);

  const logout = async () => {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
    router.refresh();
  };

  if (!user) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="size-6 animate-spin text-accent" aria-label="Loading" />
      </div>
    );
  }

  const brand = (
    <Link href="/admin" className="flex items-center gap-3 px-2">
      <span className="flex size-8 items-center justify-center rounded-[8px] border border-accent/40 bg-accent/10 font-mono text-[11px] font-bold text-accent">
        ⌘
      </span>
      <span className="leading-tight">
        <span className="block text-[13px] font-semibold">Portfolio CMS</span>
        <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">admin console</span>
      </span>
    </Link>
  );

  const footer = (
    <div className="space-y-1 border-t border-line pt-4">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-9 items-center gap-3 rounded-[9px] px-3 text-[13px] text-muted transition-colors hover:bg-white/[0.03] hover:text-fg"
      >
        <ExternalLink className="size-4" strokeWidth={1.75} /> View site
      </a>
      <button
        type="button"
        onClick={logout}
        disabled={loggingOut}
        className="flex h-9 w-full items-center gap-3 rounded-[9px] px-3 text-[13px] text-muted transition-colors hover:bg-danger/10 hover:text-danger"
      >
        {loggingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" strokeWidth={1.75} />} Log out
      </button>
      <div className="mt-3 flex items-center gap-3 rounded-[10px] border border-line bg-white/[0.02] p-2.5">
        <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-[12px] font-bold text-[#03110d]">
          {user.username.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-[13px] font-medium">{user.username}</span>
          <span className="block truncate text-[11px] text-subtle">{user.is_superuser ? "Superuser" : "Staff"}</span>
        </span>
      </div>
    </div>
  );

  return (
    <AdminContext.Provider value={{ user, unread, refreshUnread }}>
      <div className="min-h-dvh bg-[#06080b]">
        {/* desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col gap-6 border-r border-line bg-bg px-3 py-5 lg:flex">
          {brand}
          <Sidebar unread={unread} />
          {footer}
        </aside>

        {/* mobile drawer */}
        <AnimatePresence>
          {drawer && (
            <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="absolute inset-0 bg-black/70" onClick={() => setDrawer(false)} aria-hidden />
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", stiffness: 400, damping: 40 }}
                className="relative flex h-full w-[264px] flex-col gap-6 border-r border-line bg-bg px-3 py-5"
              >
                <div className="flex items-center justify-between">
                  {brand}
                  <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="p-2 text-muted">
                    <X className="size-4" />
                  </button>
                </div>
                <Sidebar unread={unread} onNavigate={() => setDrawer(false)} />
                {footer}
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="lg:pl-[248px]">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-[#06080b]/85 px-4 backdrop-blur-xl md:px-8">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawer(true)}
              className="flex size-9 items-center justify-center rounded-[9px] border border-line lg:hidden"
            >
              <Menu className="size-4" />
            </button>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
              admin <span className="text-line-strong">/</span>{" "}
              <span className="text-muted">{pathname.split("/")[2] || "dashboard"}</span>
            </p>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-subtle sm:flex">
                <span className="size-1.5 animate-pulse-dot rounded-full bg-accent" /> API connected
              </span>
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1200px] px-4 py-8 md:px-8 md:py-10">{children}</main>
        </div>
      </div>
    </AdminContext.Provider>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.03em] md:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 text-[14px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
