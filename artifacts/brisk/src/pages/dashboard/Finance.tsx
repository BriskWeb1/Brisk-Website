import React, { useState, useEffect } from "react";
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

  const chartColors = ["#111111", "#444444", "#777777", "#AAAAAA", "#DDDDDD", "#EEEEEE"];

  if (isLoadingSummary || isLoadingTransactions) {
    return (
      <DashboardLayout title="Finance">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <StatCard key={i} loading label="" value="" icon={Wallet} />)}
        </div>
        <div className="h-[400px] bg-white border border-[#EAEAEA] rounded-xl animate-pulse" />
      </DashboardLayout>
    );
  }

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);

  return (
    <DashboardLayout title="Finance">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex-1" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Add Transaction</Button>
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
                    <FormItem><FormLabel>Amount</FormLabel><FormControl><div className="relative"><span className="absolute left-3 top-2.5 text-muted-foreground">$</span><Input type="number" step="0.01" className="pl-7" {...field} /></div></FormControl><FormMessage /></FormItem>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Revenue" value={formatCurrency(summary?.totalIncome || 0)} icon={ArrowUpRight} />
        <StatCard label="Total Expenses" value={formatCurrency(summary?.totalExpenses || 0)} icon={ArrowDownRight} />
        <StatCard label="Net Profit" value={formatCurrency(summary?.netProfit || 0)} icon={Wallet} />
        <StatCard label="Pending Invoices" value={formatCurrency(summary?.pendingInvoicesAmount || 0)} sub={`${summary?.pendingInvoicesCount || 0} invoices pending`} icon={DollarSign} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2 bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-6">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6">Income vs Expenses</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary?.monthlyIncome.map((inc, i) => ({
                month: inc.month,
                income: inc.amount,
                expense: summary.monthlyExpenses[i]?.amount || 0
              }))}>
                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} tickMargin={10} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} width={60} />
                <Tooltip cursor={{fill: '#F7F7F7'}} contentStyle={{ borderRadius: '8px', border: '1px solid #EAEAEA', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} />
                <Bar dataKey="income" fill="#111111" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="expense" fill="#CCCCCC" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-6">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-6">Expense Breakdown</h2>
          <div className="h-[200px] flex items-center justify-center mb-6">
            {summary?.expensesByCategory && summary.expensesByCategory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={summary.expensesByCategory} dataKey="amount" nameKey="category" cx="50%" cy="50%" innerRadius={60} outerRadius={80} stroke="none" paddingAngle={2}>
                    {summary.expensesByCategory.map((_, i) => <Cell key={i} fill={chartColors[i % chartColors.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #EAEAEA', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-sm text-muted-foreground text-center">No expense data available</div>
            )}
          </div>
          {summary?.expensesByCategory && summary.expensesByCategory.length > 0 && (
            <div className="space-y-3">
              {summary.expensesByCategory.slice(0, 4).map((c, i) => (
                <div key={i} className="flex justify-between items-center text-sm font-medium">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full block" style={{ backgroundColor: chartColors[i % chartColors.length] }} />
                    <span className="text-foreground">{c.category}</span>
                  </div>
                  <span>{c.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden">
        <div className="p-6 border-b border-[#EAEAEA]">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recent Transactions</h2>
        </div>
        {!transactions || transactions.length === 0 ? (
          <div className="p-12 text-center">
            <Receipt className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm font-medium">No transactions recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F7F7F7] text-muted-foreground text-xs uppercase font-semibold tracking-wider border-b border-[#EAEAEA]">
                <tr>
                  <th className="px-6 py-4 font-semibold">Description</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Type</th>
                  <th className="px-6 py-4 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {transactions.map(t => (
                  <tr key={t.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-6 py-4 font-medium text-foreground">{t.description || t.category}</td>
                    <td className="px-6 py-4 text-muted-foreground">{t.category}</td>
                    <td className="px-6 py-4 text-muted-foreground">{new Date(t.date).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <StatusBadge value={t.type} />
                    </td>
                    <td className={`px-6 py-4 text-right font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-foreground'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
