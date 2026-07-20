import React from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetDashboardSummary, useGetDashboardActivity } from "@workspace/api-client-react";
import { Link } from "wouter";
import { StatusBadge } from "@/components/StatusBadge";
import { StatCard } from "@/components/StatCard";
import { FolderKanban, CheckSquare, DollarSign, Video, ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";

/* ─── micro components ─────────────────────────────────── */

function Card({ children, className = "", style = {} }: {
  children: React.ReactNode; className?: string; style?: React.CSSProperties;
}) {
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: "0 8px 28px rgba(0,0,0,0.09)" }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
      className={`bg-white rounded-2xl overflow-hidden ${className}`}
      style={{ border: "1px solid #E5E7EB", boxShadow: "0 1px 3px rgba(0,0,0,0.05)", ...style }}
    >
      {children}
    </motion.div>
  );
}

function CardHeader({ title, href, cta = "View all" }: { title: string; href?: string; cta?: string }) {
  return (
    <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid #F3F4F6" }}>
      <span className="text-[13px] font-bold text-[#111]">{title}</span>
      {href && (
        <Link href={href} className="flex items-center gap-1 text-[11px] font-semibold text-gray-400 hover:text-gray-700 transition-colors">
          {cta} <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}

function SkeletonRow() {
  return <div className="h-11 rounded-xl bg-gray-50 animate-pulse mx-4 mb-2" />;
}

/* ─── page ─────────────────────────────────────────────── */

export default function DashboardHome() {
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

  return (
    <DashboardLayout>
      {/* ── Greeting ── */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mb-6"
      >
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-0.5">{dateStr}</p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.5px" }}>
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
          <Card>
            <CardHeader title="Active projects" href="/dashboard/projects" />
            {ls ? (
              <div className="py-2">{[1,2,3,4].map(i => <SkeletonRow key={i} />)}</div>
            ) : !summary?.recentProjects?.length ? (
              <div className="px-5 py-8 text-center text-sm text-gray-400">
                No projects yet.{" "}
                <Link href="/dashboard/projects" className="font-semibold text-[#111] underline underline-offset-2">Create one</Link>
              </div>
            ) : (
              <div>
                {summary.recentProjects.slice(0, 5).map((p: any, i: number) => (
                  <Link key={p.id} href={`/dashboard/projects/${p.id}`}>
                    <motion.div
                      whileHover={{ backgroundColor: "#FAFAFA" }}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors cursor-pointer"
                      style={{ borderBottom: i < summary.recentProjects.length - 1 ? "1px solid #F3F4F6" : "none" }}
                    >
                      <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                        <FolderKanban className="w-3.5 h-3.5 text-gray-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-[#111] truncate">{p.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Progress value={p.progress ?? 0} className="h-1 flex-1" />
                          <span className="text-[10px] text-gray-400 shrink-0">{p.progress ?? 0}%</span>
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
          <Card>
            <CardHeader title="Today's tasks" href="/dashboard/tasks" />
            {ls ? (
              <div className="py-2">{[1,2,3,4,5].map(i => <SkeletonRow key={i} />)}</div>
            ) : !summary?.todayTasks?.length ? (
              <div className="px-5 py-8 text-center text-sm text-gray-400">Nothing due today 🎉</div>
            ) : (
              <div>
                {summary.todayTasks.slice(0, 5).map((task: any, i: number) => (
                  <motion.div
                    key={task.id}
                    whileHover={{ backgroundColor: "#FAFAFA" }}
                    className="flex items-center gap-3 px-5 py-3 transition-colors"
                    style={{ borderBottom: i < 4 ? "1px solid #F3F4F6" : "none" }}
                  >
                    <div
                      className="w-4 h-4 rounded-[5px] shrink-0 border flex items-center justify-center transition-colors"
                      style={{
                        borderColor: task.status === "done" ? "#111" : "#D1D5DB",
                        background: task.status === "done" ? "#111" : "transparent",
                      }}
                    >
                      {task.status === "done" && <span className="text-white" style={{ fontSize: 9 }}>✓</span>}
                    </div>
                    <span
                      className="flex-1 text-[13px] truncate"
                      style={{
                        color: task.status === "done" ? "#9CA3AF" : "#111",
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
          <Card style={{ flex: "none" }}>
            <div className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Revenue MTD</p>
              <p className="text-2xl font-extrabold tracking-tight text-[#111] mb-1" style={{ letterSpacing: "-0.6px" }}>
                {ls ? "…" : fmt(net)}
              </p>
              <p className="text-xs text-gray-400 mb-4">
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
                    style={{ height: `${h}%`, background: i === 11 ? "#111" : "#F0F0F0" }}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Meetings CTA */}
          <Card>
            <div className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-2">Upcoming</p>
              <p className="text-3xl font-extrabold text-[#111] tracking-tight mb-1">
                {ls ? "…" : (summary?.upcomingMeetingsCount ?? 0)}
              </p>
              <p className="text-xs text-gray-400 mb-3">meetings scheduled</p>
              <Link href="/dashboard/meetings">
                <motion.div
                  whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.14)" }}
                  whileTap={{ scale: 0.98 }}
                  className="text-center text-[12px] font-semibold text-white rounded-xl py-2"
                  style={{ background: "#111", boxShadow: "0 1px 3px rgba(0,0,0,0.12)", cursor: "pointer" }}
                >
                  View calendar
                </motion.div>
              </Link>
            </div>
          </Card>
        </div>

        {/* Activity feed — full width */}
        <div className="lg:col-span-12">
          <Card>
            <CardHeader title="Recent activity" />
            {la ? (
              <div className="py-2">{[1,2,3].map(i => <SkeletonRow key={i} />)}</div>
            ) : !activities?.length ? (
              <div className="px-5 py-8 text-center text-sm text-gray-400">No activity yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-0">
                {activities.slice(0, 5).map((a: any, i: number) => (
                  <motion.div
                    key={a.id}
                    whileHover={{ backgroundColor: "#FAFAFA" }}
                    className="flex flex-col gap-2 px-5 py-4 transition-colors"
                    style={{ borderRight: i < 4 ? "1px solid #F3F4F6" : "none" }}
                  >
                    <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-[11px] font-bold text-gray-600">
                      {(a.description?.[0] ?? "A").toUpperCase()}
                    </div>
                    <p className="text-[12px] text-gray-700 leading-snug line-clamp-2">{a.description}</p>
                    <p className="text-[10px] text-gray-400 font-medium mt-auto">
                      {new Date(a.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}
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
