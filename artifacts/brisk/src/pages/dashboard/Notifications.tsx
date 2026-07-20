import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Bell, Check, CheckSquare } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNotificationsQueryKey } from "@workspace/api-client-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/EmptyState";

export default function Notifications() {
  const { data: notifications, isLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() })
    });
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() })
    });
  };

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;
  const filteredNotifications = notifications?.filter(n => filter === "all" || (filter === "unread" && !n.isRead)) || [];

  return (
    <DashboardLayout title="Notifications">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4 max-w-4xl mx-auto">
        <Tabs defaultValue="all" onValueChange={setFilter}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread" className="relative">
              Unread
              {unreadCount > 0 && <span className="ml-2 w-2 h-2 rounded-full bg-primary inline-block" />}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        {unreadCount > 0 && (
          <Button onClick={() => handleMarkAllRead()} variant="outline" size="sm" className="bg-white">
            <CheckSquare className="w-4 h-4 mr-2" /> Mark all as read
          </Button>
        )}
      </div>

      <div className="max-w-4xl mx-auto bg-white rounded-xl border border-[#EAEAEA] shadow-sm overflow-hidden min-h-[400px]">
        {isLoading ? (
          <div className="h-full w-full animate-pulse bg-secondary/20" />
        ) : filteredNotifications.length === 0 ? (
          <EmptyState 
            icon={Bell} 
            title="No notifications" 
            description={filter === "unread" ? "You have no unread notifications." : "You're all caught up."} 
          />
        ) : (
          <div className="divide-y divide-[#EAEAEA]">
            {filteredNotifications.map(n => (
              <div key={n.id} className={`flex items-start gap-4 p-5 transition-colors relative ${n.isRead ? 'bg-white hover:bg-secondary/20' : 'bg-primary/[0.02] hover:bg-primary/[0.04]'}`}>
                {!n.isRead && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary" />}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${n.isRead ? 'bg-[#F7F7F7] border-[#EAEAEA] text-muted-foreground' : 'bg-primary text-white border-primary'}`}>
                  <Bell className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="flex justify-between items-start gap-4 mb-1.5">
                    <h4 className={`text-sm ${n.isRead ? 'font-medium text-foreground' : 'font-bold text-foreground'}`}>{n.title}</h4>
                    <span className="text-xs text-muted-foreground font-medium shrink-0 pt-0.5">
                      {new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className={`text-sm ${n.isRead ? 'text-muted-foreground' : 'text-foreground/80'} mb-3 leading-relaxed`}>{n.message}</p>
                  {!n.isRead && (
                    <Button variant="outline" size="sm" className="h-8 text-xs font-semibold bg-white" onClick={() => handleMarkRead(n.id)}>
                      <Check className="w-3.5 h-3.5 mr-1.5" /> Mark as read
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
