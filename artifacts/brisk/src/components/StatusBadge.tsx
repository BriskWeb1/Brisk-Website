import React from "react";

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  // Project statuses
  active:      { label: "Active",      color: "#16A34A", bg: "#F0FDF4" },
  completed:   { label: "Completed",   color: "#2563EB", bg: "#EFF6FF" },
  archived:    { label: "Archived",    color: "#6B7280", bg: "#F3F4F6" },
  on_hold:     { label: "On Hold",     color: "#D97706", bg: "#FFFBEB" },
  // Task statuses
  todo:        { label: "Todo",        color: "#6B7280", bg: "#F3F4F6" },
  in_progress: { label: "In Progress", color: "#2563EB", bg: "#EFF6FF" },
  review:      { label: "Review",      color: "#D97706", bg: "#FFFBEB" },
  done:        { label: "Done",        color: "#16A34A", bg: "#F0FDF4" },
  // Priority
  low:         { label: "Low",         color: "#16A34A", bg: "#F0FDF4" },
  medium:      { label: "Medium",      color: "#D97706", bg: "#FFFBEB" },
  high:        { label: "High",        color: "#DC2626", bg: "#FEF2F2" },
  urgent:      { label: "Urgent",      color: "#DC2626", bg: "#FEF2F2" },
  // Invoice
  paid:        { label: "Paid",        color: "#16A34A", bg: "#F0FDF4" },
  pending:     { label: "Pending",     color: "#D97706", bg: "#FFFBEB" },
  overdue:     { label: "Overdue",     color: "#DC2626", bg: "#FEF2F2" },
  draft:       { label: "Draft",       color: "#6B7280", bg: "#F3F4F6" },
  // Employee
  full_time:   { label: "Full Time",   color: "#2563EB", bg: "#EFF6FF" },
  part_time:   { label: "Part Time",   color: "#D97706", bg: "#FFFBEB" },
  contractor:  { label: "Contractor",  color: "#16A34A", bg: "#F0FDF4" },
};

export function StatusBadge({ value }: { value?: string }) {
  const key = (value ?? "").toLowerCase().replace(/[^a-z_]/g, "_");
  const cfg = STATUS_MAP[key] ?? { label: value ?? "Unknown", color: "#6B7280", bg: "#F3F4F6" };
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold whitespace-nowrap"
      style={{ color: cfg.color, background: cfg.bg }}
    >
      {cfg.label}
    </span>
  );
}
