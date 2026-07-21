import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListProjects, useCreateProject } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, FolderKanban, MoreHorizontal } from "lucide-react";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { getListProjectsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { StatusBadge } from "@/components/StatusBadge";
import { fmtDate } from "@/lib/dateUtils";
import { EmptyState } from "@/components/EmptyState";

const formSchema = z.object({
  name: z.string().min(2, "Name required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]),
  status: z.enum(["active", "completed", "archived"]),
  dueDate: z.string().optional(),
});

export default function Projects() {
  const { data: projects, isLoading } = useListProjects();
  const createProject = useCreateProject();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", description: "", priority: "medium", status: "active", dueDate: "" }
  });

  useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const submitData = {
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined
    };
    createProject.mutate({ data: submitData }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListProjectsQueryKey() });
        setOpen(false);
        toast({ title: "Project created successfully" });
      }
    });
  };

  return (
    <DashboardLayout title="Projects">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Workspace</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>Projects</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
              >
                <Plus className="w-4 h-4" /> New Project
              </motion.button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-md overflow-y-auto">
              <SheetHeader className="mb-6"><SheetTitle>Create New Project</SheetTitle></SheetHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem><FormLabel>Project Name</FormLabel><FormControl><Input placeholder="E.g. Q3 Marketing Site" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Brief project description..." className="resize-none" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="status" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="priority" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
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
                    <Button type="submit" className="w-full" disabled={createProject.isPending}>
                      {createProject.isPending ? "Creating..." : "Create Project"}
                    </Button>
                  </div>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>

        {isLoading ? (
          <div className="rounded-2xl h-64 animate-pulse dark:bg-white/5 bg-gray-100 border border-[#E5E7EB] dark:border-white/[0.07]" />
        ) : projects?.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create your first project to start organizing tasks and tracking progress."
            action="Create Project"
            onAction={() => setOpen(true)}
          />
        ) : (
          <div className="bg-white dark:bg-[#161616] rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-white/[0.07] shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FAFAFA] dark:bg-white/[0.03] border-b border-[#F3F4F6] dark:border-white/[0.06]">
                  <tr>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Project Name</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Status</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Priority</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 w-48">Progress</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400">Due Date</th>
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {projects?.map(project => (
                    <tr key={project.id} className="hover:bg-[#FAFAFA] dark:hover:bg-white/[0.04] transition-colors group border-b border-[#F3F4F6] dark:border-white/[0.06]">
                      <td className="px-5 py-3.5">
                        <Link href={`/dashboard/projects/${project.id}`} className="text-[13px] font-semibold text-[#111] dark:text-white hover:underline block">
                          {project.name}
                        </Link>
                        <span className="text-[11px] block mt-0.5 truncate max-w-[200px] text-gray-400">{project.description || "No description"}</span>
                      </td>
                      <td className="px-5 py-3.5"><StatusBadge value={project.status} /></td>
                      <td className="px-5 py-3.5"><StatusBadge value={project.priority} /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Progress value={project.progress || 0} className="h-1.5 flex-1" />
                          <span className="text-[13px] text-gray-400 dark:text-gray-500 font-medium w-8 text-right">{project.progress || 0}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-[13px] text-gray-400">{fmtDate(project.dueDate)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                          title="Open project"
                          onClick={() => window.location.href = `/dashboard/projects/${project.id}`}
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
