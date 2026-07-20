import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { useUser, useClerk } from "@clerk/react";
import { Menu, Bell, LogOut, Settings as SettingsIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link, useLocation } from "wouter";

export function DashboardLayout({ children, title }: { children: React.ReactNode, title?: string }) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  let pageTitle = title;
  if (!pageTitle) {
    if (location === "/dashboard") pageTitle = "Home";
    else if (location.startsWith("/dashboard/projects/")) pageTitle = "Project Detail";
    else if (location.startsWith("/dashboard/projects")) pageTitle = "Projects";
    else if (location.startsWith("/dashboard/tasks")) pageTitle = "Tasks";
    else if (location.startsWith("/dashboard/calendar")) pageTitle = "Calendar";
    else if (location.startsWith("/dashboard/meetings")) pageTitle = "Meetings";
    else if (location.startsWith("/dashboard/finance")) pageTitle = "Finance";
    else if (location.startsWith("/dashboard/invoices")) pageTitle = "Invoices";
    else if (location.startsWith("/dashboard/employees")) pageTitle = "Team";
    else if (location.startsWith("/dashboard/clients")) pageTitle = "Clients";
    else if (location.startsWith("/dashboard/notes")) pageTitle = "Notes";
    else if (location.startsWith("/dashboard/notifications")) pageTitle = "Notifications";
    else if (location.startsWith("/dashboard/billing")) pageTitle = "Billing";
    else if (location.startsWith("/dashboard/settings")) pageTitle = "Settings";
    else pageTitle = "Dashboard";
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-foreground font-sans flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden" 
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-60 transform transition-transform duration-200 ease-in-out md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <Sidebar onClose={() => setSidebarOpen(false)} />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 md:ml-60 min-h-screen">
        <header className="h-16 sticky top-0 z-30 border-b border-[#EAEAEA] bg-white px-4 md:px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 -ml-2 text-muted-foreground hover:text-foreground" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-foreground hidden sm:block">{pageTitle}</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/dashboard/notifications" className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-full transition-colors relative">
              <Bell className="w-5 h-5" />
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger className="focus:outline-none">
                <Avatar className="h-9 w-9 border border-border">
                  <AvatarImage src={user?.imageUrl} />
                  <AvatarFallback className="bg-primary/10 text-primary font-medium">{user?.firstName?.[0] || 'U'}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.fullName}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.primaryEmailAddress?.emailAddress}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <Link href="/dashboard/settings" className="w-full">
                  <DropdownMenuItem className="cursor-pointer">
                    <SettingsIcon className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer text-red-600 focus:text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          <div className="max-w-[1200px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
