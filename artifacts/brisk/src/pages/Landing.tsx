import React, { useState } from "react";
import { Link } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowRight, Check, Zap, Clock,
  FolderKanban, CheckCircle, DollarSign, Users, Video, FileText
} from "lucide-react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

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

const STARTER_FEATURES = [
  "Up to 5 projects",
  "Basic task management (100 tasks/mo)",
  "Client directory (up to 10 clients)",
  "Simple invoicing",
  "Calendar & events",
  "Community support",
];

const PRO_FEATURES = [
  "Unlimited projects",
  "Unlimited tasks & kanban boards",
  "Unlimited clients & contacts",
  "Financial analytics & reporting",
  "Meetings & video scheduling",
  "Team directory (up to 10 members)",
  "Priority email support",
  "Custom workflows",
];

const FAQS = [
  { q: "How does data sync work?",         a: "Brisk syncs your data in real-time across all your devices. We use optimistic UI updates so the interface feels instant, while securely saving to our cloud infrastructure in the background." },
  { q: "How secure is my data?",           a: "We use AES-256 encryption at rest and TLS 1.3 in transit. Brisk is fully compliant with SOC 2 and GDPR. Your data is yours — we never sell it." },
  { q: "Can I cancel anytime?",            a: "Yes. No long-term contracts unless you explicitly choose an annual plan. Cancel your monthly or yearly plan directly from billing settings, no questions asked." },
  { q: "Can I switch plans later?",        a: "Absolutely. Upgrade or downgrade at any time. Prorated charges or credits are automatically applied to your account." },
  { q: "Do you offer a free trial?",       a: "Yes — every new account starts with a full 30-day free trial, no credit card required. You get access to all features during the trial, and you can upgrade to a paid plan at any time before it ends." },
];

const contactSchema = z.object({
  name:    z.string().min(2, "Name is required"),
  email:   z.string().email("Invalid email address"),
  subject: z.string().min(5, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

export default function Landing() {
  const [isYearly, setIsYearly] = useState(true);
  const starterPrice = isYearly ? 9 : 12;
  const proPrice     = isYearly ? 24 : 29;

  const { toast } = useToast();
  const [contactLoading, setContactLoading] = useState(false);
  const form = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });
  const onSubmit = async (data: z.infer<typeof contactSchema>) => {
    setContactLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to send");
      toast({ title: "Message sent!", description: "We'll get back to you as soon as possible." });
      form.reset();
    } catch {
      toast({ title: "Something went wrong", description: "Please try again or email us directly.", variant: "destructive" });
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <PublicLayout>

      {/* ── Hero ── */}
      <section className="relative bg-[#111] text-white overflow-hidden">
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
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            30-day free trial — no credit card required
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
                Start free trial <ArrowRight className="w-4 h-4" />
              </motion.div>
            </Link>
            <a href="#pricing">
              <motion.div
                whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                className="inline-flex h-12 items-center rounded-full border border-white/15 text-white/70 px-8 text-sm font-medium cursor-pointer transition-colors"
              >
                View pricing
              </motion.div>
            </a>
          </motion.div>

          {/* Trial trust row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.55 }}
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mt-6"
          >
            {[
              { icon: "✓", text: "30 days free" },
              { icon: "✓", text: "No credit card needed" },
              { icon: "✓", text: "Cancel anytime" },
            ].map(({ icon, text }) => (
              <span key={text} className="flex items-center gap-1.5 text-[12px] font-medium text-white/35">
                <span className="text-emerald-400">{icon}</span> {text}
              </span>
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

      {/* ── Pricing ── */}
      <section id="pricing" className="py-28 px-4 bg-[#F7F7F7] border-y border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto">
          <FadeUp>
            <div className="text-center mb-14">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Pricing</p>
              <h2 className="text-4xl font-extrabold tracking-tight text-[#111] mb-3" style={{ letterSpacing: "-0.8px" }}>
                Simple, honest pricing
              </h2>
              <p className="text-gray-400">No hidden fees. Cancel anytime.</p>

              <div className="flex items-center justify-center gap-4 mt-8">
                <span className={`text-sm font-medium ${!isYearly ? "text-[#111]" : "text-gray-400"}`}>Monthly</span>
                <Switch checked={isYearly} onCheckedChange={setIsYearly} />
                <span className={`text-sm font-medium flex items-center gap-2 ${isYearly ? "text-[#111]" : "text-gray-400"}`}>
                  Yearly
                  <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">Save 25%</span>
                </span>
              </div>
            </div>
          </FadeUp>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Starter */}
            <FadeUp delay={0.05}>
              <motion.div
                whileHover={{ y: -4, boxShadow: "0 12px 32px rgba(0,0,0,0.08)" }}
                className="bg-white rounded-3xl border border-[#E5E7EB] p-8 h-full flex flex-col"
              >
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xl font-extrabold text-[#111]">Starter</h3>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
                    <Clock className="w-3 h-3" /> 30-day free trial
                  </span>
                </div>
                <p className="text-sm text-gray-400 mb-6">Perfect for freelancers and individuals.</p>
                <div className="mb-7">
                  <span className="text-5xl font-extrabold text-[#111]" style={{ letterSpacing: "-1px" }}>${starterPrice}</span>
                  <span className="text-gray-400 text-sm">/mo</span>
                  {isYearly && <p className="text-[11px] text-gray-400 mt-1">Billed as ${starterPrice * 12}/yr</p>}
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {STARTER_FEATURES.map((f, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                      <div className="w-5 h-5 rounded-full bg-[#F7F7F7] border border-[#E5E7EB] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-gray-500" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/sign-up">
                  <motion.div
                    whileHover={{ backgroundColor: "#1A1A1A" }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full h-12 items-center justify-center rounded-2xl bg-[#111] text-white text-sm font-bold cursor-pointer transition-colors"
                  >
                    Start 30-day free trial
                  </motion.div>
                </Link>
                <p className="text-center text-[11px] text-gray-400 mt-3">No credit card required</p>
              </motion.div>
            </FadeUp>

            {/* Professional */}
            <FadeUp delay={0.12}>
              <motion.div
                whileHover={{ y: -4, boxShadow: "0 20px 48px rgba(0,0,0,0.14)" }}
                className="relative bg-[#111] rounded-3xl p-8 text-white overflow-hidden h-full flex flex-col"
              >
                <div className="absolute top-6 right-6 flex items-center gap-1.5 bg-white/15 border border-white/10 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  <Zap className="w-3 h-3" /> Most Popular
                </div>
                <div className="absolute top-6 left-8 flex items-center gap-1 bg-emerald-500/20 border border-emerald-400/20 text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-full">
                  <Clock className="w-3 h-3" /> 30-day free trial
                </div>
                <div className="absolute -bottom-16 -right-16 w-48 h-48 rounded-full blur-[60px] bg-white/5 pointer-events-none" />
                <h3 className="text-xl font-extrabold text-white mb-1">Professional</h3>
                <p className="text-sm text-white/50 mb-6">For teams and growing businesses.</p>
                <div className="mb-7">
                  <span className="text-5xl font-extrabold text-white" style={{ letterSpacing: "-1px" }}>${proPrice}</span>
                  <span className="text-white/40 text-sm">/mo</span>
                  {isYearly && <p className="text-[11px] text-white/40 mt-1">Billed as ${proPrice * 12}/yr</p>}
                </div>
                <ul className="space-y-3 mb-8 flex-1">
                  {PRO_FEATURES.map((f, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-white/80">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-white/15">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/sign-up">
                  <motion.div
                    whileHover={{ boxShadow: "0 8px 24px rgba(255,255,255,0.15)" }}
                    whileTap={{ scale: 0.98 }}
                    className="flex w-full h-12 items-center justify-center rounded-2xl bg-white text-[#111] text-sm font-bold cursor-pointer"
                  >
                    Start 30-day free trial
                  </motion.div>
                </Link>
                <p className="text-center text-[11px] text-white/30 mt-3">No credit card required</p>
              </motion.div>
            </FadeUp>
          </div>

          {/* Guarantee row */}
          <FadeUp delay={0.2}>
            <div className="flex flex-wrap items-center justify-center gap-8 mt-12">
              {["✓  30-day free trial, no card needed","✓  7-day money-back guarantee","✓  Cancel anytime, no questions","✓  SOC 2 compliant"].map(t => (
                <span key={t} className="text-sm text-gray-400 font-medium">{t}</span>
              ))}
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="faq" className="py-28 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <FadeUp>
            <div className="text-center mb-14">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">FAQ</p>
              <h2 className="text-4xl font-extrabold tracking-tight text-[#111] mb-3" style={{ letterSpacing: "-0.8px" }}>
                Frequently asked questions
              </h2>
              <p className="text-gray-400">Everything you need to know about Brisk.</p>
            </div>
          </FadeUp>
          <FadeUp delay={0.08}>
            <Accordion type="single" collapsible className="w-full">
              {FAQS.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border-[#E5E7EB]">
                  <AccordionTrigger className="text-left font-semibold text-[15px] py-5 text-[#111] hover:no-underline">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-400 leading-relaxed pb-5">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </FadeUp>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="py-28 px-4 bg-[#F7F7F7] border-t border-[#E5E7EB]">
        <div className="max-w-xl mx-auto">
          <FadeUp>
            <div className="text-center mb-12">
              <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-3">Contact</p>
              <h2 className="text-4xl font-extrabold tracking-tight text-[#111] mb-3" style={{ letterSpacing: "-0.8px" }}>
                Get in touch
              </h2>
              <p className="text-gray-400">Have a question? We'd love to hear from you.</p>
            </div>
          </FadeUp>
          <FadeUp delay={0.08}>
            <div className="bg-white rounded-3xl border border-[#E5E7EB] p-8 shadow-sm">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-[#111]">Name</FormLabel>
                        <FormControl><Input placeholder="Jane Doe" className="bg-white text-gray-900 border-gray-200 placeholder:text-gray-400" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-[#111]">Email</FormLabel>
                        <FormControl><Input placeholder="jane@example.com" className="bg-white text-gray-900 border-gray-200 placeholder:text-gray-400" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="subject" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#111]">Subject</FormLabel>
                      <FormControl><Input placeholder="How can we help?" className="bg-white text-gray-900 border-gray-200 placeholder:text-gray-400" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="message" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-semibold text-[#111]">Message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Type your message here..." className="min-h-[140px] bg-white text-gray-900 border-gray-200 placeholder:text-gray-400" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" disabled={contactLoading} className="w-full rounded-full h-12 text-sm font-bold">
                    {contactLoading ? "Sending…" : "Send Message"}
                  </Button>
                </form>
              </Form>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-32 px-4 bg-[#111]">
        <div className="max-w-2xl mx-auto text-center">
          <FadeUp>
            <p className="text-[11px] font-bold uppercase tracking-widest text-white/30 mb-4">Get started today</p>
            <h2 className="text-4xl font-extrabold tracking-tight text-white mb-4" style={{ letterSpacing: "-0.8px" }}>
              Ready to work faster?
            </h2>
            <p className="text-white/40 mb-10 leading-relaxed">
              Join thousands of teams already using Brisk to manage their work and business.
              <br />
              <span className="text-white/25">Start your 30-day free trial — no credit card required.</span>
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/sign-up">
                <motion.div
                  whileHover={{ scale: 1.03, boxShadow: "0 8px 32px rgba(255,255,255,0.15)" }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-white text-[#111] px-8 text-sm font-bold cursor-pointer"
                >
                  <Clock className="w-4 h-4" /> Start free trial
                </motion.div>
              </Link>
              <a href="#pricing" className="text-sm font-medium text-white/40 hover:text-white transition-colors">
                Compare plans →
              </a>
            </div>
            <p className="text-white/20 text-xs mt-5">30 days free · No credit card · Cancel anytime</p>
          </FadeUp>
        </div>
      </section>

    </PublicLayout>
  );
}
