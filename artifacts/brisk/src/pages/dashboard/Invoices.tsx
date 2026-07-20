import React, { useState, useEffect } from "react";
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
      clientId: data.clientId ? Number(data.clientId) : undefined,
      issuedDate: new Date(data.issuedDate).toISOString(),
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}` // Generates a fake invoice number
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex-1" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> New Invoice</Button>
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
                    <FormItem><FormLabel>Amount</FormLabel><FormControl><div className="relative"><span className="absolute left-3 top-2.5 text-muted-foreground">$</span><Input type="number" step="0.01" className="pl-7" {...field} /></div></FormControl><FormMessage /></FormItem>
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

      <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="h-full w-full animate-pulse bg-secondary/20" />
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
              <thead className="bg-[#F7F7F7] text-muted-foreground text-xs uppercase font-semibold tracking-wider border-b border-[#EAEAEA]">
                <tr>
                  <th className="px-6 py-4 font-semibold">Invoice Number</th>
                  <th className="px-6 py-4 font-semibold">Client</th>
                  <th className="px-6 py-4 font-semibold">Amount</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Issue Date</th>
                  <th className="px-6 py-4 font-semibold">Due Date</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {invoices.map(inv => (
                  <tr key={inv.id} className="hover:bg-secondary/20 transition-colors group">
                    <td className="px-6 py-4 font-bold text-foreground">{inv.invoiceNumber}</td>
                    <td className="px-6 py-4 text-muted-foreground font-medium">{inv.clientName || '—'}</td>
                    <td className="px-6 py-4 font-bold text-foreground">{formatCurrency(inv.amount)}</td>
                    <td className="px-6 py-4">
                      <StatusBadge value={inv.status} />
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{new Date(inv.issuedDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-muted-foreground">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '—'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-white border border-transparent hover:border-[#EAEAEA] rounded-md transition-colors shadow-sm">
                          <Download className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-white border border-transparent hover:border-[#EAEAEA] rounded-md transition-colors shadow-sm">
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
    </DashboardLayout>
  );
}
