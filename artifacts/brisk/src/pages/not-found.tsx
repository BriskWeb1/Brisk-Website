import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <PublicLayout>
      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        <h1 className="text-8xl font-bold tracking-tighter mb-4 text-primary">404</h1>
        <h2 className="text-2xl font-semibold mb-6">Page not found</h2>
        <p className="text-muted-foreground max-w-md mb-8">
          The page you are looking for doesn't exist or has been moved.
        </p>
        <Link href="/" className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
          Go back home
        </Link>
      </div>
    </PublicLayout>
  );
}
