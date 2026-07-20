import React, { useState } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@workspace/api-client-react";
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
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4 max-w-4xl mx-auto">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Inbox</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Notifications</h1>
          </div>
          <div className="flex items-center gap-3">
            <Tabs defaultValue="all" onValueChange={setFilter}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unread" className="relative">
                  Unread
                  {unreadCount > 0 && <span className="ml-2 w-2 h-2 rounded-full bg-[#111] inline-block" />}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            {unreadCount > 0 && (
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleMarkAllRead()}
                className="bg-white border border-[#E5E7EB] text-gray-700 rounded-xl px-3 py-1.5 text-[13px] font-semibold flex items-center gap-2"
              >
                <CheckSquare className="w-4 h-4" /> Mark all as read
              </motion.button>
            )}
          </div>
        </div>

        <div className="max-w-4xl mx-auto bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] min-h-[400px]">
          {isLoading ? (
            <div className="h-full w-full animate-pulse bg-gray-50" />
          ) : filteredNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications"
              description={filter === "unread" ? "You have no unread notifications." : "You're all caught up."}
            />
          ) : (
            <div>
              {filteredNotifications.map(n => (
                <div
                  key={n.id}
                  className={`flex items-start gap-4 px-5 py-4 transition-colors relative border-b border-[#F3F4F6] ${n.isRead ? 'bg-white hover:bg-[#FAFAFA]' : 'bg-[#FAFAFA] hover:bg-gray-100'}`}
                >
                  {!n.isRead && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-[#111]" />}
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 border ${n.isRead ? 'bg-[#F7F7F7] text-gray-400 border-[#E5E7EB]' : 'bg-[#111] text-white border-[#111]'}`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex justify-between items-start gap-4 mb-1">
                      <h4 className={`text-[13px] ${n.isRead ? 'font-medium text-gray-700' : 'font-bold text-[#111]'}`}>{n.title}</h4>
                      <span className="text-[11px] font-medium shrink-0 pt-0.5 text-gray-400">
                        {new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className={`text-[13px] mb-3 leading-relaxed ${n.isRead ? 'text-gray-400' : 'text-gray-600'}`}>{n.message}</p>
                    {!n.isRead && (
                      <motion.button
                        whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleMarkRead(n.id)}
                        className="bg-white border border-[#E5E7EB] text-gray-700 rounded-xl px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" /> Mark as read
                      </motion.button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
