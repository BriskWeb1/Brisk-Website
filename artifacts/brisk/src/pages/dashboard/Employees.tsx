import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from "@workspace/api-client-react";
import { Plus, Mail, Phone, MoreHorizontal, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQueryClient } from "@tanstack/react-query";
import { getListEmployeesQueryKey } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate, toDateInputValue } from "@/lib/dateUtils";
import { EmptyState } from "@/components/EmptyState";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const formSchema = z.object({
  name: z.string().min(1, "Name required"),
  email: z.string().email("Valid email required"),
  role: z.string().min(1, "Role required"),
  department: z.string().optional(),
  phone: z.string().optional(),
  status: z.enum(["active", "inactive", "on_leave"]),
  startDate: z.string().optional(),
});

export default function Employees() {
  const { data: employees, isLoading } = useListEmployees();
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const deleteEmployee = useDeleteEmployee();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  const [filter, setFilter] = useState("all");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", role: "", department: "", phone: "", status: "active", startDate: "" }
  });

  useEffect(() => {
    if (!open) {
      form.reset({ name: "", email: "", role: "", department: "", phone: "", status: "active", startDate: "" });
      setEditingEmployee(null);
    }
  }, [open, form]);

  const openEdit = (emp: any) => {
    setEditingEmployee(emp);
    form.reset({ name: emp.name, email: emp.email, role: emp.role, department: emp.department || "", phone: emp.phone || "", status: emp.status as any, startDate: toDateInputValue(emp.startDate) });
    setOpen(true);
  };

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const payload = { ...data, startDate: data.startDate ? new Date(data.startDate).toISOString() : undefined };
    if (editingEmployee) {
      updateEmployee.mutate({ id: editingEmployee.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListEmployeesQueryKey() }); setOpen(false); }
      });
    } else {
      createEmployee.mutate({ data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListEmployeesQueryKey() }); setOpen(false); }
      });
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Remove this team member?")) {
      deleteEmployee.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListEmployeesQueryKey() }) });
    }
  };

  const filteredEmployees = employees?.filter(emp => filter === "all" || emp.status === filter) || [];

  return (
    <DashboardLayout title="Team">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Directory</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>Team</h1>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
            <Tabs defaultValue="all" onValueChange={setFilter} className="w-full sm:w-auto">
              <TabsList>
                <TabsTrigger value="all">All Members</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="on_leave">On Leave</TabsTrigger>
                <TabsTrigger value="inactive">Inactive</TabsTrigger>
              </TabsList>
            </Tabs>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <motion.button
                  whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-[#111111] text-white rounded-xl px-4 py-2 text-[13px] font-semibold flex items-center gap-2 whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" /> Add Team Member
                </motion.button>
              </SheetTrigger>
              <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader className="mb-6"><SheetTitle>{editingEmployee ? "Edit Team Member" : "Add Team Member"}</SheetTitle></SheetHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <FormField control={form.control} name="name" render={({ field }) => (
                      <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="role" render={({ field }) => (
                        <FormItem><FormLabel>Job Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="department" render={({ field }) => (
                        <FormItem><FormLabel>Department</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="phone" render={({ field }) => (
                        <FormItem><FormLabel>Phone (Optional)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={form.control} name="status" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="on_leave">On Leave</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="startDate" render={({ field }) => (
                      <FormItem><FormLabel>Start Date (Optional)</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="pt-4">
                      <motion.button
                        whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        className="w-full bg-[#111111] text-white rounded-xl py-2.5 text-[13px] font-semibold disabled:opacity-50"
                        disabled={createEmployee.isPending || updateEmployee.isPending}
                      >
                        {editingEmployee ? "Save Changes" : "Add Member"}
                      </motion.button>
                    </div>
                  </form>
                </Form>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161616] rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/[0.07] shadow-[0_1px_3px_rgba(0,0,0,0.05)] min-h-[400px]">
          {isLoading ? (
            <div className="h-full w-full animate-pulse bg-gray-50 dark:bg-white/[0.03]" />
          ) : filteredEmployees.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No team members found"
              description={employees?.length === 0 ? "Add your first team member to build your directory." : "No team members match this filter."}
              action={employees?.length === 0 ? "Add Member" : undefined}
              onAction={() => setOpen(true)}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] dark:bg-white/[0.03] border-b border-[#F3F4F6] dark:border-white/[0.06]">
                  <tr>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3 w-[300px]">Team Member</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3">Role</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3">Contact</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3">Status</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3">Start Date</th>
                    <th className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-[#FAFAFA] dark:hover:bg-white/[0.04] transition-colors group border-b border-[#F3F4F6] dark:border-white/[0.06]">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-9 h-9 border border-[#E5E7EB] dark:border-white/10">
                            <AvatarImage src={emp.avatarUrl || ''} />
                            <AvatarFallback className="bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-400 font-semibold text-xs">{emp.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="text-[13px] font-semibold text-gray-700 dark:text-gray-200">{emp.name}</div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="text-[13px] font-medium text-gray-700 dark:text-gray-300">{emp.role}</div>
                        <div className="text-[11px] text-gray-400">{emp.department || '—'}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2 text-gray-400">
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span className="text-[13px] truncate max-w-[150px]">{emp.email}</span>
                        </div>
                        {emp.phone && (
                          <div className="flex items-center gap-2 mt-1 text-gray-400">
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            <span className="text-[13px]">{emp.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge value={emp.status} /></td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{fmtDate(emp.startDate)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="p-2 rounded-md opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none text-gray-400">
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEdit(emp)}>Edit Member</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(emp.id)} className="text-red-600 focus:text-red-600">Remove</DropdownMenuItem>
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
