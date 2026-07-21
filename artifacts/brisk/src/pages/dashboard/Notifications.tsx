import React, { useState } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@workspace/api-client-react";
import { Bell, Check, CheckSquare } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNotificationsQueryKey } from "@workspace/api-client-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/lib/theme";

export default function Notifications() {
  const { isDark } = useTheme();
  const { data: notifications, isLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() }) });
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() }) });
  };

  const unreadCount = notifications?.filter(n => !n.isRead).length || 0;
  const filteredNotifications = notifications?.filter(n => filter === "all" || (filter === "unread" && !n.isRead)) || [];

  const cardBg = isDark ? "#161616" : "#fff";
  const cardBorder = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB";
  const dividerBorder = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6";
  const unreadRowBg = isDark ? "rgba(255,255,255,0.05)" : "#FAFAFA";
  const unreadRowHoverBg = isDark ? "rgba(255,255,255,0.07)" : "#F3F4F6";
  const readRowHoverBg = isDark ? "rgba(255,255,255,0.03)" : "#FAFAFA";

  return (
    <DashboardLayout title="Notifications">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4 max-w-4xl mx-auto">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Inbox</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>Notifications</h1>
          </div>
          <div className="flex items-center gap-3">
            <Tabs defaultValue="all" onValueChange={setFilter}>
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="unread" className="relative">
                  Unread
                  {unreadCount > 0 && <span className="ml-2 w-2 h-2 rounded-full inline-block" style={{ background: isDark ? "#fff" : "#111" }} />}
                </TabsTrigger>
              </TabsList>
            </Tabs>
            {unreadCount > 0 && (
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleMarkAllRead()}
                className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-xl px-3 py-1.5 text-[13px] font-semibold flex items-center gap-2"
              >
                <CheckSquare className="w-4 h-4" /> Mark all as read
              </motion.button>
            )}
          </div>
        </div>

        <div className="max-w-4xl mx-auto rounded-2xl overflow-hidden min-h-[400px]" style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
          {isLoading ? (
            <div className="h-full w-full animate-pulse" style={{ background: isDark ? "rgba(255,255,255,0.03)" : "#F9FAFB" }} />
          ) : filteredNotifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No notifications"
              description={filter === "unread" ? "You have no unread notifications." : "You're all caught up."}
            />
          ) : (
            <div>
              {filteredNotifications.map((n, i) => (
                <div
                  key={n.id}
                  className="flex items-start gap-4 px-5 py-4 transition-colors relative"
                  style={{
                    borderBottom: i < filteredNotifications.length - 1 ? dividerBorder : "none",
                    background: n.isRead ? "transparent" : unreadRowBg,
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = n.isRead ? readRowHoverBg : unreadRowHoverBg)}
                  onMouseLeave={e => (e.currentTarget.style.background = n.isRead ? "transparent" : unreadRowBg)}
                >
                  {!n.isRead && <div className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: isDark ? "rgba(255,255,255,0.4)" : "#111" }} />}
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                    style={n.isRead
                      ? { background: isDark ? "rgba(255,255,255,0.06)" : "#F7F7F7", color: "#9CA3AF", border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #E5E7EB" }
                      : { background: isDark ? "#E5E7EB" : "#111", color: isDark ? "#111" : "#fff", border: "none" }
                    }
                  >
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pt-0.5">
                    <div className="flex justify-between items-start gap-4 mb-1">
                      <h4 className={`text-[13px] ${n.isRead ? 'font-medium text-gray-500 dark:text-gray-400' : 'font-bold text-[#111] dark:text-white'}`}>{n.title}</h4>
                      <span className="text-[11px] font-medium shrink-0 pt-0.5 text-gray-400">
                        {new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className={`text-[13px] mb-3 leading-relaxed ${n.isRead ? 'text-gray-400' : 'text-gray-500 dark:text-gray-300'}`}>{n.message}</p>
                    {!n.isRead && (
                      <motion.button
                        whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleMarkRead(n.id)}
                        className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-xl px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1.5"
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
