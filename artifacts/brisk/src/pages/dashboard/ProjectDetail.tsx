import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProject, useListTasks, useCreateTask, useUpdateTask, useDeleteTask, useUpdateProject, getGetProjectQueryKey } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Plus, Calendar as CalendarIcon, Clock } from "lucide-react";
import { Link } from "wouter";
import { StatusBadge } from "@/components/StatusBadge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { getListTasksQueryKey } from "@workspace/api-client-react";
import { fmtDate, toDateInputValue } from "@/lib/dateUtils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  description: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  status: z.enum(["todo", "in_progress", "review", "done"]),
  dueDate: z.string().optional(),
});

export default function ProjectDetail() {
  const [, params] = useRoute("/dashboard/projects/:id");
  const projectId = Number(params?.id);

  const { data: project, isLoading: loadingProject } = useGetProject(projectId, { query: { enabled: !!projectId } as any });
  const { data: tasks, isLoading: loadingTasks } = useListTasks({ projectId }, { query: { enabled: !!projectId } as any });

  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const updateProject = useUpdateProject();
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [defaultStatus, setDefaultStatus] = useState<string>("todo");

  const editProjectForm = useForm<{ name: string; description: string }>({
    defaultValues: { name: "", description: "" },
  });

  useEffect(() => {
    if (editOpen && project) {
      editProjectForm.reset({ name: project.name ?? "", description: project.description ?? "" });
    }
  }, [editOpen, project]);

  const onSaveProject = (data: { name: string; description: string }) => {
    updateProject.mutate({ id: projectId, data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetProjectQueryKey(projectId) });
        setEditOpen(false);
      }
    });
  };

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", description: "", priority: "medium", status: "todo", dueDate: "" }
  });

  useEffect(() => {
    if (!open) {
      form.reset({ title: "", description: "", priority: "medium", status: defaultStatus as any, dueDate: "" });
      setEditingTask(null);
    }
  }, [open, form, defaultStatus]);

  const openCreate = (status: string) => {
    setDefaultStatus(status);
    form.reset({ title: "", description: "", priority: "medium", status: status as any, dueDate: "" });
    setOpen(true);
  };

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
    const payload = {
      ...data,
      projectId,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined
    };

    if (editingTask) {
      updateTask.mutate({ id: editingTask.id, data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
          setOpen(false);
        }
      });
    } else {
      createTask.mutate({ data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
          setOpen(false);
        }
      });
    }
  };

  if (loadingProject || loadingTasks) return (
    <DashboardLayout title="Loading...">
      <div className="animate-pulse h-64 bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.05)]" />
    </DashboardLayout>
  );
  if (!project) return <DashboardLayout title="Project Not Found"><div>Project not found</div></DashboardLayout>;

  const columns = [
    { id: 'todo', label: 'To Do' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'review', label: 'Review' },
    { id: 'done', label: 'Done' }
  ];

  return (
    <DashboardLayout title={project.name}>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="mb-5">
          <Link href="/dashboard/projects" className="inline-flex items-center text-[13px] font-medium text-gray-400 hover:text-gray-700 mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to projects
          </Link>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Project</p>
              <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>{project.name}</h1>
              {project.description && <p className="text-[13px] text-gray-400 mt-1 max-w-2xl">{project.description}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <Sheet open={editOpen} onOpenChange={setEditOpen}>
                <SheetTrigger asChild>
                  <button className="inline-flex items-center gap-2 bg-white border border-[#E5E7EB] text-gray-700 rounded-xl px-4 py-2 font-semibold text-[13px] hover:bg-[#FAFAFA] transition-colors cursor-pointer">
                    Edit Project
                  </button>
                </SheetTrigger>
                <SheetContent className="sm:max-w-md">
                  <SheetHeader className="mb-6">
                    <SheetTitle>Edit Project</SheetTitle>
                  </SheetHeader>
                  <form onSubmit={editProjectForm.handleSubmit(onSaveProject)} className="space-y-5">
                    <div className="space-y-2">
                      <label className="text-[13px] font-semibold text-gray-700">Project Name</label>
                      <Input {...editProjectForm.register("name", { required: true })} placeholder="Project name" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[13px] font-semibold text-gray-700">Description</label>
                      <Textarea {...editProjectForm.register("description")} placeholder="What is this project about?" className="resize-none" rows={4} />
                    </div>
                    <div className="pt-2">
                      <Button type="submit" className="w-full" disabled={updateProject.isPending}>
                        {updateProject.isPending ? "Saving…" : "Save Changes"}
                      </Button>
                    </div>
                  </form>
                </SheetContent>
              </Sheet>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openCreate('todo')}
                className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
              >
                <Plus className="w-4 h-4" /> Add Task
              </motion.button>
            </div>
          </div>
        </div>

        <motion.div
          whileHover={{ y: -2 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-6 mb-6"
        >
          <div className="flex flex-wrap gap-x-12 gap-y-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-2">Status</span>
              <StatusBadge value={project.status} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-2">Priority</span>
              <StatusBadge value={project.priority} />
            </div>
            {project.dueDate && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-2">Due Date</span>
                <div className="flex items-center gap-1.5 text-[13px] font-medium text-gray-700">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  {new Date(project.dueDate).toLocaleDateString()}
                </div>
              </div>
            )}
            <div className="flex-1 min-w-[240px] max-w-md">
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Progress</span>
                <span className="text-[13px] font-bold text-[#111]">{project.progress || 0}%</span>
              </div>
              <Progress value={project.progress || 0} className="h-2" />
            </div>
          </div>
        </motion.div>

        <Tabs defaultValue="tasks" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="tasks">Board</TabsTrigger>
            <TabsTrigger value="overview">Overview</TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="mt-0">
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
              {columns.map(col => {
                const colTasks = tasks?.filter(t => t.status === col.id) || [];
                return (
                  <div key={col.id} className="flex-shrink-0 w-[300px] snap-center bg-[#FAFAFA] rounded-2xl border border-[#E5E7EB] flex flex-col h-[calc(100vh-380px)] min-h-[480px]">
                    <div className="px-4 py-3 flex items-center justify-between border-b border-[#F3F4F6]">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider text-gray-400">{col.label}</h3>
                        <span className="bg-white text-[#111] text-[11px] px-2 py-0.5 rounded-full font-bold border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
                          {colTasks.length}
                        </span>
                      </div>
                      <button
                        onClick={() => openCreate(col.id)}
                        className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-white rounded-lg transition-colors border border-transparent hover:border-[#E5E7EB]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-3 flex-1 overflow-y-auto space-y-2.5">
                      {colTasks.map(task => (
                        <motion.div
                          key={task.id}
                          whileHover={{ y: -2 }}
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          onClick={() => openEdit(task)}
                          className="bg-white border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-xl p-4 cursor-pointer hover:border-gray-300 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <h4 className="text-[13px] font-semibold text-[#111] leading-snug line-clamp-2">{task.title}</h4>
                            <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${task.priority === 'urgent' ? 'bg-gray-800' : task.priority === 'high' ? 'bg-gray-500' : 'bg-gray-300'}`} />
                          </div>
                          {task.dueDate && (
                            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-3 font-medium">
                              <Clock className="w-3 h-3" />
                              {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </div>
                          )}
                          {task.assigneeName && (
                            <div className="mt-3 flex justify-end">
                              <span className="bg-[#FAFAFA] text-[11px] font-medium px-2 py-0.5 rounded-lg text-gray-400 border border-[#E5E7EB]">{task.assigneeName}</span>
                            </div>
                          )}
                        </motion.div>
                      ))}
                      {colTasks.length === 0 && (
                        <div
                          className="border-2 border-dashed border-[#E5E7EB] rounded-xl p-6 text-center cursor-pointer hover:bg-white transition-colors"
                          onClick={() => openCreate(col.id)}
                        >
                          <span className="text-[12px] font-medium text-gray-400">Drop tasks here or click to add</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="overview">
            <div className="bg-white border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-2xl p-6 prose prose-sm max-w-none">
              <h3 className="text-[13px] font-bold text-[#111] mb-4">Project Overview</h3>
              <p className="text-[13px] text-gray-700">{project.description || "No detailed description provided for this project."}</p>
              <div className="mt-8 grid grid-cols-2 max-w-md gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Created At</span>
                  <span className="text-[13px] font-medium text-gray-700">{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">Last Updated</span>
                  <span className="text-[13px] font-medium text-gray-700">{new Date(project.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetContent className="sm:max-w-md overflow-y-auto">
            <SheetHeader className="mb-6">
              <SheetTitle>{editingTask ? "Edit Task" : "Create Task"}</SheetTitle>
            </SheetHeader>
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
      </motion.div>
    </DashboardLayout>
  );
}
