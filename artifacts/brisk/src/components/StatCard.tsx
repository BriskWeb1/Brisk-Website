import { type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "@/lib/theme";

export function StatCard({ label, value, icon: Icon, sub, loading, trend }: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  sub?: string;
  loading?: boolean;
  trend?: "up" | "down" | "neutral";
}) {
  const { isDark } = useTheme();

  const cardStyle = {
    border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #E5E7EB",
    boxShadow: isDark ? "0 1px 3px rgba(0,0,0,0.3)" : "0 1px 3px rgba(0,0,0,0.05)",
  };

  if (loading) return (
    <div
      className="rounded-2xl p-5 animate-pulse"
      style={{ background: isDark ? "#161616" : "#fff", ...cardStyle }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="h-3 rounded-full w-20" style={{ background: isDark ? "rgba(255,255,255,0.07)" : "#F3F4F6" }} />
        <div className="w-8 h-8 rounded-xl" style={{ background: isDark ? "rgba(255,255,255,0.07)" : "#F3F4F6" }} />
      </div>
      <div className="h-9 rounded-lg w-16 mb-2" style={{ background: isDark ? "rgba(255,255,255,0.07)" : "#F3F4F6" }} />
      <div className="h-3 rounded-full w-24" style={{ background: isDark ? "rgba(255,255,255,0.07)" : "#F3F4F6" }} />
    </div>
  );

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: isDark ? "0 8px 24px rgba(0,0,0,0.4)" : "0 8px 24px rgba(0,0,0,0.10)" }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="rounded-2xl p-5 cursor-default"
      style={{ background: isDark ? "#161616" : "#fff", ...cardStyle }}
    >
      <div className="flex items-start justify-between mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>{label}</span>
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{
            background: isDark ? "rgba(255,255,255,0.06)" : "#F9FAFB",
            border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #F3F4F6",
          }}
        >
          <Icon className="w-4 h-4" style={{ color: isDark ? "#9CA3AF" : "#6B7280" }} />
        </div>
      </div>
      <div
        className="text-3xl font-extrabold tracking-tight mb-1"
        style={{ letterSpacing: "-0.8px", color: isDark ? "#F9FAFB" : "#111" }}
      >
        {value}
      </div>
      {sub && (
        <div className="flex items-center gap-1">
          {trend === "up" && <span className="text-[10px] font-bold text-emerald-500">↑</span>}
          {trend === "down" && <span className="text-[10px] font-bold text-red-400">↓</span>}
          <span className="text-xs font-medium" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>{sub}</span>
        </div>
      )}
    </motion.div>
  );
}
