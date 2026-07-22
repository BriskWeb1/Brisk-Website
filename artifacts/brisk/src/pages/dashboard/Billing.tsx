import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProfile } from "@workspace/api-client-react";
import { useAuth } from "@clerk/react";
import {
  Check, Zap, ExternalLink, Loader2, CreditCard, ShieldCheck,
  CheckCircle2, Clock, AlertTriangle,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/lib/theme";

// ── Plan features ──────────────────────────────────────────────────────────────

const TRIAL_FEATURES = [
  "Up to 5 projects",
  "Up to 50 tasks",
  "3 clients",
  "Basic invoicing & calendar",
  "30 days free — no credit card needed",
];

const STARTER_FEATURES = [
  "Up to 5 projects",
  "Unlimited tasks",
  "10 clients",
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

// ── Types ──────────────────────────────────────────────────────────────────────

interface SubInfo {
  plan: string;
  isOnTrial: boolean;
  isTrialExpired: boolean;
  trialDaysLeft: number;
  trialDays: number;
  trialEndsAt: string;
  limits: { projects: number | null; tasks: number | null; clients: number | null };
}

interface UsageInfo {
  projects: { used: number; limit: number | null };
  tasks:    { used: number; limit: number | null };
  clients:  { used: number; limit: number | null };
}

// ── Fetch helper ───────────────────────────────────────────────────────────────

async function apiFetch(path: string, token: string | null, options?: RequestInit) {
  const res = await fetch(`/api${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error((err as any).error ?? "Request failed");
  }
  return res.json();
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function Billing() {
  const { isDark } = useTheme();
  const { data: profile } = useGetProfile();
  const { getToken } = useAuth();
  const [isYearly, setIsYearly] = useState(true);
  const [prices, setPrices] = useState<any[]>([]);
  const [loadingPrices, setLoadingPrices] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [subInfo, setSubInfo] = useState<SubInfo | null>(null);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const { toast } = useToast();

  const urlParams = new URLSearchParams(window.location.search);
  const checkoutSuccess = urlParams.get("success") === "1";
  const checkoutCanceled = urlParams.get("canceled") === "1";

  // Fetch prices + subscription + usage
  useEffect(() => {
    (async () => {
      const token = await getToken().catch(() => null);
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const [priceData, subData, usageData] = await Promise.allSettled([
        apiFetch("/billing/prices", token),
        apiFetch("/billing/subscription", token),
        apiFetch("/usage", token),
      ]);

      if (priceData.status === "fulfilled") setPrices(priceData.value.data ?? []);
      if (subData.status === "fulfilled")   setSubInfo(subData.value);
      if (usageData.status === "fulfilled") setUsage(usageData.value);
      setLoadingPrices(false);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isPro = profile?.plan === "professional";
  const isOnTrial = subInfo?.isOnTrial === true;
  const isExpired = subInfo?.isTrialExpired === true;

  const findPriceId = (productName: string, interval: "month" | "year") => {
    const product = prices.find(p => p.name?.toLowerCase().includes(productName.toLowerCase()));
    if (!product) return null;
    return product.prices?.find((p: any) => p.recurring?.interval === interval)?.id ?? null;
  };

  const handleCheckout = async (plan: "starter" | "professional") => {
    const interval = isYearly ? "year" : "month";
    const priceId = findPriceId(plan === "starter" ? "Starter" : "Professional", interval);
    if (!priceId) {
      toast({ title: "No price found", description: "Subscription products haven't been set up yet.", variant: "destructive" });
      return;
    }
    setCheckoutLoading(plan);
    try {
      const token = await getToken();
      const { url } = await apiFetch("/billing/checkout", token, { method: "POST", body: JSON.stringify({ priceId }) });
      if (url) window.location.href = url;
    } catch (err: any) {
      toast({ title: "Checkout failed", description: err.message, variant: "destructive" });
    } finally { setCheckoutLoading(null); }
  };

  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const token = await getToken();
      const { url } = await apiFetch("/billing/portal", token, { method: "POST" });
      if (url) window.location.href = url;
    } catch (err: any) {
      toast({ title: "Portal failed", description: err.message, variant: "destructive" });
    } finally { setPortalLoading(false); }
  };

  // ── Styles ────────────────────────────────────────────────────────────────────

  const cardBg          = isDark ? "#161616" : "#fff";
  const cardBorder      = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB";
  const dividerBorder   = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6";
  const headingColor    = isDark ? "#F9FAFB" : "#111";
  const iconBg          = isDark ? "rgba(255,255,255,0.06)" : "#F7F7F7";
  const iconBorderColor = isDark ? "rgba(255,255,255,0.08)" : "#E5E7EB";

  // ── Trial progress bar ────────────────────────────────────────────────────────

  const trialPct = subInfo
    ? Math.min(100, ((subInfo.trialDays - subInfo.trialDaysLeft) / subInfo.trialDays) * 100)
    : 0;

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Plan & Billing</p>
            <h1 className="text-xl font-extrabold tracking-tight" style={{ letterSpacing: "-0.4px", color: headingColor }}>Billing</h1>
          </div>
          {isPro && (
            <motion.button
              whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
              whileTap={{ scale: 0.97 }}
              onClick={handlePortal}
              disabled={portalLoading}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-[13px] font-semibold disabled:opacity-50"
              style={{ background: cardBg, border: cardBorder, color: isDark ? "#D1D5DB" : "#374151" }}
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
              className="flex items-center gap-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/40 rounded-2xl px-5 py-4 mb-5"
            >
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <p className="text-[13px] font-semibold text-emerald-700 dark:text-emerald-400">
                Subscription activated! Your plan has been upgraded. Welcome aboard.
              </p>
            </motion.div>
          )}
          {checkoutCanceled && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="flex items-center gap-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-100 dark:border-amber-800/40 rounded-2xl px-5 py-4 mb-5"
            >
              <p className="text-[13px] font-semibold text-amber-700 dark:text-amber-400">Checkout was canceled. No charge was made.</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Trial status card ── */}
        {subInfo && (isOnTrial || isExpired) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl overflow-hidden mb-5"
            style={{
              background: isExpired
                ? (isDark ? "rgba(239,68,68,0.08)" : "#FEF2F2")
                : (isDark ? "rgba(245,158,11,0.08)" : "#FFFBEB"),
              border: isExpired
                ? (isDark ? "1px solid rgba(239,68,68,0.2)" : "1px solid #FECACA")
                : (isDark ? "1px solid rgba(245,158,11,0.2)" : "1px solid #FDE68A"),
            }}
          >
            <div className="px-5 py-4" style={{ borderBottom: isExpired ? (isDark ? "1px solid rgba(239,68,68,0.15)" : "1px solid #FECACA") : (isDark ? "1px solid rgba(245,158,11,0.15)" : "1px solid #FDE68A") }}>
              <div className="flex items-center gap-3">
                {isExpired
                  ? <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                  : <Clock className="w-4 h-4 shrink-0" style={{ color: "#F59E0B" }} />
                }
                <div className="flex-1">
                  <h2 className="text-[13px] font-bold"
                    style={{ color: isExpired ? (isDark ? "#F87171" : "#DC2626") : (isDark ? "#FCD34D" : "#92400E") }}>
                    {isExpired ? "Free trial ended" : `Free trial — ${subInfo.trialDaysLeft} day${subInfo.trialDaysLeft !== 1 ? "s" : ""} remaining`}
                  </h2>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    {isExpired
                      ? "Your trial has expired. Upgrade to keep access to your data."
                      : `Trial ends ${new Date(subInfo.trialEndsAt).toLocaleDateString(undefined, { month: "long", day: "numeric" })}`}
                  </p>
                </div>
              </div>
            </div>
            <div className="px-5 py-4">
              {/* Trial progress bar */}
              <div className="flex justify-between text-[10px] text-gray-400 mb-1.5">
                <span>Day 1</span>
                <span>Day {subInfo.trialDays}</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden mb-4"
                style={{ background: isDark ? "rgba(255,255,255,0.08)" : "#F3F4F6" }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${trialPct}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ background: isExpired ? "#EF4444" : "#F59E0B" }}
                />
              </div>

              {/* Trial limits */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: "Projects", ...usage?.projects },
                  { label: "Tasks",    ...usage?.tasks    },
                  { label: "Clients",  ...usage?.clients  },
                ].map(({ label, used, limit }) => (
                  <div key={label} className="rounded-xl px-3 py-2.5 text-center"
                    style={{ background: isDark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.7)", border: isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(0,0,0,0.06)" }}>
                    <p className="text-[18px] font-extrabold" style={{ color: headingColor }}>
                      {used ?? "–"}
                      {limit != null && <span className="text-[12px] font-medium text-gray-400"> / {limit}</span>}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{label}</p>
                  </div>
                ))}
              </div>

              {/* Trial features */}
              <div className="mb-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Included in your trial</p>
                <div className="flex flex-wrap gap-x-6 gap-y-1">
                  {TRIAL_FEATURES.map((f, i) => (
                    <div key={i} className="flex items-center gap-1.5 text-[12px] text-gray-500 dark:text-gray-400">
                      <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0"
                        style={{ background: iconBg, border: `1px solid ${iconBorderColor}` }}>
                        <Check className="w-2 h-2" />
                      </div>
                      {f}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Current plan status (for paid users) */}
        {!isOnTrial && !isExpired && (
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="rounded-2xl overflow-hidden mb-6"
            style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
          >
            <div className="flex items-center gap-4 px-5 py-4" style={{ borderBottom: dividerBorder }}>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: iconBg, border: `1px solid ${iconBorderColor}` }}>
                <CreditCard className="w-4 h-4 text-gray-500 dark:text-gray-400" />
              </div>
              <div>
                <h2 className="text-[13px] font-bold" style={{ color: headingColor }}>Current Plan</h2>
                <p className="text-[11px] text-gray-400">Your active subscription tier</p>
              </div>
            </div>
            <div className="px-5 py-5 flex items-center gap-4">
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-bold ${
                isPro ? "bg-[#111] dark:bg-white text-white dark:text-[#111]" : "text-gray-600 dark:text-gray-300"
              }`} style={!isPro ? { background: iconBg, border: `1px solid ${iconBorderColor}` } : {}}>
                {isPro && <Zap className="w-3.5 h-3.5" />}
                {isPro ? "Professional" : "Starter"}
              </div>

              {/* Usage pills for paid plans */}
              {usage && (
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { label: "Projects", ...usage.projects },
                    { label: "Tasks",    ...usage.tasks    },
                    { label: "Clients",  ...usage.clients  },
                  ].filter(({ limit }) => limit !== null).map(({ label, used, limit }) => (
                    <div key={label}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                      style={{ background: iconBg, border: `1px solid ${iconBorderColor}`, color: isDark ? "#D1D5DB" : "#374151" }}>
                      {used} / {limit} {label}
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[13px] text-gray-400 ml-auto hidden lg:block">
                {isPro ? "You have access to all Professional features." : "Upgrade to unlock unlimited projects, advanced analytics, and more."}
              </p>
            </div>
          </motion.div>
        )}

        {/* Billing toggle */}
        <div className="flex items-center gap-4 mb-6">
          <span className={`text-[13px] font-medium ${!isYearly ? "dark:text-white text-[#111]" : "text-gray-400"}`}>Monthly</span>
          <Switch checked={isYearly} onCheckedChange={setIsYearly} />
          <span className={`text-[13px] font-medium flex items-center gap-2 ${isYearly ? "dark:text-white text-[#111]" : "text-gray-400"}`}>
            Yearly
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/40 px-2 py-0.5 rounded-full">
              Save 25%
            </span>
          </span>
        </div>

        {/* Plan cards */}
        <div className="grid md:grid-cols-2 gap-5">

          {/* Starter */}
          <motion.div
            whileHover={{ y: -4, boxShadow: isDark ? "0 12px 32px rgba(0,0,0,0.5)" : "0 12px 32px rgba(0,0,0,0.08)" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="rounded-3xl p-7 relative"
            style={{
              background: cardBg,
              border: !isPro ? (isDark ? "2px solid rgba(255,255,255,0.3)" : "2px solid #111") : cardBorder,
              boxShadow: !isPro ? (isDark ? "0 0 0 1px rgba(255,255,255,0.1)" : "0 0 0 1px #111") : undefined,
            }}
          >
            {!isPro && !isOnTrial && !isExpired && (
              <div className="absolute top-5 right-5 text-[10px] font-bold px-2.5 py-1 rounded-full"
                style={{ background: isDark ? "rgba(255,255,255,0.1)" : "#111", color: isDark ? "#F9FAFB" : "#fff" }}>
                Current Plan
              </div>
            )}
            <h3 className="text-lg font-extrabold mb-1" style={{ color: headingColor }}>Starter</h3>
            <p className="text-[12px] text-gray-400 mb-5">For individuals and freelancers.</p>
            <div className="mb-6">
              <span className="text-4xl font-extrabold" style={{ color: headingColor }}>${isYearly ? 9 : 12}</span>
              <span className="text-gray-400 text-sm">/mo</span>
              {isYearly && <p className="text-[11px] text-gray-400 mt-1">Billed as ${isYearly ? 108 : 144}/yr</p>}
            </div>
            <ul className="space-y-2.5 mb-7">
              {STARTER_FEATURES.map((f, i) => (
                <li key={i} className="flex items-center gap-2.5 text-[13px] text-gray-500 dark:text-gray-400">
                  <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                    style={{ background: iconBg, border: `1px solid ${iconBorderColor}` }}>
                    <Check className="w-2.5 h-2.5 text-gray-500 dark:text-gray-400" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            {isPro ? (
              <div className="h-11 flex items-center justify-center text-[13px] text-gray-400 font-medium">
                — Downgrade not supported
              </div>
            ) : isOnTrial || isExpired ? (
              <motion.button
                whileHover={{ boxShadow: "0 4px 16px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleCheckout("starter")}
                disabled={checkoutLoading === "starter" || loadingPrices}
                className="w-full h-11 rounded-2xl text-[13px] font-bold flex items-center justify-center gap-2 disabled:opacity-70"
                style={{ background: isDark ? "#fff" : "#111", color: isDark ? "#111" : "#fff" }}
              >
                {checkoutLoading === "starter" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                Start Starter Plan
              </motion.button>
            ) : (
              <div className="h-11 flex items-center justify-center rounded-2xl text-[13px] font-bold text-gray-500 dark:text-gray-400"
                style={{ background: iconBg, border: `1px solid ${iconBorderColor}` }}>
                Your current plan
              </div>
            )}
          </motion.div>

          {/* Professional — always dark card */}
          <motion.div
            whileHover={{ y: -4, boxShadow: "0 20px 48px rgba(0,0,0,0.3)" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="rounded-3xl p-7 relative overflow-hidden bg-[#111] text-white"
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
                {checkoutLoading === "professional" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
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
            <CheckCircle2 className="w-4 h-4" /> 7-day money-back guarantee
          </div>
        </div>

      </motion.div>
    </DashboardLayout>
  );
}
