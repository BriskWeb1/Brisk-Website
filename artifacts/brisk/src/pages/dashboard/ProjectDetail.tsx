import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProject, useListTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@workspace/api-client-react";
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
  const queryClient = useQueryClient();
  
  const [open, setOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [defaultStatus, setDefaultStatus] = useState<string>("todo");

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
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ""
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

  if (loadingProject || loadingTasks) return <DashboardLayout title="Loading..."><div className="animate-pulse h-64 bg-white border border-[#EAEAEA] rounded-xl"></div></DashboardLayout>;
  if (!project) return <DashboardLayout title="Project Not Found"><div>Project not found</div></DashboardLayout>;

  const columns = [
    { id: 'todo', label: 'To Do' },
    { id: 'in_progress', label: 'In Progress' },
    { id: 'review', label: 'Review' },
    { id: 'done', label: 'Done' }
  ];

  return (
    <DashboardLayout title={project.name}>
      <div className="mb-6">
        <Link href="/dashboard/projects" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to projects
        </Link>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight mb-2 text-foreground">{project.name}</h1>
            {project.description && <p className="text-muted-foreground max-w-2xl">{project.description}</p>}
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline">Edit Project</Button>
            <Button onClick={() => openCreate('todo')}><Plus className="w-4 h-4 mr-2" /> Add Task</Button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-[#EAEAEA] rounded-xl shadow-sm p-6 mb-8">
        <div className="flex flex-wrap gap-x-12 gap-y-6">
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Status</span>
            <StatusBadge value={project.status} />
          </div>
          <div>
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Priority</span>
            <StatusBadge value={project.priority} />
          </div>
          {project.dueDate && (
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-2">Due Date</span>
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                {new Date(project.dueDate).toLocaleDateString()}
              </div>
            </div>
          )}
          <div className="flex-1 min-w-[240px] max-w-md">
            <div className="flex justify-between items-end mb-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">Progress</span>
              <span className="text-sm font-bold text-foreground">{project.progress || 0}%</span>
            </div>
            <Progress value={project.progress || 0} className="h-2" />
          </div>
        </div>
      </div>

      <Tabs defaultValue="tasks" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="tasks">Board</TabsTrigger>
          <TabsTrigger value="overview">Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-0">
          <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory">
            {columns.map(col => {
              const colTasks = tasks?.filter(t => t.status === col.id) || [];
              return (
                <div key={col.id} className="flex-shrink-0 w-[320px] snap-center bg-[#F7F7F7] rounded-xl flex flex-col h-[calc(100vh-360px)] min-h-[500px]">
                  <div className="p-4 flex items-center justify-between sticky top-0 bg-[#F7F7F7] z-10 rounded-t-xl">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">{col.label}</h3>
                      <span className="bg-white text-foreground text-xs px-2 py-0.5 rounded-full font-bold border border-[#EAEAEA] shadow-sm">
                        {colTasks.length}
                      </span>
                    </div>
                    <button onClick={() => openCreate(col.id)} className="p-1 text-muted-foreground hover:text-foreground hover:bg-white rounded-md transition-colors border border-transparent hover:border-[#EAEAEA] shadow-sm">
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div className="p-3 pt-0 flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                    {colTasks.map(task => (
                      <div 
                        key={task.id} 
                        onClick={() => openEdit(task)}
                        className="bg-white border border-[#EAEAEA] shadow-sm rounded-lg p-4 cursor-pointer hover:border-primary/30 transition-colors group relative"
                      >
                        <div className="flex justify-between items-start mb-2 gap-2">
                          <h4 className="text-sm font-semibold text-foreground leading-snug line-clamp-2">{task.title}</h4>
                          <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${task.priority === 'urgent' ? 'bg-red-500' : task.priority === 'high' ? 'bg-orange-500' : 'bg-primary'}`} />
                        </div>
                        {task.dueDate && (
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-3 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                          </div>
                        )}
                        {task.assigneeName && (
                          <div className="mt-3 flex justify-end">
                            <span className="bg-[#F7F7F7] text-xs font-medium px-2 py-1 rounded-md text-muted-foreground border border-[#EAEAEA]">{task.assigneeName}</span>
                          </div>
                        )}
                      </div>
                    ))}
                    {colTasks.length === 0 && (
                      <div 
                        className="border-2 border-dashed border-[#EAEAEA] rounded-lg p-6 text-center cursor-pointer hover:bg-white hover:border-primary/20 transition-colors"
                        onClick={() => openCreate(col.id)}
                      >
                        <span className="text-sm font-medium text-muted-foreground">Drop tasks here or click to add</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="overview">
          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-6 prose prose-sm max-w-none">
            <h3 className="text-lg font-semibold mb-4">Project Overview</h3>
            <p>{project.description || "No detailed description provided for this project."}</p>
            <div className="mt-8 grid grid-cols-2 max-w-md gap-4">
              <div>
                <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider block mb-1">Created At</span>
                <span className="text-sm font-medium">{new Date(project.createdAt).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider block mb-1">Last Updated</span>
                <span className="text-sm font-medium">{new Date(project.updatedAt).toLocaleDateString()}</span>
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
    </DashboardLayout>
  );
}
