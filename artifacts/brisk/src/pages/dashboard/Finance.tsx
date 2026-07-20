import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetFinanceSummary, useListTransactions, useCreateTransaction } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { DollarSign, Wallet, ArrowUpRight, ArrowDownRight, Plus, Receipt } from "lucide-react";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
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

const formSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  date: z.string().min(1, "Date is required"),
});

export default function Finance() {
  const { data: summary, isLoading: isLoadingSummary } = useGetFinanceSummary();
  const { data: transactions, isLoading: isLoadingTransactions } = useListTransactions({ limit: 10 });
  const createTransaction = useCreateTransaction();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { type: "expense", amount: 0, category: "", description: "", date: new Date().toISOString().split('T')[0] }
  });

  useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createTransaction.mutate({ data: {
      ...data,
      date: new Date(data.date).toISOString()
    } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTransactionsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetFinanceSummaryQueryKey() });
        setOpen(false);
      }
    });
  };

  const chartColors = ["#111111", "#444444", "#777777", "#AAAAAA", "#CCCCCC", "#EEEEEE"];

  if (isLoadingSummary || isLoadingTransactions) {
    return (
      <DashboardLayout title="Finance">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map(i => <StatCard key={i} loading label="" value="" icon={Wallet} />)}
        </div>
        <div className="h-[400px] bg-white rounded-2xl animate-pulse border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]" />
      </DashboardLayout>
    );
  }

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);

  return (
    <DashboardLayout title="Finance">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Overview</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Finance</h1>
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
              <SheetHeader className="mb-6">
                <SheetTitle>Add New Transaction</SheetTitle>
              </SheetHeader>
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
                      <FormItem><FormLabel>Amount</FormLabel><FormControl><div className="relative"><span className="absolute left-3 top-2.5 text-gray-400">$</span><Input type="number" step="0.01" className="pl-7" {...field} /></div></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="category" render={({ field }) => (
                    <FormItem><FormLabel>Category</FormLabel><FormControl><Input placeholder="E.g. Software, Office, Consulting" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Description (Optional)</FormLabel><FormControl><Input placeholder="Brief details..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="date" render={({ field }) => (
                    <FormItem><FormLabel>Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="pt-4">
                    <Button type="submit" className="w-full" disabled={createTransaction.isPending}>Add Transaction</Button>
                  </div>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard label="Total Revenue" value={formatCurrency(summary?.totalIncome || 0)} icon={ArrowUpRight} />
          <StatCard label="Total Expenses" value={formatCurrency(summary?.totalExpenses || 0)} icon={ArrowDownRight} />
          <StatCard label="Net Profit" value={formatCurrency(summary?.netProfit || 0)} icon={Wallet} />
          <StatCard label="Pending Invoices" value={formatCurrency(summary?.pendingInvoicesAmount || 0)} sub={`${summary?.pendingInvoicesCount || 0} invoices pending`} icon={DollarSign} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
              <h2 className="text-[13px] font-bold text-[#111]">Income vs Expenses</h2>
            </div>
            <div className="p-5">
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary?.monthlyIncome.map((inc, i) => ({
                    month: inc.month,
                    income: inc.amount,
                    expense: summary.monthlyExpenses[i]?.amount || 0
                  }))}>
                    <XAxis dataKey="month" fontSize={11} tickLine={false} axisLine={false} tickMargin={10} tick={{ fill: '#9CA3AF' }} />
                    <YAxis fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} width={55} tick={{ fill: '#9CA3AF' }} />
                    <Tooltip cursor={{ fill: '#FAFAFA' }} contentStyle={{ borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} />
                    <Bar dataKey="income" fill="#111111" radius={[4, 4, 0, 0]} maxBarSize={36} />
                    <Bar dataKey="expense" fill="#D1D5DB" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -2 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
              <h2 className="text-[13px] font-bold text-[#111]">Expense Breakdown</h2>
            </div>
            <div className="p-5">
              <div className="h-[180px] flex items-center justify-center mb-5">
                {summary?.expensesByCategory && summary.expensesByCategory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={summary.expensesByCategory} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius={55} outerRadius={75} stroke="none" paddingAngle={2}>
                        {summary.expensesByCategory.map((_, i) => <Cell key={i} fill={chartColors[i % chartColors.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E5E7EB', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-[13px] text-center text-gray-400">No expense data available</div>
                )}
              </div>
              {summary?.expensesByCategory && summary.expensesByCategory.length > 0 && (
                <div className="space-y-2.5">
                  {summary.expensesByCategory.slice(0, 4).map((c, i) => (
                    <div key={i} className="flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full block shrink-0" style={{ backgroundColor: chartColors[i % chartColors.length] }} />
                        <span className="text-[13px] text-gray-700">{c.category}</span>
                      </div>
                      <span className="text-[13px] font-semibold text-[#111]">{c.percentage}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3F4F6]">
            <h2 className="text-[13px] font-bold text-[#111]">Recent Transactions</h2>
          </div>
          {!transactions || transactions.length === 0 ? (
            <div className="p-12 text-center">
              <Receipt className="w-10 h-10 mx-auto mb-3 text-gray-300" />
              <p className="text-[13px] font-medium text-gray-400">No transactions recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] border-b border-[#F3F4F6]">
                  <tr>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Description</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Category</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Date</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Type</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id} className="hover:bg-[#FAFAFA] transition-colors border-b border-[#F3F4F6]">
                      <td className="px-5 py-3.5 text-[13px] font-medium text-gray-700">{t.description || t.category}</td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{t.category}</td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{new Date(t.date).toLocaleDateString()}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={t.type} />
                      </td>
                      <td className={`px-5 py-3.5 text-right text-[13px] font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-gray-700'}`}>
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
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
