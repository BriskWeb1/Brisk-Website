import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, Check, CheckSquare } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNotificationsQueryKey } from "@workspace/api-client-react";

export default function Notifications() {
  const { data: notifications, isLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const queryClient = useQueryClient();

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

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">Stay updated on workspace activity.</p>
        </div>
        {unreadCount > 0 && (
          <Button onClick={() => handleMarkAllRead()} variant="outline" className="rounded-full">
            <CheckSquare className="w-4 h-4 mr-2" /> Mark all as read
          </Button>
        )}
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden max-w-4xl">
        {isLoading ? (
          <div className="p-8 text-center animate-pulse">Loading notifications...</div>
        ) : notifications?.length === 0 ? (
          <div className="text-center py-16">
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No notifications</h3>
            <p className="text-muted-foreground">You're all caught up.</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {notifications?.map(n => (
              <div key={n.id} className={`flex items-start gap-4 p-5 transition-colors ${n.isRead ? 'opacity-70 bg-card' : 'bg-primary/5 hover:bg-primary/10'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${n.isRead ? 'bg-secondary' : 'bg-primary text-primary-foreground'}`}>
                  <Bell className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <h4 className={`text-sm font-medium ${n.isRead ? 'text-foreground' : 'text-foreground font-semibold'}`}>{n.title}</h4>
                    <span className="text-xs text-muted-foreground shrink-0">{new Date(n.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{n.message}</p>
                  {!n.isRead && (
                    <Button variant="ghost" size="sm" className="h-8 text-xs font-medium" onClick={() => handleMarkRead(n.id)}>
                      <Check className="w-3.5 h-3.5 mr-1.5" /> Mark read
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
