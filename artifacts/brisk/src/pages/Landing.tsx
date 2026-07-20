import React from "react";
import { Link } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import {
  ArrowRight, Zap, Shield, CheckCircle, Smartphone, Globe,
  Layers, FolderKanban, DollarSign, Users, Video, FileText
} from "lucide-react";

function FadeUp({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94], delay }}
    >
      {children}
    </motion.div>
  );
}

const FEATURES = [
  { icon: FolderKanban, title: "Project Management", desc: "Kanban boards, milestones, and team assignments that feel effortless." },
  { icon: CheckCircle,  title: "Task Tracking",      desc: "Smart task lists with priority, status, and deadline tracking." },
  { icon: DollarSign,  title: "Financial Hub",       desc: "Invoices, expenses, and revenue analytics in one clean view." },
  { icon: Users,       title: "Team Directory",      desc: "Manage your people, roles, and workload in real-time." },
  { icon: Video,       title: "Meetings & Calendar", desc: "Schedule, track, and record meetings without switching tabs." },
  { icon: FileText,    title: "Client Portal",       desc: "Keep clients, contacts, and deals organized and accessible." },
];

const STATS = [
  { n: "12k+",   l: "Teams worldwide"       },
  { n: "99.9%",  l: "Uptime guarantee"      },
  { n: "4.9★",   l: "Average rating"        },
  { n: "< 40ms", l: "API response time"     },
];

export default function Landing() {
  return (
    <PublicLayout>

      {/* ── Hero ── */}
      <section className="relative bg-[#111] text-white overflow-hidden">
        {/* ambient blobs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full blur-[120px]"
            style={{ background: "rgba(255,255,255,0.03)" }}
          />
          <motion.div
            animate={{ scale: [1, 1.12, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-40 -right-40 w-[700px] h-[700px] rounded-full blur-[140px]"
            style={{ background: "rgba(255,255,255,0.03)" }}
          />
        </div>

        <div className="relative pt-28 pb-36 px-4 text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="inline-flex items-center gap-2 text-xs font-semibold bg-white/10 border border-white/10 rounded-full px-4 py-1.5 mb-8"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Now in public beta — try for free
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.02]"
            style={{ letterSpacing: "-1.5px" }}
          >
            The workspace for<br />
            <span className="text-white/40">ambitious teams</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut", delay: 0.25 }}
            className="text-lg md:text-xl text-white/50 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Brisk unifies your projects, finances, team, and clients into one
            incredibly fast, beautifully designed platform.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.38 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link href="/sign-up">
              <motion.div
                whileHover={{ scale: 1.03, boxShadow: "0 8px 32px rgba(255,255,255,0.15)" }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white text-[#111] px-8 text-sm font-bold cursor-pointer"
              >
                Start for free <ArrowRight className="w-4 h-4" />
              </motion.div>
            </Link>
            <Link href="/pricing">
              <motion.div
                whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                className="inline-flex h-12 items-center rounded-full border border-white/15 text-white/70 px-8 text-sm font-medium cursor-pointer transition-colors"
              >
                View pricing
              </motion.div>
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="flex flex-wrap items-center justify-center gap-8 mt-16 pt-12 border-t border-white/8"
          >
            {STATS.map(({ n, l }) => (
              <div key={l} className="text-center">
                <p className="text-2xl font-extrabold text-white tracking-tight">{n}</p>
                <p className="text-[11px] font-medium text-white/40 mt-0.5">{l}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Features grid ── */}
      <section className="py-28 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <FadeUp>
            <div className="text-center mb-16">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Everything you need</p>
              <h2 className="text-4xl font-extrabold tracking-tight text-[#111] mb-4" style={{ letterSpacing: "-0.8px" }}>
                One platform. Every workflow.
              </h2>
              <p className="text-gray-400 max-w-xl mx-auto leading-relaxed">
                We stripped away the clutter so your team can focus on what actually matters: doing great work.
              </p>
            </div>
          </FadeUp>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <FadeUp key={i} delay={i * 0.06}>
                <motion.div
                  whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(0,0,0,0.08)" }}
                  transition={{ type: "spring", stiffness: 320, damping: 28 }}
                  className="p-6 bg-white rounded-2xl border border-[#E5E7EB] cursor-default"
                >
                  <div className="w-10 h-10 bg-[#F7F7F7] border border-[#E5E7EB] rounded-xl flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5 text-[#111]" />
                  </div>
                  <h3 className="text-[15px] font-bold text-[#111] mb-1.5">{title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
                </motion.div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── Social proof banner ── */}
      <section className="py-16 px-4 bg-[#F7F7F7] border-y border-[#E5E7EB]">
        <FadeUp>
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-8">Trusted by teams at</p>
            <div className="flex flex-wrap items-center justify-center gap-10">
              {["Acme Corp", "Meridian", "Flux Studio", "Nova Labs", "Orbit"].map(name => (
                <span key={name} className="text-sm font-bold text-gray-300 tracking-wide">{name}</span>
              ))}
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ── Testimonial ── */}
      <section className="py-28 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <FadeUp>
            <div className="bg-[#111] rounded-3xl p-10 md:p-14 text-white relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full blur-[80px] opacity-10 bg-white pointer-events-none" />
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/30 mb-6">Customer story</p>
              <blockquote className="text-xl md:text-2xl font-semibold text-white leading-relaxed mb-8" style={{ letterSpacing: "-0.3px" }}>
                "Brisk replaced five different tools for our agency. The whole team was onboarded in a day. 
                It feels like it was designed specifically for us."
              </blockquote>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">SC</div>
                <div>
                  <p className="text-sm font-bold text-white">Sarah Chen</p>
                  <p className="text-xs text-white/40">CEO, Momentum Studio</p>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-32 px-4 bg-[#F7F7F7] border-t border-[#E5E7EB]">
        <div className="max-w-2xl mx-auto text-center">
          <FadeUp>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-4">Get started today</p>
            <h2 className="text-4xl font-extrabold tracking-tight text-[#111] mb-4" style={{ letterSpacing: "-0.8px" }}>
              Ready to work faster?
            </h2>
            <p className="text-gray-400 mb-10 leading-relaxed">
              Join thousands of teams already using Brisk to manage their work and business.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/sign-up">
                <motion.div
                  whileHover={{ y: -2, boxShadow: "0 8px 24px rgba(0,0,0,0.18)" }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex h-12 items-center rounded-full bg-[#111] text-white px-8 text-sm font-bold cursor-pointer"
                >
                  Create your workspace
                </motion.div>
              </Link>
              <Link href="/pricing" className="text-sm font-medium text-gray-400 hover:text-[#111] transition-colors">
                Compare plans →
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>

    </PublicLayout>
  );
}
