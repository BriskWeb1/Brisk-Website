import React, { useState } from "react";
import { Link } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Check } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(true);

  const plans = [
    {
      name: "Starter",
      desc: "Perfect for freelancers and individuals.",
      price: isYearly ? 9 : 12,
      features: ["Up to 5 projects", "Basic task management", "Client directory", "Simple invoicing", "Community support"],
      cta: "Get Started"
    },
    {
      name: "Professional",
      desc: "For small teams and growing businesses.",
      price: isYearly ? 24 : 29,
      isPopular: true,
      features: ["Unlimited projects", "Advanced kanban boards", "Calendar & Meetings", "Financial analytics", "Priority support"],
      cta: "Try Professional"
    },
    {
      name: "Enterprise",
      desc: "For large organizations with complex needs.",
      price: isYearly ? 79 : 99,
      features: ["Everything in Pro", "Custom reporting", "Employee directory", "Role-based access", "Dedicated account manager"],
      cta: "Contact Sales"
    }
  ];

  return (
    <PublicLayout>
      <div className="pt-20 pb-32 px-4 max-w-6xl mx-auto w-full">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Simple, transparent pricing</h1>
          <p className="text-xl text-muted-foreground">No hidden fees. Cancel anytime.</p>
          
          <div className="flex items-center justify-center gap-4 mt-8">
            <span className={`text-sm font-medium ${!isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>Monthly</span>
            <Switch checked={isYearly} onCheckedChange={setIsYearly} />
            <span className={`text-sm font-medium ${isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>Yearly <span className="text-success text-xs ml-1 bg-success/10 px-2 py-0.5 rounded-full">Save 20%</span></span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <div key={i} className={`relative p-8 rounded-3xl border ${plan.isPopular ? 'border-primary shadow-lg scale-105 bg-card z-10' : 'border-border bg-card/50'}`}>
              {plan.isPopular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Most Popular
                </div>
              )}
              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
              <p className="text-muted-foreground text-sm mb-6">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">${plan.price}</span>
                <span className="text-muted-foreground">/mo</span>
              </div>
              <ul className="space-y-4 mb-8">
                {plan.features.map((f, j) => (
                  <li key={j} className="flex items-center gap-3 text-sm">
                    <Check className="w-4 h-4 text-primary" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/sign-up" className={`flex w-full h-12 items-center justify-center rounded-full text-sm font-medium transition-colors ${plan.isPopular ? 'bg-primary text-primary-foreground hover:bg-primary/90' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'}`}>
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}
