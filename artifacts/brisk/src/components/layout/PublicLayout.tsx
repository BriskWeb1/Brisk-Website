import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@clerk/react";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { isSignedIn } = useAuth();
  const [location] = useLocation();

  const isDarkBg = location === "/";

  return (
    <div className="min-h-screen flex flex-col bg-background font-sans text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6 md:gap-10">
            <Link href="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="Brisk" className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight">Brisk</span>
            </Link>
            <nav className="hidden md:flex gap-6">
              <a href={location === "/" ? "#pricing" : "/pricing"} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
              <a href={location === "/" ? "#faq" : "/faq"} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">FAQ</a>
              <a href={location === "/" ? "#contact" : "/contact"} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Contact</a>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            {isSignedIn ? (
              <Link href="/dashboard" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-full hover:bg-primary/90 transition-colors">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link href="/sign-in" className="text-sm font-medium text-muted-foreground hover:text-foreground hidden md:block">
                  Log in
                </Link>
                <Link href="/sign-up" className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-full hover:bg-primary/90 transition-colors">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="border-t border-border bg-card py-12 text-center md:text-left">
        <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 justify-center md:justify-start mb-4">
              <img src="/logo.png" alt="Brisk" className="h-6 w-6" />
              <span className="font-bold text-lg">Brisk</span>
            </div>
            <p className="text-sm text-muted-foreground">The premium workspace for ambitious teams.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/pricing" className="hover:text-foreground">Pricing</Link></li>
              <li><Link href="/faq" className="hover:text-foreground">FAQ</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/contact" className="hover:text-foreground">Contact</Link></li>
              <li><a href="#" className="hover:text-foreground">Blog</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-foreground">Terms of Service</Link></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-4 mt-12 pt-8 border-t border-border text-sm text-muted-foreground text-center">
          &copy; {new Date().getFullYear()} Brisk Inc. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
