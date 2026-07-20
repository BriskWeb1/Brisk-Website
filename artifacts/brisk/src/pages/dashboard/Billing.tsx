import React from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProfile } from "@workspace/api-client-react";
import { Check, CreditCard, Sparkles, ArrowUpRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { StatusBadge } from "@/components/StatusBadge";

export default function Billing() {
  const { data: profile } = useGetProfile();

  const isPro = profile?.plan === 'professional';
  const isEnterprise = profile?.plan === 'enterprise';

  return (
    <DashboardLayout title="Billing">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Account</p>
          <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Billing</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl">
          <div className="lg:col-span-2 space-y-6">
            {/* Current Plan */}
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
                <h2 className="text-[13px] font-bold text-[#111]">Current Plan</h2>
                <StatusBadge value="active" />
              </div>
              <div className="p-6">
                <p className="text-[13px] text-gray-400 mb-6">
                  You are currently on the{" "}
                  <span className="font-bold text-gray-700 capitalize">{profile?.plan || 'Starter'}</span> plan.
                </p>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-[#111]">{isEnterprise ? '$79' : isPro ? '$24' : '$9'}</span>
                    <span className="text-[13px] font-medium text-gray-400">/ month</span>
                  </div>
                  <div className="flex gap-3 w-full sm:w-auto">
                    <motion.button
                      whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                      whileTap={{ scale: 0.98 }}
                      className="bg-white border border-[#E5E7EB] text-gray-700 rounded-xl px-4 py-2 text-[13px] font-semibold flex-1 sm:flex-none"
                    >
                      Cancel Plan
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                      whileTap={{ scale: 0.98 }}
                      className="bg-[#111111] text-white rounded-xl px-4 py-2 text-[13px] font-semibold flex-1 sm:flex-none"
                    >
                      Upgrade Plan
                    </motion.button>
                  </div>
                </div>

                <div className="space-y-5 bg-[#FAFAFA] p-5 rounded-2xl border border-[#E5E7EB]">
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-[13px] font-semibold text-gray-700">Projects</span>
                      <span className="text-[11px] font-bold text-gray-400">2 / {isPro || isEnterprise ? 'Unlimited' : '5'}</span>
                    </div>
                    <Progress value={isPro || isEnterprise ? 20 : 40} className="h-1.5 bg-[#E5E7EB]" />
                  </div>
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-[13px] font-semibold text-gray-700">Team Members</span>
                      <span className="text-[11px] font-bold text-gray-400">1 / {isEnterprise ? 'Unlimited' : isPro ? '10' : '2'}</span>
                    </div>
                    <Progress value={isEnterprise ? 10 : isPro ? 10 : 50} className="h-1.5 bg-[#E5E7EB]" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Payment Method */}
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
                <h2 className="text-[13px] font-bold text-[#111]">Payment Method</h2>
              </div>
              <div className="p-6">
                <div className="flex items-center justify-between p-4 bg-[#FAFAFA] rounded-2xl border border-[#E5E7EB]">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-8 bg-white rounded-lg flex items-center justify-center border border-[#E5E7EB]">
                      <CreditCard className="w-5 h-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-gray-700">Visa ending in 4242</p>
                      <p className="text-[11px] font-medium mt-0.5 text-gray-400">Expires 12/2026</p>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-white border border-[#E5E7EB] text-gray-700 rounded-xl px-3 py-1.5 text-[13px] font-semibold"
                  >
                    Update
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Upgrade Card */}
          <div className="lg:col-span-1">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-[#111111] text-white rounded-2xl overflow-hidden h-full flex flex-col relative border border-[#222]"
            >
              <div className="absolute top-0 right-0 p-6 opacity-[0.06] pointer-events-none">
                <Sparkles className="w-32 h-32" />
              </div>
              <div className="px-5 py-4 relative z-10 border-b border-white/10">
                <h2 className="text-[13px] font-bold text-white">Upgrade to Professional</h2>
              </div>
              <div className="p-6 flex-1 flex flex-col relative z-10">
                <p className="text-[13px] mb-6" style={{ color: "rgba(255,255,255,0.6)" }}>
                  Get the most out of Brisk with premium features and priority support.
                </p>
                <ul className="space-y-3.5 mb-8 flex-1">
                  {['Unlimited projects', 'Advanced reporting & analytics', 'Up to 10 team members', 'Custom workflows', 'Priority email support'].map((feature, i) => (
                    <li key={i} className="flex items-start gap-3 text-[13px] font-medium text-white">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: "rgba(255,255,255,0.15)" }}>
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      {feature}
                    </li>
                  ))}
                </ul>
                <motion.button
                  whileHover={{ y: -1, boxShadow: "0 4px 16px rgba(0,0,0,0.3)" }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full bg-white text-[#111] rounded-xl py-3 text-[13px] font-bold flex items-center justify-center gap-2"
                >
                  Upgrade for $24/mo <ArrowUpRight className="w-4 h-4" />
                </motion.button>
                <p className="text-center text-[11px] mt-4" style={{ color: "rgba(255,255,255,0.4)" }}>Cancel anytime. Prorated billing.</p>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
