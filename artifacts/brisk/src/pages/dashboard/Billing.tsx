import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProfile } from "@workspace/api-client-react";
import { Check, Zap, ExternalLink, Loader2, CreditCard, ShieldCheck, CheckCircle2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

const STARTER_FEATURES = [
  "Up to 5 projects",
  "Basic task management",
  "10 clients max",
  "Simple invoicing",
  "Calendar & events",
  "Community support",
];

const PRO_FEATURES = [
  "Unlimited projects",
  "Unlimited tasks & kanban",
  "Unlimited clients & contacts",
  "Financial analytics & reporting",
  "Meetings & video scheduling",
  "Team directory (up to 10 members)",
  "Priority email support",
  "Custom workflows",
];

const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE_URL}/api${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error ?? "Request failed");
  }
  return res.json();
}

export default function Billing() {
  const { data: profile } = useGetProfile();
  const [isYearly, setIsYearly] = useState(true);
  const [prices, setPrices] = useState<any[]>([]);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const { toast } = useToast();
  const [location] = useLocation();

  // Parse success/cancel from URL
  const urlParams = new URLSearchParams(window.location.search);
  const checkoutSuccess = urlParams.get("success") === "1";
  const checkoutCanceled = urlParams.get("canceled") === "1";

  useEffect(() => {
    apiFetch("/billing/prices")
      .then(({ data }) => setPrices(data ?? []))
      .catch(() => setPrices([]))
      .finally(() => setLoadingPrices(false));
  }, []);

  const isPro = profile?.plan === "professional";

  // Find price IDs from Stripe products
  const findPriceId = (productName: string, interval: "month" | "year") => {
    const product = prices.find(p =>
      p.name?.toLowerCase().includes(productName.toLowerCase())
    );
    if (!product) return null;
    return product.prices?.find((p: any) => p.recurring?.interval === interval)?.id ?? null;
  };

  const handleCheckout = async (plan: "starter" | "professional") => {
    const interval = isYearly ? "year" : "month";
    const priceId = findPriceId(plan === "starter" ? "Starter" : "Professional", interval);

    if (!priceId) {
      toast({
        title: "No price found",
        description: "Subscription products haven't been set up yet. Please run the seed script.",
        variant: "destructive",
      });
      return;
    }

    setCheckoutLoading(plan);
    try {
      const { url } = await apiFetch("/billing/checkout", {
        method: "POST",
        body: JSON.stringify({ priceId }),
      });
      if (url) window.location.href = url;
    } catch (err: any) {
      toast({ title: "Checkout failed", description: err.message, variant: "destructive" });
    } finally {
      setCheckoutLoading(null);
    }
  };

  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const { url } = await apiFetch("/billing/portal", { method: "POST" });
      if (url) window.location.href = url;
    } catch (err: any) {
      toast({ title: "Portal failed", description: err.message, variant: "destructive" });
    } finally {
      setPortalLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Plan & Billing</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Billing</h1>
          </div>
          {isPro && (
            <motion.button
              whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
              whileTap={{ scale: 0.97 }}
              onClick={handlePortal}
              disabled={portalLoading}
              className="inline-flex items-center gap-2 border border-[#E5E7EB] bg-white rounded-xl px-4 py-2 text-[13px] font-semibold text-gray-700 disabled:opacity-50"
            >
              {portalLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
              Manage Subscription
            </motion.button>
          )}
        </div>

        {/* Success / canceled banners */}
        <AnimatePresence>
          {checkoutSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 rounded-2xl px-5 py-4 mb-5"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-[13px] font-semibold text-emerald-700">
                Subscription activated! Your plan has been upgraded. Welcome to Professional.
              </p>
            </motion.div>
          )}
          {checkoutCanceled && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-2xl px-5 py-4 mb-5"
            >
              <p className="text-[13px] font-semibold text-amber-700">Checkout was canceled. No charge was made.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Current plan status */}
        <motion.div
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden mb-6"
        >
          <div className="flex items-center gap-4 px-5 py-4 border-b border-[#F3F4F6]">
            <div className="w-9 h-9 rounded-xl bg-[#F7F7F7] border border-[#E5E7EB] flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-gray-500" />
            </div>
            <div>
              <h2 className="text-[13px] font-bold text-[#111]">Current Plan</h2>
              <p className="text-[11px] text-gray-400">Your active subscription tier</p>
            </div>
          </div>
          <div className="px-5 py-5 flex items-center gap-4">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-bold ${
              isPro ? "bg-[#111] text-white" : "bg-[#F7F7F7] border border-[#E5E7EB] text-gray-600"
            }`}>
              {isPro && <Zap className="w-3.5 h-3.5" />}
              {isPro ? "Professional" : "Starter"}
            </div>
            {isPro ? (
              <p className="text-[13px] text-gray-400">You have access to all Professional features.</p>
            ) : (
              <p className="text-[13px] text-gray-400">Upgrade to unlock unlimited projects, advanced analytics, and more.</p>
            )}
          </div>
        </motion.div>

        {/* Billing toggle */}
        <div className="flex items-center gap-4 mb-6">
          <span className={`text-[13px] font-medium ${!isYearly ? "text-[#111]" : "text-gray-400"}`}>Monthly</span>
          <Switch checked={isYearly} onCheckedChange={setIsYearly} />
          <span className={`text-[13px] font-medium flex items-center gap-2 ${isYearly ? "text-[#111]" : "text-gray-400"}`}>
            Yearly
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
              Save 25%
            </span>
          </span>
        </div>

        {/* Plan cards */}
        <div className="grid md:grid-cols-2 gap-5">

          {/* Starter */}
          <motion.div
            whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(0,0,0,0.08)" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`bg-white rounded-3xl border p-7 relative ${
              !isPro ? "border-[#111] ring-1 ring-[#111]" : "border-[#E5E7EB]"
            }`}
          >
            {!isPro && (
              <div className="absolute top-5 right-5 text-[10px] font-bold bg-[#111] text-white px-2.5 py-1 rounded-full">
                Current Plan
              </div>
            )}
            <h3 className="text-lg font-extrabold text-[#111] mb-1">Starter</h3>
            <p className="text-[12px] text-gray-400 mb-5">For individuals and freelancers.</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-[#111]">${isYearly ? 9 : 12}</span>
              <span className="text-gray-400 text-sm">/mo</span>
              {isYearly && <p className="text-[11px] text-gray-400 mt-1">Billed as ${isYearly ? 108 : 144}/yr</p>}
            </div>
            <ul className="space-y-2.5 mb-7">
              {STARTER_FEATURES.map((f, i) => (
                <li key={i} className="flex items-center gap-2.5 text-[13px] text-gray-600">
                  <div className="w-4 h-4 rounded-full bg-[#F7F7F7] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 text-gray-500" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {isPro ? (
              <div className="h-11 flex items-center justify-center text-[13px] text-gray-400 font-medium">
                — Downgrade not supported
              </div>
            ) : (
              <div className="h-11 flex items-center justify-center rounded-2xl bg-[#F7F7F7] border border-[#E5E7EB] text-[13px] font-bold text-gray-500">
                Your current plan
              </div>
            )}
          </motion.div>

          {/* Professional */}
          <motion.div
            whileHover={{ y: -4, boxShadow: "0 20px 48px rgba(0,0,0,0.15)" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`rounded-3xl p-7 relative overflow-hidden ${
              isPro ? "bg-[#111] text-white" : "bg-[#111] text-white"
            }`}
          >
            {isPro && (
              <div className="absolute top-5 right-5 text-[10px] font-bold bg-white/20 border border-white/10 text-white px-2.5 py-1 rounded-full flex items-center gap-1">
                <Zap className="w-3 h-3" /> Active
              </div>
            )}
            <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full blur-[60px] bg-white/5 pointer-events-none" />
            <h3 className="text-lg font-extrabold text-white mb-1">Professional</h3>
            <p className="text-[12px] text-white/50 mb-5">For teams and growing businesses.</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold text-white">${isYearly ? 24 : 29}</span>
              <span className="text-white/40 text-sm">/mo</span>
              {isYearly && <p className="text-[11px] text-white/40 mt-1">Billed as ${isYearly ? 288 : 348}/yr</p>}
            </div>
            <ul className="space-y-2.5 mb-7">
              {PRO_FEATURES.map((f, i) => (
                <li key={i} className="flex items-center gap-2.5 text-[13px] text-white/80">
                  <div className="w-4 h-4 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {isPro ? (
              <motion.button
                whileHover={{ boxShadow: "0 4px 16px rgba(255,255,255,0.2)" }}
                whileTap={{ scale: 0.98 }}
                onClick={handlePortal}
                disabled={portalLoading}
                className="w-full h-11 rounded-2xl bg-white text-[#111] text-[13px] font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {portalLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
                Manage Billing
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ boxShadow: "0 8px 24px rgba(255,255,255,0.15)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCheckout("professional")}
                disabled={checkoutLoading === "professional" || loadingPrices}
                className="w-full h-11 rounded-2xl bg-white text-[#111] text-[13px] font-bold flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {checkoutLoading === "professional" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                Upgrade to Professional
              </motion.button>
            )}
          </motion.div>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center gap-6 mt-8">
          <div className="flex items-center gap-2 text-[12px] text-gray-400 font-medium">
            <ShieldCheck className="w-4 h-4" /> Secured by Stripe
          </div>
          <div className="flex items-center gap-2 text-[12px] text-gray-400 font-medium">
            <CheckCircle2 className="w-4 h-4" /> Cancel anytime
          </div>
          <div className="flex items-center gap-2 text-[12px] text-gray-400 font-medium">
            <CheckCircle2 className="w-4 h-4" /> 30-day money-back guarantee
          </div>
        </div>

      </motion.div>
    </DashboardLayout>
  );
}
