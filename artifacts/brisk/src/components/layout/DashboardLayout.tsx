import React, { useState, useEffect, useCallback } from "react";
import { useUser, useClerk } from "@clerk/react";
import { useAuth } from "@clerk/react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/lib/theme";
import {
  LayoutDashboard, FolderKanban, CheckSquare, Calendar, Video,
  DollarSign, FileText, Users, UserSquare, StickyNote,
  Bell, CreditCard, Settings as SettingsIcon, LogOut,
  ChevronLeft, ChevronRight, Search, X, Zap, Clock, AlertTriangle,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link, useLocation, useLocation as useNav } from "wouter";
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput,
  CommandItem, CommandList, CommandShortcut,
} from "@/components/ui/command";

// ── Types ─────────────────────────────────────────────────────────────────────

interface SubInfo {
  plan: string;
  isOnTrial: boolean;
  isTrialExpired: boolean;
  trialDaysLeft: number;
  trialDays: number;
  limits: { projects: number | null; tasks: number | null; clients: number | null };
}

interface UsageInfo {
  projects: { used: number; limit: number | null };
  tasks:    { used: number; limit: number | null };
  clients:  { used: number; limit: number | null };
}

// ── Nav config ─────────────────────────────────────────────────────────────────

const NAV = [
  { href: "/dashboard",             icon: LayoutDashboard, label: "Home"      },
  { href: "/dashboard/projects",    icon: FolderKanban,    label: "Projects"  },
  { href: "/dashboard/tasks",       icon: CheckSquare,     label: "Tasks"     },
  { href: "/dashboard/calendar",    icon: Calendar,        label: "Calendar"  },
  { href: "/dashboard/meetings",    icon: Video,           label: "Meetings"  },
  { href: "/dashboard/finance",     icon: DollarSign,      label: "Finance"   },
  { href: "/dashboard/invoices",    icon: FileText,        label: "Invoices"  },
  { href: "/dashboard/employees",   icon: Users,           label: "Team"      },
  { href: "/dashboard/clients",     icon: UserSquare,      label: "Clients"   },
  { href: "/dashboard/notes",       icon: StickyNote,      label: "Notes"     },
  { href: "/dashboard/notifications",icon: Bell,           label: "Inbox"     },
];

const SIDEBAR_W = 228;
const SIDEBAR_COLLAPSED_W = 64;

const SEARCH_ITEMS = [
  { group: "Navigate", href: "/dashboard",               icon: LayoutDashboard, label: "Home"          },
  { group: "Navigate", href: "/dashboard/projects",      icon: FolderKanban,    label: "Projects"      },
  { group: "Navigate", href: "/dashboard/tasks",         icon: CheckSquare,     label: "Tasks"         },
  { group: "Navigate", href: "/dashboard/calendar",      icon: Calendar,        label: "Calendar"      },
  { group: "Navigate", href: "/dashboard/meetings",      icon: Video,           label: "Meetings"      },
  { group: "Navigate", href: "/dashboard/finance",       icon: DollarSign,      label: "Finance"       },
  { group: "Navigate", href: "/dashboard/invoices",      icon: FileText,        label: "Invoices"      },
  { group: "Navigate", href: "/dashboard/employees",     icon: Users,           label: "Team"          },
  { group: "Navigate", href: "/dashboard/clients",       icon: UserSquare,      label: "Clients"       },
  { group: "Navigate", href: "/dashboard/notes",         icon: StickyNote,      label: "Notes"         },
  { group: "Navigate", href: "/dashboard/notifications", icon: Bell,            label: "Notifications" },
  { group: "Settings", href: "/dashboard/billing",       icon: CreditCard,      label: "Billing"       },
  { group: "Settings", href: "/dashboard/settings",      icon: SettingsIcon,    label: "Settings"      },
];

// ── Component ──────────────────────────────────────────────────────────────────

export function DashboardLayout({ children, title }: { children: React.ReactNode; title?: string }) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { getToken } = useAuth();
  const [location, navigate] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { isDark } = useTheme();

  // Trial / subscription state
  const [subInfo, setSubInfo] = useState<SubInfo | null>(null);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // ── Fetch subscription + usage ──────────────────────────────────────────────

  const fetchSubAndUsage = useCallback(async () => {
    try {
      const token = await getToken();
      const headers = { Authorization: `Bearer ${token}` };
      const [subRes, usageRes] = await Promise.all([
        fetch("/api/billing/subscription", { headers }),
        fetch("/api/usage", { headers }),
      ]);
      if (subRes.ok)   setSubInfo(await subRes.json());
      if (usageRes.ok) setUsage(await usageRes.json());
    } catch { /* silent — non-critical */ }
  }, [getToken]);

  useEffect(() => {
    fetchSubAndUsage();
  }, [fetchSubAndUsage]);

  // ── ⌘K ─────────────────────────────────────────────────────────────────────

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // ── Helpers ─────────────────────────────────────────────────────────────────

  const isActive = (href: string) =>
    href === "/dashboard" ? location === "/dashboard" : location.startsWith(href);

  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.firstName?.[0] ?? "U";

  const sidebarW = collapsed ? SIDEBAR_COLLAPSED_W : SIDEBAR_W;
  const isExpired = subInfo?.isTrialExpired === true;
  const isOnTrial = subInfo?.isOnTrial === true;
  const isBillingPage = location === "/dashboard/billing";

  // ── Styles ──────────────────────────────────────────────────────────────────

  const cardBg     = isDark ? "rgba(22,22,22,0.95)" : "rgba(255,255,255,0.90)";
  const cardBorder = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid rgba(0,0,0,0.07)";

  // ── Usage bar helper ────────────────────────────────────────────────────────

  const UsageBar = ({ label, used, limit }: { label: string; used: number; limit: number | null }) => {
    if (limit === null) return null;
    const pct = Math.min(100, (used / limit) * 100);
    const isNearLimit = pct >= 80;
    const barColor = isNearLimit
      ? (isDark ? "#F87171" : "#EF4444")
      : (isDark ? "rgba(255,255,255,0.7)" : "#111");
    return (
      <div className="mb-2.5">
        <div className="flex justify-between items-center mb-1">
          <span className="text-[10px] text-gray-400">{label}</span>
          <span className={`text-[10px] font-semibold ${isNearLimit ? "text-red-400" : "text-gray-400"}`}>
            {used} / {limit}
          </span>
        </div>
        <div className="h-1 rounded-full overflow-hidden" style={{ background: isDark ? "rgba(255,255,255,0.08)" : "#E5E7EB" }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full rounded-full"
            style={{ background: barColor }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen" style={{ background: isDark ? "#0F0F0F" : "#F7F7F7", fontFamily: "'Inter', sans-serif" }}>

      {/* ── Floating glass sidebar ── */}
      <motion.aside
        animate={{ width: sidebarW }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        style={{
          position: "fixed", top: 12, left: 12, bottom: 12, width: sidebarW,
          background: cardBg, backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          border: cardBorder, borderRadius: 20,
          boxShadow: isDark ? "0 2px 8px rgba(0,0,0,0.4), 0 8px 32px rgba(0,0,0,0.3)" : "0 2px 8px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.05)",
          display: "flex", flexDirection: "column", padding: "14px 10px", zIndex: 40, overflow: "hidden",
        }}
      >
        {/* Logo row */}
        <div className="flex items-center justify-between mb-5 px-1">
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.15 }}
                className="flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded-lg bg-[#111] flex items-center justify-center shrink-0">
                  <img src="/logo.png" alt="" className="w-4 h-4" style={{ filter: "brightness(0) invert(1)" }} />
                </div>
                <span className="font-bold text-[15px] tracking-tight text-[#111] dark:text-white">Brisk</span>
              </motion.div>
            )}
            {collapsed && (
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="w-7 h-7 rounded-lg bg-[#111] flex items-center justify-center mx-auto"
              >
                <img src="/logo.png" alt="" className="w-4 h-4" style={{ filter: "brightness(0) invert(1)" }} />
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="p-1 rounded-lg text-gray-400 transition-colors"
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Nav items */}
        <nav className="flex-1 flex flex-col gap-0.5 overflow-y-auto">
          {NAV.map(({ href, icon: Icon, label }) => {
            const active = isActive(href);
            return (
              <Link key={href} href={href}>
                <motion.div
                  whileHover={{ x: active ? 0 : 2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="flex items-center rounded-xl cursor-pointer transition-all"
                  style={{
                    gap: collapsed ? 0 : 10,
                    padding: collapsed ? "9px" : "9px 10px",
                    justifyContent: collapsed ? "center" : "flex-start",
                    background: active ? (isDark ? "#fff" : "#111") : "transparent",
                    color: active ? (isDark ? "#111" : "#fff") : (isDark ? "#9CA3AF" : "#6B7280"),
                  }}
                  title={collapsed ? label : undefined}
                >
                  <Icon className="shrink-0" style={{ width: 16, height: 16, opacity: active ? 1 : 0.75 }} />
                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }} transition={{ duration: 0.15 }}
                        className="text-[13px] font-medium whitespace-nowrap overflow-hidden"
                      >
                        {label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Expand button when collapsed */}
        {collapsed && (
          <button
            onClick={() => setCollapsed(false)}
            className="mx-auto mt-2 p-2 rounded-xl text-gray-400 transition-colors"
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* ── Usage bars (only when expanded and usage loaded) ── */}
        <AnimatePresence>
          {!collapsed && usage && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="px-2 pt-3 pb-1"
              style={{ borderTop: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.05)" }}
            >
              <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400 mb-2.5 px-0.5">Usage</p>
              <UsageBar label="Projects" used={usage.projects.used} limit={usage.projects.limit} />
              <UsageBar label="Tasks"    used={usage.tasks.used}    limit={usage.tasks.limit}    />
              <UsageBar label="Clients"  used={usage.clients.used}  limit={usage.clients.limit}  />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom: settings + user */}
        <div className="mt-2 flex flex-col gap-0.5 border-t pt-3" style={{ borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
          {[
            { href: "/dashboard/billing",  icon: CreditCard,   label: "Billing"  },
            { href: "/dashboard/settings", icon: SettingsIcon, label: "Settings" },
          ].map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href}>
              <div
                className="flex items-center rounded-xl cursor-pointer transition-colors"
                style={{
                  gap: collapsed ? 0 : 10, padding: collapsed ? "8px" : "8px 10px",
                  justifyContent: collapsed ? "center" : "flex-start",
                  color: isDark ? "#9CA3AF" : "#6B7280",
                }}
                title={collapsed ? label : undefined}
                onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.06)" : "#F9FAFB")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                <Icon style={{ width: 15, height: 15, flexShrink: 0 }} />
                {!collapsed && <span className="text-[13px] font-medium">{label}</span>}
              </div>
            </Link>
          ))}

          {/* User avatar */}
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none mt-1 w-full">
              <div
                className="flex items-center rounded-xl transition-colors cursor-pointer"
                style={{ gap: collapsed ? 0 : 8, padding: collapsed ? "6px" : "6px 8px", justifyContent: collapsed ? "center" : "flex-start" }}
                onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.06)" : "#F9FAFB")}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                <Avatar className="h-7 w-7 shrink-0">
                  <AvatarImage src={user?.imageUrl} />
                  <AvatarFallback className="text-[11px] font-bold bg-[#111] text-white">{initials}</AvatarFallback>
                </Avatar>
                {!collapsed && (
                  <div className="text-left overflow-hidden">
                    <p className="text-[12px] font-semibold leading-none truncate" style={{ color: isDark ? "#F9FAFB" : "#111827" }}>{user?.firstName}</p>
                    <p className="text-[10px] text-gray-400 truncate mt-0.5">{user?.primaryEmailAddress?.emailAddress}</p>
                  </div>
                )}
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="right" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col gap-0.5">
                  <p className="text-sm font-semibold">{user?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/settings" className="cursor-pointer flex items-center gap-2 w-full">
                  <SettingsIcon className="h-4 w-4" /> Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer text-red-600 focus:text-red-600">
                <LogOut className="mr-2 h-4 w-4" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </motion.aside>

      {/* ── Main content area ── */}
      <motion.div
        animate={{ marginLeft: sidebarW + 24 }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        style={{ minHeight: "100vh", paddingRight: 24, paddingTop: 16, paddingBottom: 24 }}
      >
        {/* Top bar */}
        <div
          className="flex items-center justify-between mb-4"
          style={{
            background: isDark ? "rgba(22,22,22,0.95)" : "rgba(255,255,255,0.85)",
            backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
            border: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid rgba(0,0,0,0.06)",
            borderRadius: 14, padding: "8px 14px",
            boxShadow: isDark ? "0 1px 4px rgba(0,0,0,0.3)" : "0 1px 4px rgba(0,0,0,0.04)",
          }}
        >
          <button
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden sm:block text-[13px]">Search Brisk…</span>
            <span className="hidden sm:flex ml-4 items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-md font-medium"
              style={{ background: isDark ? "rgba(255,255,255,0.08)" : "#F0F0F0", color: isDark ? "#777" : "#999" }}>⌘K</span>
          </button>
          <div className="flex items-center gap-2">
            {/* Trial pill in topbar */}
            {isOnTrial && (
              <Link href="/dashboard/billing">
                <div
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer transition-opacity hover:opacity-80"
                  style={{
                    background: subInfo!.trialDaysLeft <= 5
                      ? (isDark ? "rgba(239,68,68,0.15)" : "#FEF2F2")
                      : (isDark ? "rgba(245,158,11,0.15)" : "#FFFBEB"),
                    color: subInfo!.trialDaysLeft <= 5
                      ? (isDark ? "#F87171" : "#DC2626")
                      : (isDark ? "#FCD34D" : "#B45309"),
                    border: subInfo!.trialDaysLeft <= 5
                      ? (isDark ? "1px solid rgba(239,68,68,0.3)" : "1px solid #FECACA")
                      : (isDark ? "1px solid rgba(245,158,11,0.3)" : "1px solid #FDE68A"),
                  }}
                >
                  <Clock className="w-3 h-3" />
                  {subInfo!.trialDaysLeft}d left in trial
                </div>
              </Link>
            )}
            {isExpired && (
              <Link href="/dashboard/billing">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800/40 hover:opacity-80 transition-opacity">
                  <AlertTriangle className="w-3 h-3" />
                  Trial ended — Upgrade
                </div>
              </Link>
            )}
            <Link href="/dashboard/notifications"
              className="relative p-2 rounded-xl text-gray-400 transition-colors"
              onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.06)" : "#F9FAFB")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ background: isDark ? "#fff" : "#111" }} />
            </Link>
            <Avatar className="h-8 w-8" style={{ border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #F3F4F6" }}>
              <AvatarImage src={user?.imageUrl} />
              <AvatarFallback className="text-xs font-bold bg-[#111] text-white">{initials}</AvatarFallback>
            </Avatar>
          </div>
        </div>

        {/* ── Trial banner (active trial, not dismissed) ── */}
        <AnimatePresence>
          {isOnTrial && !bannerDismissed && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-between gap-4 rounded-2xl px-5 py-3 mb-4"
              style={{
                background: subInfo!.trialDaysLeft <= 5
                  ? (isDark ? "rgba(239,68,68,0.1)" : "#FEF2F2")
                  : (isDark ? "rgba(245,158,11,0.1)" : "#FFFBEB"),
                border: subInfo!.trialDaysLeft <= 5
                  ? (isDark ? "1px solid rgba(239,68,68,0.25)" : "1px solid #FECACA")
                  : (isDark ? "1px solid rgba(245,158,11,0.25)" : "1px solid #FDE68A"),
              }}
            >
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 shrink-0"
                  style={{ color: subInfo!.trialDaysLeft <= 5 ? "#EF4444" : "#F59E0B" }} />
                <div>
                  <p className="text-[13px] font-semibold"
                    style={{ color: subInfo!.trialDaysLeft <= 5
                      ? (isDark ? "#F87171" : "#DC2626")
                      : (isDark ? "#FCD34D" : "#92400E") }}>
                    {subInfo!.trialDaysLeft <= 5
                      ? `Only ${subInfo!.trialDaysLeft} day${subInfo!.trialDaysLeft !== 1 ? "s" : ""} left in your free trial`
                      : `${subInfo!.trialDaysLeft} days left in your free trial`}
                  </p>
                  <p className="text-[11px] text-gray-400">
                    Includes up to {subInfo!.limits.projects} projects, {subInfo!.limits.tasks} tasks & {subInfo!.limits.clients} clients.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link href="/dashboard/billing">
                  <motion.div
                    whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-bold cursor-pointer"
                    style={{ background: isDark ? "#fff" : "#111", color: isDark ? "#111" : "#fff" }}
                  >
                    <Zap className="w-3.5 h-3.5" /> Upgrade now
                  </motion.div>
                </Link>
                <button
                  onClick={() => setBannerDismissed(true)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Trial expired paywall (only show outside billing page) ── */}
        {isExpired && !isBillingPage ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center"
          >
            <div
              className="max-w-md w-full rounded-3xl p-10"
              style={{
                background: isDark ? "#161616" : "#fff",
                border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #E5E7EB",
                boxShadow: isDark ? "0 8px 32px rgba(0,0,0,0.5)" : "0 8px 32px rgba(0,0,0,0.08)",
              }}
            >
              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
                style={{ background: isDark ? "rgba(239,68,68,0.12)" : "#FEF2F2", border: isDark ? "1px solid rgba(239,68,68,0.2)" : "1px solid #FECACA" }}>
                <AlertTriangle className="w-7 h-7 text-red-500" />
              </div>
              <h2 className="text-xl font-extrabold mb-2" style={{ color: isDark ? "#F9FAFB" : "#111", letterSpacing: "-0.3px" }}>
                Your free trial has ended
              </h2>
              <p className="text-[13px] text-gray-400 leading-relaxed mb-6">
                Your 30-day trial is over. Upgrade to a plan to keep your projects, tasks, and data and continue using Brisk.
              </p>

              {/* Plan teaser */}
              <div className="rounded-2xl p-5 mb-6 text-left"
                style={{ background: isDark ? "rgba(255,255,255,0.04)" : "#F9FAFB", border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6" }}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-3">What you get on Starter</p>
                {["Up to 5 projects", "10 clients", "Unlimited tasks", "Invoicing & finance", "Calendar & meetings"].map(f => (
                  <div key={f} className="flex items-center gap-2 mb-1.5 text-[13px]" style={{ color: isDark ? "#D1D5DB" : "#374151" }}>
                    <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0" style={{ background: isDark ? "#fff" : "#111" }}>
                      <svg className="w-2.5 h-2.5" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2.5 2.5L8 3" stroke={isDark ? "#111" : "#fff"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    {f}
                  </div>
                ))}
              </div>

              <Link href="/dashboard/billing">
                <motion.div
                  whileHover={{ y: -2, boxShadow: "0 8px 24px rgba(0,0,0,0.2)" }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full h-11 rounded-2xl flex items-center justify-center gap-2 text-[14px] font-bold cursor-pointer"
                  style={{ background: isDark ? "#fff" : "#111", color: isDark ? "#111" : "#fff" }}
                >
                  <Zap className="w-4 h-4" /> View Plans & Upgrade
                </motion.div>
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        )}
      </motion.div>

      {/* ── Command palette ── */}
      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput placeholder="Search pages, actions…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {["Navigate", "Settings"].map(group => {
            const items = SEARCH_ITEMS.filter(i => i.group === group);
            return (
              <CommandGroup key={group} heading={group}>
                {items.map(({ href, icon: Icon, label }) => (
                  <CommandItem
                    key={href} value={label}
                    onSelect={() => { navigate(href); setSearchOpen(false); }}
                    className="cursor-pointer"
                  >
                    <Icon className="mr-2 h-4 w-4 opacity-60" />
                    <span>{label}</span>
                    <CommandShortcut>{href.replace("/dashboard", "") || "/"}</CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
        </CommandList>
      </CommandDialog>
    </div>
  );
}
