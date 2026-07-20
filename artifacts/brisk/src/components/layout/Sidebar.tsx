import React from "react";
import { Link, useLocation } from "wouter";
import { 
  Home, 
  FolderKanban, 
  CheckSquare, 
  Calendar, 
  Users, 
  DollarSign, 
  Briefcase, 
  FileText, 
  Bell, 
  CreditCard, 
  Settings,
  FileSpreadsheet
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/dashboard/calendar", label: "Calendar", icon: Calendar },
  { href: "/dashboard/meetings", label: "Meetings", icon: Users },
  { href: "/dashboard/finance", label: "Finance", icon: DollarSign },
  { href: "/dashboard/invoices", label: "Invoices", icon: FileSpreadsheet },
  { href: "/dashboard/employees", label: "Employees", icon: Users },
  { href: "/dashboard/clients", label: "Clients", icon: Briefcase },
  { href: "/dashboard/notes", label: "Notes", icon: FileText },
];

const BOTTOM_NAV_ITEMS = [
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  const renderNavItems = (items: typeof NAV_ITEMS) => (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive = location === item.href || (item.href !== "/dashboard" && location.startsWith(item.href));
        return (
          <li key={item.href}>
            <Link href={item.href} className={cn(
              "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-colors",
              isActive 
                ? "bg-primary text-primary-foreground" 
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <aside className="w-64 border-r border-border bg-card flex flex-col h-screen fixed left-0 top-0">
      <div className="p-6 flex items-center gap-2 border-b border-border/50">
        <img src="/logo.png" alt="Brisk" className="h-6 w-6" />
        <span className="font-bold text-lg tracking-tight text-foreground">Brisk</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">Workspace</div>
        {renderNavItems(NAV_ITEMS)}
      </div>
      <div className="p-4 border-t border-border/50 bg-card/50">
        {renderNavItems(BOTTOM_NAV_ITEMS)}
      </div>
    </aside>
  );
}
