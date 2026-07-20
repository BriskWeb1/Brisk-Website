import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { motion } from "framer-motion";
import { Check, Zap } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const STARTER_FEATURES = [
  "Up to 5 projects",
  "Basic task management (100 tasks/mo)",
  "Client directory (up to 10 clients)",
  "Simple invoicing",
  "Calendar & events",
  "Community support",
];

const PRO_FEATURES = [
  "Unlimited projects",
  "Unlimited tasks & kanban boards",
  "Unlimited clients & contacts",
  "Financial analytics & reporting",
  "Meetings & video scheduling",
  "Team directory (up to 10 members)",
  "Priority email support",
  "Custom workflows",
];

export default function Pricing() {
  const [isYearly, setIsYearly] = useState(true);
  const [location] = useLocation();

  const starterPrice = isYearly ? 9 : 12;
  const proPrice     = isYearly ? 24 : 29;

  return (
    <PublicLayout>
      <div className="pt-24 pb-32 px-4 max-w-5xl mx-auto w-full">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14"
        >
          <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Pricing</p>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#111] mb-4" style={{ letterSpacing: "-1px" }}>
            Simple, honest pricing
          </h1>
          <p className="text-gray-400 text-lg">No hidden fees. Cancel anytime.</p>

          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <span className={`text-sm font-medium ${!isYearly ? "text-[#111]" : "text-gray-400"}`}>Monthly</span>
            <Switch checked={isYearly} onCheckedChange={setIsYearly} />
            <span className={`text-sm font-medium flex items-center gap-2 ${isYearly ? "text-[#111]" : "text-gray-400"}`}>
              Yearly
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                Save 25%
              </span>
            </span>
          </div>
        </motion.div>

        {/* Plan cards — 2 plans only */}
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">

          {/* Starter */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(0,0,0,0.08)" }}
            className="relative bg-white rounded-3xl border border-[#E5E7EB] p-8"
          >
            <h3 className="text-xl font-extrabold text-[#111] mb-1">Starter</h3>
            <p className="text-sm text-gray-400 mb-6">Perfect for freelancers and individuals.</p>
            <div className="mb-7">
              <span className="text-5xl font-extrabold text-[#111]" style={{ letterSpacing: "-1px" }}>${starterPrice}</span>
              <span className="text-gray-400 text-sm">/mo</span>
              {isYearly && <p className="text-[11px] text-gray-400 mt-1">Billed as ${starterPrice * 12}/yr</p>}
            </div>
            <ul className="space-y-3 mb-8">
              {STARTER_FEATURES.map((f, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                  <div className="w-5 h-5 rounded-full bg-[#F7F7F7] border border-[#E5E7EB] flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3 h-3 text-gray-500" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/sign-up">
              <motion.div
                whileHover={{ backgroundColor: "#1A1A1A" }}
                whileTap={{ scale: 0.98 }}
                className="flex w-full h-12 items-center justify-center rounded-2xl bg-[#111] text-white text-sm font-bold cursor-pointer transition-colors"
              >
                Get started free
              </motion.div>
            </Link>
          </motion.div>

          {/* Professional — highlighted */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            whileHover={{ y: -4, boxShadow: "0 20px 48px rgba(0,0,0,0.14)" }}
            className="relative bg-[#111] rounded-3xl p-8 text-white overflow-hidden"
          >
            {/* Popular badge */}
            <div className="absolute top-6 right-6 flex items-center gap-1.5 bg-white/15 border border-white/10 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
              <Zap className="w-3 h-3" /> Most Popular
            </div>

            {/* decorative glow */}
            <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full blur-[60px] bg-white/5 pointer-events-none" />

            <h3 className="text-xl font-extrabold text-white mb-1">Professional</h3>
            <p className="text-sm text-white/50 mb-6">For teams and growing businesses.</p>
            <div className="mb-7">
              <span className="text-5xl font-extrabold text-white" style={{ letterSpacing: "-1px" }}>${proPrice}</span>
              <span className="text-white/40 text-sm">/mo</span>
              {isYearly && <p className="text-[11px] text-white/40 mt-1">Billed as ${proPrice * 12}/yr</p>}
            </div>
            <ul className="space-y-3 mb-8">
              {PRO_FEATURES.map((f, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-white/80">
                  <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-white/15">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/dashboard/billing">
              <motion.div
                whileHover={{ boxShadow: "0 8px 24px rgba(255,255,255,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="flex w-full h-12 items-center justify-center rounded-2xl bg-white text-[#111] text-sm font-bold cursor-pointer"
              >
                Upgrade to Professional
              </motion.div>
            </Link>
          </motion.div>
        </div>

        {/* FAQ-style guarantee row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-8 mt-14"
        >
          {[
            "✓  30-day money-back guarantee",
            "✓  Cancel anytime, no questions",
            "✓  Instant access after payment",
            "✓  SOC 2 compliant"
          ].map(t => (
            <span key={t} className="text-sm text-gray-400 font-medium">{t}</span>
          ))}
        </motion.div>
      </div>
    </PublicLayout>
  );
}
