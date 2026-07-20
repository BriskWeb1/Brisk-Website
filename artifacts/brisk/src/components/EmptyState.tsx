import React from "react";
import { type LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 px-8 text-center"
    >
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center mb-5">
          <Icon className="w-6 h-6 text-gray-400" />
        </div>
      )}
      <p className="text-[15px] font-semibold text-[#111] mb-1.5">{title}</p>
      {description && (
        <p className="text-sm text-gray-400 max-w-xs mb-6 leading-relaxed">{description}</p>
      )}
      {actionLabel && onAction && (
        <motion.button
          whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
          whileTap={{ scale: 0.98 }}
          onClick={onAction}
          className="px-4 py-2.5 text-[13px] font-semibold text-white rounded-xl"
          style={{ background: "#111", boxShadow: "0 1px 3px rgba(0,0,0,0.12)" }}
        >
          {actionLabel}
        </motion.button>
      )}
    </motion.div>
  );
}
