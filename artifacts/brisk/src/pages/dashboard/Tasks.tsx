import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, CheckSquare, MoreHorizontal } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListTasksQueryKey } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate, toDateInputValue } from "@/lib/dateUtils";
import { EmptyState } from "@/components/EmptyState";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  status: z.enum(["todo", "in_progress", "review", "done"]),
  dueDate: z.string().optional(),
});

export default function Tasks() {
  const { data: tasks, isLoading } = useListTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", description: "", priority: "medium", status: "todo", dueDate: "" }
  });

  useEffect(() => {
    if (!open) {
      form.reset({ title: "", description: "", priority: "medium", status: "todo", dueDate: "" });
      setEditingTask(null);
    }
  }, [open, form]);

  const openEdit = (task: any) => {
    setEditingTask(task);
    form.reset({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: toDateInputValue(task.dueDate)
    });
    setOpen(true);
  };

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const payload = { ...data, dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined };
    if (editingTask) {
      updateTask.mutate({ id: editingTask.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() }); setOpen(false); }
      });
    } else {
      createTask.mutate({ data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() }); setOpen(false); }
      });
    }
  };

  const handleStatusChange = (id: number, newStatus: string) => {
    updateTask.mutate({ id, data: { status: newStatus as any } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() })
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this task?")) {
      deleteTask.mutate({ id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() })
      });
    }
  };

  const filteredTasks = tasks?.filter(t => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    return true;
  }) || [];

  return (
    <DashboardLayout title="Tasks">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Workspace</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>Tasks</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] bg-white dark:bg-white/5 border-[#E5E7EB] dark:border-white/10 rounded-xl text-[13px]"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="todo">To Do</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="review">Review</SelectItem>
                <SelectItem value="done">Done</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-[140px] bg-white dark:bg-white/5 border-[#E5E7EB] dark:border-white/10 rounded-xl text-[13px]"><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <motion.button
                  whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
                >
                  <Plus className="w-4 h-4" /> New Task
                </motion.button>
              </SheetTrigger>
              <SheetContent className="sm:max-w-md overflow-y-auto">
                <SheetHeader className="mb-6"><SheetTitle>{editingTask ? "Edit Task" : "Create Task"}</SheetTitle></SheetHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem><FormLabel>Task Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="description" render={({ field }) => (
                      <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea className="resize-none min-h-[100px]" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="grid grid-cols-2 gap-4">
                      <FormField control={form.control} name="status" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                              <SelectItem value="todo">To Do</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="review">Review</SelectItem>
                              <SelectItem value="done">Done</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="priority" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Priority</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                              <SelectItem value="urgent">Urgent</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <FormField control={form.control} name="dueDate" render={({ field }) => (
                      <FormItem><FormLabel>Due Date (Optional)</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <div className="pt-4">
                      <Button type="submit" className="w-full" disabled={createTask.isPending || updateTask.isPending}>
                        {editingTask ? "Save Changes" : "Create Task"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="bg-white dark:bg-[#161616] rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/[0.07] shadow-[0_1px_3px_rgba(0,0,0,0.05)] min-h-[400px]">
          {isLoading ? (
            <div className="h-full w-full animate-pulse bg-[#FAFAFA] dark:bg-white/[0.03]" />
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon={CheckSquare}
              title="No tasks found"
              description={tasks?.length === 0 ? "You have no tasks assigned." : "No tasks match your current filters."}
              action={tasks?.length === 0 ? "Create Task" : "Clear Filters"}
              onAction={() => tasks?.length === 0 ? setOpen(true) : (setStatusFilter("all"), setPriorityFilter("all"))}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] dark:bg-white/[0.03] border-b border-[#F3F4F6] dark:border-white/[0.06]">
                  <tr>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 w-8"></th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Title</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Project</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Priority</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Status</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Due Date</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map(task => (
                    <tr
                      key={task.id}
                      className="hover:bg-[#FAFAFA] dark:hover:bg-white/[0.04] transition-colors group cursor-pointer border-b border-[#F3F4F6] dark:border-white/[0.06]"
                      onClick={(e) => {
                        if (!(e.target as HTMLElement).closest('button') && !(e.target as HTMLElement).closest('.dropdown-trigger')) {
                          openEdit(task);
                        }
                      }}
                    >
                      <td className="px-5 py-3.5">
                        <input
                          type="checkbox"
                          checked={task.status === 'done'}
                          onChange={() => handleStatusChange(task.id, task.status === 'done' ? 'todo' : 'done')}
                          className="w-4 h-4 rounded border-gray-300 accent-[#111111]"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-700 dark:text-gray-300 font-medium">
                        <span className={task.status === 'done' ? 'line-through text-gray-400' : ''}>{task.title}</span>
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{task.projectName || '—'}</td>
                      <td className="px-5 py-3.5"><StatusBadge value={task.priority} /></td>
                      <td className="px-5 py-3.5">
                        <DropdownMenu>
                          <DropdownMenuTrigger className="dropdown-trigger focus:outline-none" asChild>
                            <button className="flex items-center" onClick={(e) => e.stopPropagation()}>
                              <StatusBadge value={task.status} />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start">
                            <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'todo')}>To Do</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'in_progress')}>In Progress</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'review')}>Review</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusChange(task.id, 'done')}>Done</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{fmtDate(task.dueDate)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-md opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 focus:outline-none"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEdit(task)}>Edit Task</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDelete(task.id)} className="text-red-600 focus:text-red-600">Delete</DropdownMenuItem>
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
