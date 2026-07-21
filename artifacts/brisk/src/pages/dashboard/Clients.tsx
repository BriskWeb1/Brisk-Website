import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListClients, useCreateClient, useUpdateClient, useDeleteClient } from "@workspace/api-client-react";
import { Plus, Mail, Phone, Globe, MoreHorizontal, Briefcase } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQueryClient } from "@tanstack/react-query";
import { getListClientsQueryKey } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

const formSchema = z.object({
  name: z.string().min(1, "Name required"),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
  phone: z.string().optional(),
  company: z.string().optional(),
  website: z.string().optional(),
  status: z.enum(["active", "inactive"]),
});

export default function Clients() {
  const { data: clients, isLoading } = useListClients();
  const createClient = useCreateClient();
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<any>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", phone: "", company: "", website: "", status: "active" }
  });

  useEffect(() => {
    if (!open) {
      form.reset({ name: "", email: "", phone: "", company: "", website: "", status: "active" });
      setEditingClient(null);
    }
  }, [open, form]);

  const openEdit = (client: any) => {
    setEditingClient(client);
    form.reset({ name: client.name, email: client.email || "", phone: client.phone || "", company: client.company || "", website: client.website || "", status: client.status as any });
    setOpen(true);
  };

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    if (editingClient) {
      updateClient.mutate({ id: editingClient.id, data }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListClientsQueryKey() }); setOpen(false); }
      });
    } else {
      createClient.mutate({ data }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListClientsQueryKey() }); setOpen(false); }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this client? This cannot be undone.")) {
      deleteClient.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListClientsQueryKey() }) });
    }
  };

  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(val);

  return (
    <DashboardLayout title="Clients">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">CRM</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>Clients</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="bg-[#111111] text-white rounded-xl px-4 py-2 text-[13px] font-semibold flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Add Client
              </motion.button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-md overflow-y-auto">
              <SheetHeader className="mb-6"><SheetTitle>{editingClient ? "Edit Client" : "Add Client"}</SheetTitle></SheetHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Primary Contact Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="company" render={({ field }) => (
                    <FormItem><FormLabel>Company Name (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="website" render={({ field }) => (
                    <FormItem><FormLabel>Website (Optional)</FormLabel><FormControl><Input placeholder="https://..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="status" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="pt-4">
                    <motion.button
                      whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="w-full bg-[#111111] text-white rounded-xl py-2.5 text-[13px] font-semibold disabled:opacity-50"
                      disabled={createClient.isPending || updateClient.isPending}
                    >
                      {editingClient ? "Save Changes" : "Add Client"}
                    </motion.button>
                  </div>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>

        <div className="bg-white dark:bg-[#161616] rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/[0.07] shadow-[0_1px_3px_rgba(0,0,0,0.05)] min-h-[400px]">
          {isLoading ? (
            <div className="h-full w-full animate-pulse bg-gray-50 dark:bg-white/[0.03]" />
          ) : !clients || clients.length === 0 ? (
            <EmptyState icon={Briefcase} title="No clients yet" description="Add your first client to start managing relationships and revenue." action="Add Client" onAction={() => setOpen(true)} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] dark:bg-white/[0.03] border-b border-[#F3F4F6] dark:border-white/[0.06]">
                  <tr>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3 w-[300px]">Client</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3">Contact Details</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3">Status</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3">Total Revenue</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client) => (
                    <tr key={client.id} className="hover:bg-[#FAFAFA] dark:hover:bg-white/[0.04] transition-colors group border-b border-[#F3F4F6] dark:border-white/[0.06]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-10 h-10 border border-[#E5E7EB] dark:border-white/10">
                            <AvatarImage src={client.avatarUrl || ''} />
                            <AvatarFallback className="bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 font-semibold text-sm">{client.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="text-[13px] font-bold text-gray-700 dark:text-gray-200">{client.name}</div>
                            <div className="text-[11px] mt-0.5 text-gray-400">{client.company || 'Independent'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="space-y-1">
                          {client.email && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <Mail className="w-3.5 h-3.5 shrink-0" />
                              <a href={`mailto:${client.email}`} className="text-[13px] truncate max-w-[200px] hover:text-gray-700 dark:hover:text-gray-200 hover:underline">{client.email}</a>
                            </div>
                          )}
                          {client.phone && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <Phone className="w-3.5 h-3.5 shrink-0" />
                              <span className="text-[13px]">{client.phone}</span>
                            </div>
                          )}
                          {client.website && (
                            <div className="flex items-center gap-2 text-gray-400">
                              <Globe className="w-3.5 h-3.5 shrink-0" />
                              <a href={client.website.startsWith('http') ? client.website : `https://${client.website}`} target="_blank" rel="noreferrer" className="text-[13px] truncate max-w-[200px] hover:text-gray-700 dark:hover:text-gray-200 hover:underline">
                                {client.website.replace(/^https?:\/\//, '')}
                              </a>
                            </div>
                          )}
                          {!client.email && !client.phone && !client.website && <span className="text-[13px] italic text-gray-400">No contact details</span>}
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge value={client.status} /></td>
                      <td className="px-5 py-3.5 text-[13px] font-bold text-gray-700 dark:text-gray-200">{formatCurrency(client.totalRevenue || 0)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-2 rounded-md opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none text-gray-400">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEdit(client)}>Edit Client</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(client.id)} className="text-red-600 focus:text-red-600">Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
