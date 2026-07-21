import React from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetDashboardSummary, useGetDashboardActivity } from "@workspace/api-client-react";
import { Link } from "wouter";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { FolderKanban, CheckSquare, DollarSign, Video, ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { fmtDateTime } from "@/lib/dateUtils";
import { useTheme } from "@/lib/theme";

/* ─── micro components ─────────────────────────────────── */

function Card({ children, className = "", style = {}, isDark }: {
  children: React.ReactNode; className?: string; style?: React.CSSProperties; isDark: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: isDark ? "0 8px 28px rgba(0,0,0,0.5)" : "0 8px 28px rgba(0,0,0,0.09)" }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
      className={`rounded-2xl overflow-hidden ${className}`}
      style={{
        background: isDark ? "#161616" : "#fff",
        border: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB",
        boxShadow: isDark ? "0 1px 3px rgba(0,0,0,0.3)" : "0 1px 3px rgba(0,0,0,0.05)",
        ...style,
      }}
    >
      {children}
    </motion.div>
  );
}

function CardHeader({ title, href, cta = "View all", isDark }: { title: string; href?: string; cta?: string; isDark: boolean }) {
  return (
    <div
      className="flex items-center justify-between px-5 py-4"
      style={{ borderBottom: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #F3F4F6" }}
    >
      <span className="text-[13px] font-bold" style={{ color: isDark ? "#F9FAFB" : "#111" }}>{title}</span>
      {href && (
        <Link href={href} className="flex items-center gap-1 text-[11px] font-semibold transition-colors" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>
          {cta} <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}

function SkeletonRow({ isDark }: { isDark: boolean }) {
  return (
    <div
      className="h-11 rounded-xl animate-pulse mx-4 mb-2"
      style={{ background: isDark ? "rgba(255,255,255,0.05)" : "#F9FAFB" }}
    />
  );
}

/* ─── page ─────────────────────────────────────────────── */

export default function DashboardHome() {
  const { isDark } = useTheme();
  const { data: summary, isLoading: ls } = useGetDashboardSummary();
  const { data: activities, isLoading: la } = useGetDashboardActivity({ limit: 5 });

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const totalIncome = summary?.totalIncome ?? 0;
  const totalExpenses = summary?.totalExpenses ?? 0;
  const net = totalIncome - totalExpenses;
  const openTasks = (summary?.totalTasks ?? 0) - (summary?.completedTasks ?? 0);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

  const rowBorder = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6";
  const hoverBg = isDark ? "rgba(255,255,255,0.04)" : "#FAFAFA";

  return (
    <DashboardLayout>
      {/* ── Greeting ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-6"
      >
        <p className="text-[11px] font-semibold uppercase tracking-widest mb-0.5" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>{dateStr}</p>
        <h1 className="text-2xl font-extrabold tracking-tight" style={{ letterSpacing: "-0.5px", color: isDark ? "#F9FAFB" : "#111" }}>
          {greeting} 👋
        </h1>
      </motion.div>

      {/* ── Stat cards row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <StatCard label="Active Projects" value={ls ? "…" : (summary?.activeProjects ?? 0)} icon={FolderKanban} sub="in progress" loading={ls} />
        <StatCard label="Open Tasks" value={ls ? "…" : openTasks} icon={CheckSquare} sub={`${summary?.completedTasks ?? 0} completed`} loading={ls} />
        <StatCard label="Net Revenue" value={ls ? "…" : fmt(net)} icon={DollarSign} sub="this month" trend="up" loading={ls} />
        <StatCard label="Meetings" value={ls ? "…" : (summary?.upcomingMeetingsCount ?? 0)} icon={Video} sub="upcoming" loading={ls} />
      </div>

      {/* ── Main grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">

        {/* Projects — 5 cols */}
        <div className="lg:col-span-5">
          <Card isDark={isDark}>
            <CardHeader title="Active projects" href="/dashboard/projects" isDark={isDark} />
            {ls ? (
              <div className="py-2">{[1,2,3,4].map(i => <SkeletonRow key={i} isDark={isDark} />)}</div>
            ) : !summary?.recentProjects?.length ? (
              <div className="px-5 py-8 text-center text-sm" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>
                No projects yet.{" "}
                <Link href="/dashboard/projects" className="font-semibold underline underline-offset-2" style={{ color: isDark ? "#F9FAFB" : "#111" }}>Create one</Link>
              </div>
            ) : (
              <div>
                {summary.recentProjects.slice(0, 5).map((p: any, i: number) => (
                  <Link key={p.id} href={`/dashboard/projects/${p.id}`}>
                    <motion.div
                      whileHover={{ backgroundColor: hoverBg }}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors cursor-pointer"
                      style={{ borderBottom: i < Math.min(summary.recentProjects.length, 5) - 1 ? rowBorder : "none" }}
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: isDark ? "rgba(255,255,255,0.07)" : "#F3F4F6" }}
                      >
                        <FolderKanban className="w-3.5 h-3.5" style={{ color: isDark ? "#9CA3AF" : "#6B7280" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold truncate" style={{ color: isDark ? "#F9FAFB" : "#111" }}>{p.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={p.progress ?? 0} className="h-1 flex-1" />
                          <span className="text-[10px] shrink-0" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>{p.progress ?? 0}%</span>
                        </div>
                      </div>
                      <StatusBadge value={p.status} />
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Tasks — 4 cols */}
        <div className="lg:col-span-4">
          <Card isDark={isDark}>
            <CardHeader title="Today's tasks" href="/dashboard/tasks" isDark={isDark} />
            {ls ? (
              <div className="py-2">{[1,2,3,4,5].map(i => <SkeletonRow key={i} isDark={isDark} />)}</div>
            ) : !summary?.todayTasks?.length ? (
              <div className="px-5 py-8 text-center text-sm" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>Nothing due today 🎉</div>
            ) : (
              <div>
                {summary.todayTasks.slice(0, 5).map((task: any, i: number) => (
                  <motion.div
                    key={task.id}
                    whileHover={{ backgroundColor: hoverBg }}
                    className="flex items-center gap-3 px-5 py-3 transition-colors"
                    style={{ borderBottom: i < 4 ? rowBorder : "none" }}
                  >
                    <div
                      className="w-4 h-4 rounded-[5px] shrink-0 border flex items-center justify-center transition-colors"
                      style={{
                        borderColor: task.status === "done"
                          ? (isDark ? "#E5E7EB" : "#111")
                          : (isDark ? "rgba(255,255,255,0.2)" : "#D1D5DB"),
                        background: task.status === "done"
                          ? (isDark ? "#E5E7EB" : "#111")
                          : "transparent",
                      }}
                    >
                      {task.status === "done" && (
                        <span style={{ color: isDark ? "#111" : "#fff", fontSize: 9 }}>✓</span>
                      )}
                    </div>
                    <span
                      className="flex-1 text-[13px] truncate"
                      style={{
                        color: task.status === "done"
                          ? (isDark ? "#4B5563" : "#9CA3AF")
                          : (isDark ? "#F9FAFB" : "#111"),
                        textDecoration: task.status === "done" ? "line-through" : "none",
                      }}
                    >
                      {task.title}
                    </span>
                    <StatusBadge value={task.priority} />
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Revenue card — 3 cols */}
        <div className="lg:col-span-3 flex flex-col gap-3.5">
          {/* Income vs Expense */}
          <Card isDark={isDark} style={{ flex: "none" }}>
            <div className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-widest mb-3" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>Revenue MTD</p>
              <p className="text-2xl font-extrabold tracking-tight mb-1" style={{ letterSpacing: "-0.6px", color: isDark ? "#F9FAFB" : "#111" }}>
                {ls ? "…" : fmt(net)}
              </p>
              <p className="text-xs mb-4" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>
                Income {fmt(totalIncome)} · Exp {fmt(totalExpenses)}
              </p>
              {/* Mini bar chart */}
              <div className="flex items-end gap-1" style={{ height: 48 }}>
                {[32, 55, 41, 68, 52, 74, 58, 82, 63, 78, 70, 100].map((h, i) => (
                  <motion.div
                    key={i}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ delay: i * 0.04, duration: 0.3, ease: "easeOut" }}
                    className="flex-1 rounded-sm origin-bottom"
                    style={{
                      height: `${h}%`,
                      background: i === 11
                        ? (isDark ? "#F9FAFB" : "#111")
                        : (isDark ? "rgba(255,255,255,0.1)" : "#F0F0F0"),
                    }}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Meetings CTA */}
          <Card isDark={isDark}>
            <div className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-widest mb-2" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>Upcoming</p>
              <p className="text-3xl font-extrabold tracking-tight mb-1" style={{ color: isDark ? "#F9FAFB" : "#111" }}>
                {ls ? "…" : (summary?.upcomingMeetingsCount ?? 0)}
              </p>
              <p className="text-xs mb-3" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>meetings scheduled</p>
              <Link href="/dashboard/meetings">
                <motion.div
                  whileHover={{ y: -1, boxShadow: isDark ? "0 4px 12px rgba(0,0,0,0.5)" : "0 4px 12px rgba(0,0,0,0.14)" }}
                  whileTap={{ scale: 0.98 }}
                  className="text-center text-[12px] font-semibold rounded-xl py-2"
                  style={{
                    background: isDark ? "#F9FAFB" : "#111",
                    color: isDark ? "#111" : "#fff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
                    cursor: "pointer",
                  }}
                >
                  View calendar
                </motion.div>
              </Link>
            </div>
          </Card>
        </div>

        {/* Activity feed — full width */}
        <div className="lg:col-span-12">
          <Card isDark={isDark}>
            <CardHeader title="Recent activity" isDark={isDark} />
            {la ? (
              <div className="py-2">{[1,2,3].map(i => <SkeletonRow key={i} isDark={isDark} />)}</div>
            ) : !activities?.length ? (
              <div className="px-5 py-8 text-center text-sm" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>No activity yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-0">
                {activities.slice(0, 5).map((a: any, i: number) => (
                  <motion.div
                    key={a.id}
                    whileHover={{ backgroundColor: hoverBg }}
                    className="flex flex-col gap-2 px-5 py-4 transition-colors"
                    style={{ borderRight: i < 4 ? rowBorder : "none" }}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold"
                      style={{
                        background: isDark ? "rgba(255,255,255,0.07)" : "#F3F4F6",
                        color: isDark ? "#9CA3AF" : "#6B7280",
                      }}
                    >
                      {(a.description?.[0] ?? "A").toUpperCase()}
                    </div>
                    <p className="text-[12px] leading-snug line-clamp-2" style={{ color: isDark ? "#D1D5DB" : "#374151" }}>{a.description}</p>
                    <p className="text-[10px] font-medium mt-auto" style={{ color: isDark ? "#6B7280" : "#9CA3AF" }}>
                      {fmtDateTime(a.createdAt)}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </div>

      </div>
    </DashboardLayout>
  );
}
