import React from "react";
import { Link } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Shield, CheckCircle, Smartphone, Globe, Layers } from "lucide-react";

export default function Landing() {
  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="bg-foreground text-background">
        <div className="pt-32 pb-36 px-4 text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.05]">
            The Workspace for<br/><span className="text-background/60">Ambitious Teams</span>
          </h1>
          <p className="text-lg md:text-xl text-background/60 mb-10 max-w-2xl mx-auto">
            Brisk unifies your projects, finances, team, and clients into one incredibly fast, beautifully designed platform.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/sign-up" className="inline-flex h-12 items-center justify-center rounded-full bg-background text-foreground px-8 text-sm font-semibold shadow transition-colors hover:bg-background/90">
              Start for free <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
            <Link href="/pricing" className="inline-flex h-12 items-center justify-center rounded-full border border-background/20 text-background px-8 text-sm font-medium transition-colors hover:bg-background/10">
              View pricing
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Preview */}
      <section className="bg-secondary/50 py-24 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">Everything you need. Nothing you don't.</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              We stripped away the clutter so you can focus on what matters: doing great work.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Zap, title: "Lightning Fast", desc: "Built on a modern stack, every interaction is instant." },
              { icon: Layers, title: "All-in-one", desc: "Projects, tasks, invoices, and clients in one place." },
              { icon: Shield, title: "Enterprise Grade", desc: "Bank-level security and compliance by default." },
              { icon: Globe, title: "Work Anywhere", desc: "Available on web, desktop, and mobile seamlessly." },
              { icon: CheckCircle, title: "Task Management", desc: "Kanban boards and lists that feel like magic." },
              { icon: Smartphone, title: "Responsive", desc: "Designed to work perfectly on any screen size." },
            ].map((f, i) => (
              <div key={i} className="p-6 bg-card rounded-2xl border border-border hover:border-primary/20 transition-colors">
                <div className="w-12 h-12 bg-primary/5 text-primary rounded-xl flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4 text-center">
        <h2 className="text-4xl font-bold tracking-tight mb-6">Ready to work faster?</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Join thousands of teams already using Brisk to manage their work and business.
        </p>
        <Link href="/sign-up" className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90">
          Create your workspace
        </Link>
      </section>
    </PublicLayout>
  );
}
