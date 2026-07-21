import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetFinanceSummary, useListTransactions, useCreateTransaction } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { DollarSign, Wallet, ArrowUpRight, ArrowDownRight, Plus, Receipt } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { getListTransactionsQueryKey, getGetFinanceSummaryQueryKey } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate } from "@/lib/dateUtils";
import { useTheme } from "@/lib/theme";

const formSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

const formatCurrency = (val: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 }).format(val || 0);

export default function Finance() {
  const { isDark } = useTheme();
  const { data: summary, isLoading: loadingSummary } = useGetFinanceSummary();
  const { data: transactions, isLoading: loadingTx } = useListTransactions({ limit: 20 });
  const createTransaction = useCreateTransaction();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const CHART_COLORS = isDark
    ? ["#E5E7EB", "#9CA3AF", "#6B7280", "#4B5563", "#374151", "#1F2937"]
    : ["#111111", "#555555", "#888888", "#AAAAAA", "#CCCCCC", "#EEEEEE"];

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { type: "expense", amount: 0, category: "", description: "", date: new Date().toISOString().split("T")[0] },
  });

  useEffect(() => { if (!open) form.reset(); }, [open, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createTransaction.mutate(
      { data: { ...data, date: new Date(data.date).toISOString() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetFinanceSummaryQueryKey() });
          setOpen(false);
        },
      }
    );
  };

  const mergedMonthly = (() => {
    const map = new Map<string, { month: string; income: number; expense: number }>();
    (summary?.monthlyIncome ?? []).forEach((m) => {
      map.set(m.month, { month: m.month, income: Number(m.amount) || 0, expense: 0 });
    });
    (summary?.monthlyExpenses ?? []).forEach((m) => {
      const existing = map.get(m.month);
      if (existing) { existing.expense = Number(m.amount) || 0; }
      else { map.set(m.month, { month: m.month, income: 0, expense: Number(m.amount) || 0 }); }
    });
    return Array.from(map.values());
  })();

  const withPct = (summary?.expensesByCategory ?? []).map((c) => ({
    ...c,
    amount: Number(c.amount) || 0,
    computedPct: (c as any).percentage ?? 0,
  }));

  const cardBg = isDark ? "#161616" : "#fff";
  const cardBorder = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB";
  const dividerBorder = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6";
  const headingColor = isDark ? "#F9FAFB" : "#111";
  const theadBg = isDark ? "rgba(255,255,255,0.03)" : "#FAFAFA";
  const rowHoverBg = isDark ? "rgba(255,255,255,0.04)" : "#FAFAFA";
  const tooltipStyle = {
    borderRadius: "12px",
    border: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #E5E7EB",
    background: isDark ? "#1a1a1a" : "#fff",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    fontSize: 12,
    color: isDark ? "#F9FAFB" : "#111",
  };

  if (loadingSummary || loadingTx) {
    return (
      <DashboardLayout>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map(i => <StatCard key={i} loading label="" value="" icon={Wallet} />)}
        </div>
        <div className="h-[400px] rounded-2xl animate-pulse dark:bg-white/5 bg-gray-100 border border-[#E5E7EB] dark:border-white/[0.07]" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Overview</p>
            <h1 className="text-xl font-extrabold tracking-tight dark:text-white text-[#111]" style={{ letterSpacing: "-0.4px" }}>Finance</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
              >
                <Plus className="w-4 h-4" /> Add Transaction
              </motion.button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-md overflow-y-auto">
              <SheetHeader className="mb-6"><SheetTitle>Add New Transaction</SheetTitle></SheetHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="type" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="income">Income</SelectItem>
                            <SelectItem value="expense">Expense</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="amount" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount ($)</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-400 text-sm">$</span>
                            <Input type="number" step="0.01" min="0.01" className="pl-7" {...field} />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="category" render={({ field }) => (
                    <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="E.g. Software, Office, Consulting" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Description (optional)</FormLabel><FormControl><Input placeholder="Brief details..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="date" render={({ field }) => (
                    <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="pt-4">
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={createTransaction.isPending}
                      className="w-full bg-[#111] text-white rounded-xl py-2.5 text-[13px] font-semibold disabled:opacity-50"
                    >
                      {createTransaction.isPending ? "Adding…" : "Add Transaction"}
                    </motion.button>
                  </div>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Revenue" value={formatCurrency(summary?.totalIncome ?? 0)} icon={ArrowUpRight} trend="up" sub="All time income" />
          <StatCard label="Total Expenses" value={formatCurrency(summary?.totalExpenses ?? 0)} icon={ArrowDownRight} trend="down" sub="All time expenses" />
          <StatCard label="Net Profit" value={formatCurrency(summary?.netProfit ?? 0)} icon={Wallet} sub="Revenue minus expenses" />
          <StatCard
            label="Pending Invoices"
            value={formatCurrency(summary?.pendingInvoicesAmount ?? 0)}
            icon={DollarSign}
            sub={`${summary?.pendingInvoicesCount ?? 0} invoice${(summary?.pendingInvoicesCount ?? 0) !== 1 ? "s" : ""} pending`}
          />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">

          {/* Bar chart */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="lg:col-span-2 rounded-2xl overflow-hidden"
            style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
          >
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: dividerBorder }}>
              <h2 className="text-[13px] font-bold" style={{ color: headingColor }}>Income vs Expenses</h2>
              <div className="flex items-center gap-4 text-[11px] text-gray-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: isDark ? "#E5E7EB" : "#111" }} />Income
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: isDark ? "#4B5563" : "#D1D5DB" }} />Expenses
                </span>
              </div>
            </div>
            <div className="p-5">
              {mergedMonthly.length === 0 ? (
                <div className="h-[260px] flex items-center justify-center text-sm text-gray-400">
                  No data yet. Add transactions to see your chart.
                </div>
              ) : (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mergedMonthly} barGap={4}>
                      <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} tickMargin={10} tick={{ fill: "#9CA3AF" }} />
                      <YAxis
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={v => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                        width={50}
                        tick={{ fill: "#9CA3AF" }}
                      />
                      <Tooltip
                        cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "#FAFAFA" }}
                        contentStyle={tooltipStyle}
                        formatter={(val: number) => [formatCurrency(val)]}
                      />
                      <Bar dataKey="income" fill={isDark ? "#E5E7EB" : "#111111"} radius={[4, 4, 0, 0]} maxBarSize={32} />
                      <Bar dataKey="expense" fill={isDark ? "#4B5563" : "#D1D5DB"} radius={[4, 4, 0, 0]} maxBarSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>

          {/* Pie chart */}
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="rounded-2xl overflow-hidden"
            style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
          >
            <div className="px-5 py-4" style={{ borderBottom: dividerBorder }}>
              <h2 className="text-[13px] font-bold" style={{ color: headingColor }}>Expense Breakdown</h2>
            </div>
            <div className="p-5">
              {(!withPct || withPct.length === 0) ? (
                <div className="h-[200px] flex items-center justify-center text-sm text-gray-400">No expense data</div>
              ) : (
                <>
                  <div className="h-[160px] flex items-center justify-center mb-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={withPct} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius={50} outerRadius={70} stroke="none" paddingAngle={2}>
                          {withPct.map((_, i) => (
                            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} formatter={(val: number) => [formatCurrency(val)]} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {withPct.slice(0, 5).map((c, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                          <span className="text-[12px] text-gray-500 dark:text-gray-400 truncate">{c.category}</span>
                        </div>
                        <span className="text-[12px] font-bold shrink-0 ml-2" style={{ color: headingColor }}>{c.computedPct}%</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </div>

        {/* Transactions table */}
        <div className="rounded-2xl overflow-hidden" style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: dividerBorder }}>
            <h2 className="text-[13px] font-bold" style={{ color: headingColor }}>Recent Transactions</h2>
            {transactions && transactions.length > 0 && (
              <span className="text-[11px] text-gray-400 font-medium">{transactions.length} records</span>
            )}
          </div>
          {!transactions || transactions.length === 0 ? (
            <div className="p-16 text-center">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 dark:bg-white/[0.06] bg-[#F7F7F7] border border-[#E5E7EB] dark:border-white/10">
                <Receipt className="w-6 h-6 text-gray-400" />
              </div>
              <p className="text-[13px] font-medium text-gray-400">No transactions yet.</p>
              <p className="text-[12px] text-gray-400 dark:text-gray-500 mt-1">Add your first transaction to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead style={{ background: theadBg, borderBottom: dividerBorder }}>
                  <tr>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Description</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Category</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Date</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Type</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr
                      key={t.id}
                      className="transition-colors last:border-b-0"
                      style={{ borderBottom: dividerBorder }}
                      onMouseEnter={e => (e.currentTarget.style.background = rowHoverBg)}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <td className="px-5 py-3.5 text-[13px] font-medium text-gray-700 dark:text-gray-300">{t.description || t.category}</td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{t.category}</td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400 whitespace-nowrap">{fmtDate(t.date)}</td>
                      <td className="px-5 py-3.5"><StatusBadge value={t.type} /></td>
                      <td className={`px-5 py-3.5 text-right text-[13px] font-bold whitespace-nowrap ${t.type === "income" ? "text-emerald-500" : "dark:text-gray-200 text-[#111]"}`}>
                        {t.type === "income" ? "+" : "−"}{formatCurrency(Number(t.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </motion.div>
    </DashboardLayout>
  );
}
