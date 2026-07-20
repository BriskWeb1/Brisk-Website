import { type LucideIcon } from "lucide-react";

export function StatCard({ label, value, icon: Icon, sub, loading }: {
  label: string; value: string | number; icon: LucideIcon; sub?: string; loading?: boolean;
}) {
  if (loading) return (
    <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-4 bg-gray-100 rounded w-24" />
        <div className="w-8 h-8 rounded-lg bg-gray-100" />
      </div>
      <div className="h-8 bg-gray-100 rounded w-16 mb-1" />
      <div className="h-3 bg-gray-100 rounded w-20" />
    </div>
  );
  return (
    <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className="w-8 h-8 rounded-lg bg-secondary/50 flex items-center justify-center">
          <Icon className="w-4 h-4 text-foreground" />
        </div>
      </div>
      <div className="text-3xl font-bold text-foreground">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-2 font-medium">{sub}</div>}
    </div>
  );
}
