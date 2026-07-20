import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetProject, useListTasks } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Plus } from "lucide-react";
import { Link } from "wouter";

export default function ProjectDetail() {
  const [, params] = useRoute("/dashboard/projects/:id");
  const projectId = Number(params?.id);
  
  const { data: project, isLoading: loadingProject } = useGetProject(projectId, { query: { enabled: !!projectId } });
  const { data: tasks, isLoading: loadingTasks } = useListTasks({ projectId }, { query: { enabled: !!projectId } });

  if (loadingProject || loadingTasks) return <DashboardLayout><div className="animate-pulse h-32 bg-muted rounded-xl"></div></DashboardLayout>;
  if (!project) return <DashboardLayout><div>Project not found</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-8">
        <Link href="/dashboard/projects" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to projects
        </Link>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">{project.name}</h1>
            <p className="text-muted-foreground">{project.description}</p>
          </div>
          <Button><Plus className="w-4 h-4 mr-2" /> Add Task</Button>
        </div>
      </div>

      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-8 text-sm">
            <div>
              <span className="text-muted-foreground block mb-1">Status</span>
              <span className="font-medium capitalize">{project.status}</span>
            </div>
            <div>
              <span className="text-muted-foreground block mb-1">Priority</span>
              <span className="font-medium capitalize">{project.priority}</span>
            </div>
            <div className="flex-1 min-w-[200px]">
              <div className="flex justify-between text-muted-foreground block mb-1">
                <span>Progress</span>
                <span>{project.progress}%</span>
              </div>
              <Progress value={project.progress} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      <h2 className="text-xl font-semibold mb-4">Tasks</h2>
      
      {tasks?.length === 0 ? (
        <div className="text-center py-16 bg-card border border-border rounded-xl">
          <p className="text-muted-foreground mb-4">No tasks in this project yet.</p>
          <Button variant="outline">Create Task</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {['todo', 'in_progress', 'review', 'done'].map((status) => {
            const statusTasks = tasks?.filter(t => t.status === status) || [];
            return (
              <div key={status} className="bg-secondary/30 rounded-xl p-4 min-h-[400px]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">{status.replace('_', ' ')}</h3>
                  <span className="bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded-full font-medium">
                    {statusTasks.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {statusTasks.map(task => (
                    <Card key={task.id} className="cursor-pointer hover:border-primary/30 transition-colors">
                      <CardContent className="p-3">
                        <div className="flex justify-between items-start mb-2">
                          <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${task.priority === 'urgent' ? 'bg-destructive' : task.priority === 'high' ? 'bg-warning' : 'bg-primary'}`} />
                          <h4 className="text-sm font-medium ml-2 flex-1 leading-snug">{task.title}</h4>
                        </div>
                        {task.assigneeName && (
                          <div className="mt-3 text-xs text-muted-foreground flex items-center justify-end">
                            <span className="bg-secondary px-2 py-1 rounded-md">{task.assigneeName}</span>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
