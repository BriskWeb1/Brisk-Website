import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListInvoices, useCreateInvoice, useListClients } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, FileSpreadsheet, Download, MoreHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { getListInvoicesQueryKey } from "@workspace/api-client-react";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate, toDateInputValue } from "@/lib/dateUtils";
import { EmptyState } from "@/components/EmptyState";

const formSchema = z.object({
  clientId: z.string().optional(),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  status: z.enum(["draft", "sent", "paid", "overdue"]),
  issuedDate: z.string().min(1, "Issue date is required"),
  dueDate: z.string().optional(),
  description: z.string().optional(),
});

export default function Invoices() {
  const { data: invoices, isLoading } = useListInvoices();
  const { data: clients } = useListClients();
  const createInvoice = useCreateInvoice();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { clientId: "", amount: 0, status: "draft", issuedDate: new Date().toISOString().split('T')[0], dueDate: "", description: "" }
  });

  useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const payload = {
      ...data,
      clientId: (data.clientId && data.clientId !== "none") ? Number(data.clientId) : undefined,
      issuedDate: new Date(data.issuedDate).toISOString(),
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`
    };

    createInvoice.mutate({ data: payload }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
        setOpen(false);
      }
    });
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <DashboardLayout title="Invoices">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Billing</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Invoices</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
              >
                <Plus className="w-4 h-4" /> New Invoice
              </motion.button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-md overflow-y-auto">
              <SheetHeader className="mb-6">
                <SheetTitle>Create New Invoice</SheetTitle>
              </SheetHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField control={form.control} name="clientId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select a client" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="none">No Client</SelectItem>
                          {clients?.map(c => <SelectItem key={c.id} value={c.id.toString()}>{c.name} {c.company ? `(${c.company})` : ''}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="amount" render={({ field }) => (
                      <FormItem><FormLabel>Amount</FormLabel><FormControl><div className="relative"><span className="absolute left-3 top-2.5 text-gray-400">$</span><Input type="number" step="0.01" className="pl-7" {...field} /></div></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="status" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="sent">Sent</SelectItem>
                            <SelectItem value="paid">Paid</SelectItem>
                            <SelectItem value="overdue">Overdue</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="issuedDate" render={({ field }) => (
                      <FormItem><FormLabel>Issue Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="dueDate" render={({ field }) => (
                      <FormItem><FormLabel>Due Date (Optional)</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Description / Notes</FormLabel><FormControl><Textarea className="resize-none" placeholder="Invoice details..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="pt-4">
                    <Button type="submit" className="w-full" disabled={createInvoice.isPending}>Create Invoice</Button>
                  </div>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>

        <div className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] min-h-[400px]">
          {isLoading ? (
            <div className="h-full w-full animate-pulse bg-[#FAFAFA]" />
          ) : !invoices || invoices.length === 0 ? (
            <EmptyState
              icon={FileSpreadsheet}
              title="No invoices yet"
              description="Create your first invoice to bill clients and get paid faster."
              action="Create Invoice"
              onAction={() => setOpen(true)}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] border-b border-[#F3F4F6]">
                  <tr>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Invoice Number</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Client</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Amount</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Status</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Issue Date</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Due Date</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-[#FAFAFA] transition-colors group border-b border-[#F3F4F6]">
                      <td className="px-5 py-3.5 text-[13px] font-bold text-[#111]">{inv.invoiceNumber}</td>
                      <td className="px-5 py-3.5 text-[13px] font-medium text-gray-400">{inv.clientName || '—'}</td>
                      <td className="px-5 py-3.5 text-[13px] font-bold text-gray-700">{formatCurrency(inv.amount)}</td>
                      <td className="px-5 py-3.5">
                        <StatusBadge value={inv.status} />
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{fmtDate(inv.issuedDate)}</td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{fmtDate(inv.dueDate)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-[#FAFAFA] rounded-lg transition-colors border border-transparent hover:border-[#E5E7EB] cursor-pointer"
                            title="Download invoice"
                            onClick={() => {
                              const lines = [
                                `Invoice: ${inv.invoiceNumber}`,
                                `Client: ${inv.clientName || '—'}`,
                                `Amount: ${inv.amount}`,
                                `Status: ${inv.status}`,
                                `Issued: ${new Date(inv.issuedDate).toLocaleDateString()}`,
                                `Due: ${inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '—'}`,
                              ].join('\n');
                              const a = Object.assign(document.createElement('a'), {
                                href: URL.createObjectURL(new Blob([lines], { type: 'text/plain' })),
                                download: `${inv.invoiceNumber}.txt`,
                              });
                              a.click();
                            }}
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-gray-400 hover:text-gray-700 hover:bg-[#FAFAFA] rounded-lg transition-colors border border-transparent hover:border-[#E5E7EB] cursor-pointer" title="More options">
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>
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
