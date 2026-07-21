import React, { useState, useEffect, useCallback } from "react";
import { useUser, useClerk } from "@clerk/react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/lib/theme";
import {
  LayoutDashboard, FolderKanban, CheckSquare, Calendar, Video,
  DollarSign, FileText, Users, UserSquare, StickyNote,
  Bell, CreditCard, Settings as SettingsIcon, LogOut,
  ChevronLeft, ChevronRight, Search,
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

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [location, navigate] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { isDark } = useTheme();

  // ⌘K / Ctrl+K to open search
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

  const isActive = (href: string) =>
    href === "/dashboard"
      ? location === "/dashboard"
      : location.startsWith(href);

  const initials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user?.firstName?.[0] ?? "U";

  const sidebarW = collapsed ? SIDEBAR_COLLAPSED_W : SIDEBAR_W;

  return (
    <div
      className="min-h-screen"
      style={{
        background: isDark ? "#0F0F0F" : "#F7F7F7",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* ── Floating glass sidebar ── */}
      <motion.aside
        animate={{ width: sidebarW }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        style={{
          position: "fixed",
          top: 12,
          left: 12,
          bottom: 12,
          width: sidebarW,
          background: isDark ? "rgba(22,22,22,0.95)" : "rgba(255,255,255,0.90)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid rgba(0,0,0,0.07)",
          borderRadius: 20,
          boxShadow: isDark
            ? "0 2px 8px rgba(0,0,0,0.4), 0 8px 32px rgba(0,0,0,0.3)"
            : "0 2px 8px rgba(0,0,0,0.06), 0 8px 32px rgba(0,0,0,0.05)",
          display: "flex",
          flexDirection: "column",
          padding: "14px 10px",
          zIndex: 40,
          overflow: "hidden",
        }}
      >
        {/* Logo row */}
        <div className="flex items-center justify-between mb-5 px-1">
          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded-lg bg-[#111] flex items-center justify-center shrink-0">
                  <img src="/logo.png" alt="" className="w-4 h-4" style={{ filter: "brightness(0) invert(1)" }} />
                </div>
                <span className="font-bold text-[15px] tracking-tight text-[#111]">Brisk</span>
              </motion.div>
            )}
            {collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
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
        <nav className="flex-1 flex flex-col gap-0.5">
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
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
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

        {/* Bottom: settings + user */}
        <div className="mt-3 flex flex-col gap-0.5 border-t pt-3" style={{ borderColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)" }}>
          {[
            { href: "/dashboard/billing",  icon: CreditCard,   label: "Billing"  },
            { href: "/dashboard/settings", icon: SettingsIcon, label: "Settings" },
          ].map(({ href, icon: Icon, label }) => (
            <Link key={href} href={href}>
              <div
                className="flex items-center rounded-xl cursor-pointer transition-colors"
                style={{
                  gap: collapsed ? 0 : 10,
                  padding: collapsed ? "8px" : "8px 10px",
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
          className="flex items-center justify-between mb-5"
          style={{
            background: isDark ? "rgba(22,22,22,0.95)" : "rgba(255,255,255,0.85)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid rgba(0,0,0,0.06)",
            borderRadius: 14,
            padding: "8px 14px",
            boxShadow: isDark ? "0 1px 4px rgba(0,0,0,0.3)" : "0 1px 4px rgba(0,0,0,0.04)",
          }}
        >
          {/* Search */}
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
            <Link href="/dashboard/notifications"
              className="relative p-2 rounded-xl text-gray-400 transition-colors"
              style={{}}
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

        {/* Page content */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          {children}
        </motion.div>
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
                    key={href}
                    value={label}
                    onSelect={() => {
                      navigate(href);
                      setSearchOpen(false);
                    }}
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
