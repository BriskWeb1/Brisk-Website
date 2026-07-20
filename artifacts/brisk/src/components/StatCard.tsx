import { type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

export function StatCard({ label, value, icon: Icon, sub, loading, trend }: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  sub?: string;
  loading?: boolean;
  trend?: "up" | "down" | "neutral";
}) {
  if (loading) return (
    <div className="bg-white rounded-2xl p-5 animate-pulse" style={{ border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
      <div className="flex items-center justify-between mb-4">
        <div className="h-3 rounded-full w-20 bg-gray-100" />
        <div className="w-8 h-8 rounded-xl bg-gray-100" />
      </div>
      <div className="h-9 rounded-lg w-16 mb-2 bg-gray-100" />
      <div className="h-3 rounded-full w-24 bg-gray-100" />
    </div>
  );

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: "0 8px 24px rgba(0,0,0,0.10)" }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="bg-white rounded-2xl p-5 cursor-default"
      style={{ border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
    >
      <div className="flex items-start justify-between mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-gray-400">{label}</span>
        <div className="w-8 h-8 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100">
          <Icon className="w-4 h-4 text-gray-600" />
        </div>
      </div>
      <div className="text-3xl font-extrabold tracking-tight text-[#111] mb-1" style={{ letterSpacing: "-0.8px" }}>
        {value}
      </div>
      {sub && (
        <div className="flex items-center gap-1">
          {trend === "up" && <span className="text-[10px] font-bold text-emerald-600">↑</span>}
          {trend === "down" && <span className="text-[10px] font-bold text-red-500">↓</span>}
          <span className="text-xs text-gray-400 font-medium">{sub}</span>
        </div>
      )}
    </motion.div>
  );
}
