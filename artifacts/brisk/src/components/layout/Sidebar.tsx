import React from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, FolderKanban, CheckSquare, Calendar, Users, DollarSign, 
  Briefcase, FileText, Bell, CreditCard, Settings, FileSpreadsheet, Video
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/dashboard/calendar", label: "Calendar", icon: Calendar },
  { href: "/dashboard/meetings", label: "Meetings", icon: Video },
  { href: "/dashboard/finance", label: "Finance", icon: DollarSign },
  { href: "/dashboard/invoices", label: "Invoices", icon: FileSpreadsheet },
  { href: "/dashboard/employees", label: "Team", icon: Users },
  { href: "/dashboard/clients", label: "Clients", icon: Briefcase },
  { href: "/dashboard/notes", label: "Notes", icon: FileText },
];

const BOTTOM_NAV_ITEMS = [
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const [location] = useLocation();

  const renderNavItems = (items: typeof NAV_ITEMS) => (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
        return (
          <li key={item.href}>
            <Link 
              href={item.href} 
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
              isActive
                ? "bg-white/10 text-white"
                : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside className="w-60 flex flex-col h-screen bg-[#111111] text-white">
      <div className="p-6 flex items-center gap-3 h-16 shrink-0 border-b border-white/10">
        <img src="/logo.png" alt="Brisk" className="h-6 w-6 invert" />
        <span className="font-bold text-lg tracking-tight">Brisk</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="mb-3 px-2 text-xs font-semibold tracking-wider text-white/40 uppercase">Workspace</div>
        {renderNavItems(NAV_ITEMS)}
      </div>
      <div className="p-4 border-t border-white/10">
        {renderNavItems(BOTTOM_NAV_ITEMS)}
      </div>
    </aside>
  );
}
