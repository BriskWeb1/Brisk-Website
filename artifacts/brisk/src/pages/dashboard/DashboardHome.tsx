import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useGetDashboardSummary, useGetDashboardActivity } from "@workspace/api-client-react";
import { Briefcase, CheckSquare, DollarSign, Calendar, Activity, AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/EmptyState";

export default function DashboardHome() {
  const { data: summary, isLoading: isLoadingSummary } = useGetDashboardSummary();
  const { data: activities, isLoading: isLoadingActivity } = useGetDashboardActivity({ limit: 5 });

  if (isLoadingSummary || isLoadingActivity) {
    return (
      <DashboardLayout>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[1,2,3,4].map(i => <StatCard key={i} loading label="" value="" icon={Briefcase} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="col-span-2 h-64 bg-white rounded-xl border border-[#EAEAEA] animate-pulse" />
          <div className="h-64 bg-white rounded-xl border border-[#EAEAEA] animate-pulse" />
        </div>
      </DashboardLayout>
    );
  }

  const netIncome = (summary?.totalIncome || 0) - (summary?.totalExpenses || 0);

  return (
    <DashboardLayout>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard 
          label="Active Projects" 
          value={summary?.activeProjects || 0} 
          icon={Briefcase} 
        />
        <StatCard 
          label="Tasks Pending" 
          value={(summary?.totalTasks || 0) - (summary?.completedTasks || 0)} 
          icon={CheckSquare} 
        />
        <StatCard 
          label="Upcoming Meetings" 
          value={summary?.upcomingMeetingsCount || 0} 
          icon={Calendar} 
        />
        <StatCard 
          label="Net Income" 
          value={new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(netIncome)} 
          icon={DollarSign} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="col-span-2 space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Recent Projects</h2>
          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden">
            {(!summary?.recentProjects || summary.recentProjects.length === 0) ? (
              <div className="p-8 text-center text-sm text-muted-foreground">No recent projects.</div>
            ) : (
              <div className="divide-y divide-[#EAEAEA]">
                {summary.recentProjects.slice(0, 3).map((project: any) => (
                  <div key={project.id} className="p-5 flex items-center justify-between hover:bg-secondary/20 transition-colors">
                    <div className="flex-1 min-w-0 pr-4">
                      <Link href={`/dashboard/projects/${project.id}`} className="font-semibold text-base hover:underline truncate block">
                        {project.name}
                      </Link>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <StatusBadge value={project.status} />
                        <span>{project.taskCount || 0} tasks</span>
                      </div>
                    </div>
                    <div className="w-32 hidden sm:block">
                      <div className="flex justify-between text-xs mb-1 font-medium">
                        <span>Progress</span>
                        <span>{project.progress || 0}%</span>
                      </div>
                      <Progress value={project.progress || 0} className="h-1.5" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Today's Tasks</h2>
          <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden p-2">
            {(!summary?.todayTasks || summary.todayTasks.length === 0) ? (
              <div className="p-8 text-center">
                <CheckSquare className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No tasks due today!</p>
              </div>
            ) : (
              <div className="space-y-1">
                {summary.todayTasks.slice(0, 5).map((task: any) => (
                  <Link key={task.id} href="/dashboard/tasks" className="flex items-start gap-3 p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${task.priority === 'urgent' ? 'bg-red-500' : task.priority === 'high' ? 'bg-orange-500' : 'bg-primary'}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{task.projectName || 'General'}</p>
                    </div>
                    <StatusBadge value={task.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Recent Activity</h2>
        <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden">
          {(!activities || activities.length === 0) ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No activity yet.</div>
          ) : (
            <div className="divide-y divide-[#EAEAEA]">
              {activities.map((activity) => (
                <div key={activity.id} className="p-4 flex items-start gap-4 hover:bg-secondary/20 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-secondary/50 flex items-center justify-center shrink-0 mt-0.5">
                    <Activity className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{new Date(activity.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
