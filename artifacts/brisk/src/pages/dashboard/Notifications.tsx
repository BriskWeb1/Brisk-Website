import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead } from "@workspace/api-client-react";
import { Bell, Check, CheckSquare, Mail, RefreshCw, AlertCircle, MessageSquare } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNotificationsQueryKey } from "@workspace/api-client-react";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@clerk/react";

// ── Types ────────────────────────────────────────────────────────────────────

interface GmailMessage {
  id: string;
  threadId: string;
  from: { name: string; email: string };
  subject: string;
  date: string;
  internalDate: string;
  snippet: string;
  isUnread: boolean;
}

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function fmtDate(internalDate: string): string {
  const d = new Date(Number(internalDate));
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / 86_400_000);
  if (diffDays === 0) return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return d.toLocaleDateString(undefined, { weekday: "short" });
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// Deterministic avatar colour from a string
const AVATAR_COLORS = [
  "#4F46E5", "#0EA5E9", "#10B981", "#F59E0B",
  "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4",
];
function avatarColor(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

// ── Main component ────────────────────────────────────────────────────────────

type Source = "notifications" | "gmail" | "contact";
type Filter = "all" | "unread";

export default function Notifications() {
  const { isDark } = useTheme();
  const { getToken } = useAuth();

  // — App notifications —
  const { data: notifications, isLoading: notifLoading } = useListNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const queryClient = useQueryClient();

  // — Source / filter state —
  const [source, setSource] = useState<Source>("notifications");
  const [filter, setFilter] = useState<Filter>("all");

  // — Gmail state —
  const [gmailMessages, setGmailMessages] = useState<GmailMessage[]>([]);
  const [gmailLoading, setGmailLoading] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);
  const [markingRead, setMarkingRead] = useState<Set<string>>(new Set());

  // — Contact messages state —
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [markingContactRead, setMarkingContactRead] = useState<Set<number>>(new Set());

  // ── Fetch Gmail ──────────────────────────────────────────────────────────

  const fetchGmail = useCallback(async () => {
    setGmailLoading(true);
    setGmailError(null);
    try {
      const token = await getToken();
      const r = await fetch("/api/gmail/messages", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) {
        const body = await r.json().catch(() => ({}));
        throw new Error((body as any).error ?? `HTTP ${r.status}`);
      }
      setGmailMessages(await r.json());
    } catch (e: any) {
      setGmailError(e.message ?? "Failed to load Gmail messages");
    } finally {
      setGmailLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (source === "gmail" && gmailMessages.length === 0 && !gmailLoading) {
      fetchGmail();
    }
  }, [source]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch Contact messages ────────────────────────────────────────────────

  const fetchContact = useCallback(async () => {
    setContactLoading(true);
    setContactError(null);
    try {
      const token = await getToken();
      const r = await fetch("/api/contact/messages", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setContactMessages(await r.json());
    } catch (e: any) {
      setContactError(e.message ?? "Failed to load contact messages");
    } finally {
      setContactLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    if (source === "contact" && contactMessages.length === 0 && !contactLoading) {
      fetchContact();
    }
  }, [source]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleContactMarkRead = async (id: number) => {
    setMarkingContactRead((s) => new Set(s).add(id));
    try {
      const token = await getToken();
      await fetch(`/api/contact/messages/${id}/read`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      setContactMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isRead: true } : m)),
      );
    } finally {
      setMarkingContactRead((s) => { const next = new Set(s); next.delete(id); return next; });
    }
  };

  // ── Gmail mark-as-read ───────────────────────────────────────────────────

  const handleGmailMarkRead = async (id: string) => {
    setMarkingRead((s) => new Set(s).add(id));
    try {
      const token = await getToken();
      await fetch(`/api/gmail/messages/${id}/read`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      setGmailMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, isUnread: false } : m)),
      );
    } finally {
      setMarkingRead((s) => { const next = new Set(s); next.delete(id); return next; });
    }
  };

  // ── App-notification helpers ─────────────────────────────────────────────

  const handleMarkRead = (id: number) => {
    markRead.mutate({ id }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() }),
    });
  };
  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey() }),
    });
  };

  // ── Derived data ─────────────────────────────────────────────────────────

  const unreadNotifCount = notifications?.filter((n) => !n.isRead).length ?? 0;
  const filteredNotifs = notifications?.filter(
    (n) => filter === "all" || !n.isRead,
  ) ?? [];

  const filteredGmail =
    filter === "unread" ? gmailMessages.filter((m) => m.isUnread) : gmailMessages;
  const unreadGmailCount = gmailMessages.filter((m) => m.isUnread).length;

  const filteredContact =
    filter === "unread" ? contactMessages.filter((m) => !m.isRead) : contactMessages;
  const unreadContactCount = contactMessages.filter((m) => !m.isRead).length;

  // ── Styles ───────────────────────────────────────────────────────────────

  const cardBg      = isDark ? "#161616" : "#fff";
  const cardBorder  = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB";
  const divider     = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6";
  const unreadRowBg = isDark ? "rgba(255,255,255,0.05)" : "#FAFAFA";

  // ── Source-pill component ────────────────────────────────────────────────

  const SourcePill = ({ value, label, count }: { value: Source; label: string; count?: number }) => {
    const active = source === value;
    return (
      <button
        onClick={() => setSource(value)}
        className="relative flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold transition-all"
        style={{
          background: active
            ? isDark ? "rgba(255,255,255,0.12)" : "#111"
            : "transparent",
          color: active
            ? isDark ? "#fff" : "#fff"
            : isDark ? "rgba(255,255,255,0.45)" : "#6B7280",
          border: active ? "none" : isDark ? "1px solid transparent" : "1px solid transparent",
        }}
      >
        {label}
        {(count ?? 0) > 0 && (
          <span
            className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
            style={{
              background: active
                ? isDark ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.25)"
                : isDark ? "rgba(255,255,255,0.12)" : "#E5E7EB",
              color: active ? "#fff" : isDark ? "rgba(255,255,255,0.6)" : "#374151",
            }}
          >
            {count}
          </span>
        )}
      </button>
    );
  };

  // ── Filter-pill component ─────────────────────────────────────────────────

  const FilterPill = ({ value, label }: { value: Filter; label: string }) => {
    const active = filter === value;
    return (
      <button
        onClick={() => setFilter(value)}
        className="px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all"
        style={{
          background: active
            ? isDark ? "rgba(255,255,255,0.1)" : "#F3F4F6"
            : "transparent",
          color: active
            ? isDark ? "#fff" : "#111"
            : isDark ? "rgba(255,255,255,0.35)" : "#9CA3AF",
        }}
      >
        {label}
      </button>
    );
  };

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <DashboardLayout title="Inbox">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4 max-w-4xl mx-auto">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Inbox</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>
              Messages & Notifications
            </h1>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Source switcher */}
            <div
              className="flex items-center rounded-xl p-1"
              style={{
                background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6",
                border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #E5E7EB",
              }}
            >
              <SourcePill value="notifications" label="Notifications" count={unreadNotifCount} />
              <SourcePill value="gmail" label="Gmail" count={unreadGmailCount} />
              <SourcePill value="contact" label="Contact" count={unreadContactCount} />
            </div>

            {/* Filter */}
            <div
              className="flex items-center rounded-xl p-1"
              style={{
                background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6",
                border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #E5E7EB",
              }}
            >
              <FilterPill value="all" label="All" />
              <FilterPill value="unread" label="Unread" />
            </div>

            {/* Actions */}
            {source === "notifications" && unreadNotifCount > 0 && (
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                whileTap={{ scale: 0.98 }}
                onClick={handleMarkAllRead}
                className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-xl px-3 py-1.5 text-[13px] font-semibold flex items-center gap-2"
              >
                <CheckSquare className="w-4 h-4" /> Mark all read
              </motion.button>
            )}
            {source === "gmail" && (
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                whileTap={{ scale: 0.98 }}
                onClick={fetchGmail}
                disabled={gmailLoading}
                className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-xl px-3 py-1.5 text-[13px] font-semibold flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${gmailLoading ? "animate-spin" : ""}`} />
                Refresh
              </motion.button>
            )}
            {source === "contact" && (
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.08)" }}
                whileTap={{ scale: 0.98 }}
                onClick={fetchContact}
                disabled={contactLoading}
                className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-xl px-3 py-1.5 text-[13px] font-semibold flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${contactLoading ? "animate-spin" : ""}`} />
                Refresh
              </motion.button>
            )}
          </div>
        </div>

        {/* Card */}
        <div
          className="max-w-4xl mx-auto rounded-2xl overflow-hidden min-h-[400px]"
          style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
        >
          <AnimatePresence mode="wait">

            {/* ── Notifications ── */}
            {source === "notifications" && (
              <motion.div key="notifications" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {notifLoading ? (
                  <div className="p-6 space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex gap-4 animate-pulse">
                        <div className="w-9 h-9 rounded-full shrink-0" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6" }} />
                        <div className="flex-1 space-y-2 pt-1">
                          <div className="h-3 rounded-full w-1/3" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6" }} />
                          <div className="h-3 rounded-full w-2/3" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "#F9FAFB" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredNotifs.length === 0 ? (
                  <EmptyState
                    icon={Bell}
                    title="No notifications"
                    description={filter === "unread" ? "No unread notifications." : "You're all caught up."}
                  />
                ) : (
                  <div>
                    {filteredNotifs.map((n, i) => (
                      <div
                        key={n.id}
                        className="flex items-start gap-4 px-5 py-4 transition-colors relative cursor-default"
                        style={{
                          borderBottom: i < filteredNotifs.length - 1 ? divider : "none",
                          background: n.isRead ? "transparent" : unreadRowBg,
                        }}
                      >
                        {!n.isRead && <div className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: isDark ? "rgba(255,255,255,0.4)" : "#111" }} />}
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                          style={n.isRead
                            ? { background: isDark ? "rgba(255,255,255,0.06)" : "#F7F7F7", color: "#9CA3AF", border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid #E5E7EB" }
                            : { background: isDark ? "#E5E7EB" : "#111", color: isDark ? "#111" : "#fff" }
                          }
                        >
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex justify-between items-start gap-4 mb-1">
                            <h4 className={`text-[13px] ${n.isRead ? "font-medium text-gray-500 dark:text-gray-400" : "font-bold text-[#111] dark:text-white"}`}>
                              {n.title}
                            </h4>
                            <span className="text-[11px] font-medium shrink-0 pt-0.5 text-gray-400">
                              {new Date(n.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className={`text-[13px] mb-3 leading-relaxed ${n.isRead ? "text-gray-400" : "text-gray-500 dark:text-gray-300"}`}>
                            {n.message}
                          </p>
                          {!n.isRead && (
                            <motion.button
                              whileHover={{ y: -1 }}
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
              </motion.div>
            )}

            {/* ── Gmail ── */}
            {source === "gmail" && (
              <motion.div key="gmail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {gmailLoading ? (
                  <div className="p-6 space-y-4">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="flex gap-4 animate-pulse">
                        <div className="w-9 h-9 rounded-full shrink-0" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6" }} />
                        <div className="flex-1 space-y-2 pt-1">
                          <div className="h-3 rounded-full w-1/4" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6" }} />
                          <div className="h-3 rounded-full w-1/2" style={{ background: isDark ? "rgba(255,255,255,0.05)" : "#F5F5F5" }} />
                          <div className="h-3 rounded-full w-3/4" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "#FAFAFA" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : gmailError ? (
                  <div className="flex flex-col items-center justify-center py-16 px-6 gap-3">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: isDark ? "rgba(239,68,68,0.12)" : "#FEF2F2" }}>
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    </div>
                    <p className="text-[13px] font-semibold text-red-500">Failed to load Gmail</p>
                    <p className="text-[12px] text-gray-400 text-center max-w-xs">{gmailError}</p>
                    <button
                      onClick={fetchGmail}
                      className="mt-1 text-[12px] font-semibold px-4 py-2 rounded-xl"
                      style={{ background: isDark ? "rgba(255,255,255,0.08)" : "#F3F4F6", color: isDark ? "#fff" : "#111" }}
                    >
                      Try again
                    </button>
                  </div>
                ) : filteredGmail.length === 0 ? (
                  <EmptyState
                    icon={Mail}
                    title="No Gmail messages"
                    description={filter === "unread" ? "No unread emails in your inbox." : "Your Gmail inbox is empty."}
                  />
                ) : (
                  <div>
                    {filteredGmail.map((msg, i) => (
                      <div
                        key={msg.id}
                        className="flex items-start gap-4 px-5 py-4 transition-colors relative"
                        style={{
                          borderBottom: i < filteredGmail.length - 1 ? divider : "none",
                          background: msg.isUnread ? unreadRowBg : "transparent",
                        }}
                      >
                        {msg.isUnread && (
                          <div className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: "#EA4335" }} />
                        )}

                        {/* Sender avatar */}
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-[13px] font-bold text-white"
                          style={{ background: avatarColor(msg.from.email) }}
                        >
                          {initials(msg.from.name || msg.from.email) || <Mail className="w-4 h-4" />}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex justify-between items-start gap-4 mb-0.5">
                            <span className={`text-[13px] truncate ${msg.isUnread ? "font-bold text-[#111] dark:text-white" : "font-medium text-gray-500 dark:text-gray-400"}`}>
                              {msg.from.name || msg.from.email}
                            </span>
                            <span className="text-[11px] font-medium shrink-0 pt-0.5 text-gray-400">
                              {fmtDate(msg.internalDate)}
                            </span>
                          </div>
                          <p className={`text-[13px] mb-1 truncate ${msg.isUnread ? "font-semibold text-[#111] dark:text-white" : "text-gray-500 dark:text-gray-400"}`}>
                            {msg.subject}
                          </p>
                          <p className="text-[12px] text-gray-400 dark:text-gray-500 leading-relaxed line-clamp-1 mb-2">
                            {msg.snippet}
                          </p>
                          {msg.isUnread && (
                            <motion.button
                              whileHover={{ y: -1 }}
                              whileTap={{ scale: 0.98 }}
                              disabled={markingRead.has(msg.id)}
                              onClick={() => handleGmailMarkRead(msg.id)}
                              className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-xl px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1.5 disabled:opacity-50"
                            >
                              <Check className="w-3.5 h-3.5" />
                              {markingRead.has(msg.id) ? "Marking…" : "Mark as read"}
                            </motion.button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* ── Contact messages ── */}
            {source === "contact" && (
              <motion.div key="contact" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                {contactLoading ? (
                  <div className="p-6 space-y-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="flex gap-4 animate-pulse">
                        <div className="w-9 h-9 rounded-full shrink-0" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6" }} />
                        <div className="flex-1 space-y-2 pt-1">
                          <div className="h-3 rounded-full w-1/4" style={{ background: isDark ? "rgba(255,255,255,0.06)" : "#F3F4F6" }} />
                          <div className="h-3 rounded-full w-1/2" style={{ background: isDark ? "rgba(255,255,255,0.05)" : "#F5F5F5" }} />
                          <div className="h-3 rounded-full w-3/4" style={{ background: isDark ? "rgba(255,255,255,0.04)" : "#FAFAFA" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : contactError ? (
                  <div className="flex flex-col items-center justify-center py-16 px-6 gap-3">
                    <div className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: isDark ? "rgba(239,68,68,0.12)" : "#FEF2F2" }}>
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    </div>
                    <p className="text-[13px] font-semibold text-red-500">Failed to load messages</p>
                    <p className="text-[12px] text-gray-400 text-center max-w-xs">{contactError}</p>
                    <button onClick={fetchContact} className="mt-1 text-[12px] font-semibold px-4 py-2 rounded-xl" style={{ background: isDark ? "rgba(255,255,255,0.08)" : "#F3F4F6", color: isDark ? "#fff" : "#111" }}>
                      Try again
                    </button>
                  </div>
                ) : filteredContact.length === 0 ? (
                  <EmptyState
                    icon={MessageSquare}
                    title="No contact messages"
                    description={filter === "unread" ? "No unread contact form submissions." : "No one has contacted you yet."}
                  />
                ) : (
                  <div>
                    {filteredContact.map((msg, i) => (
                      <div
                        key={msg.id}
                        className="flex items-start gap-4 px-5 py-4 transition-colors relative"
                        style={{
                          borderBottom: i < filteredContact.length - 1 ? divider : "none",
                          background: !msg.isRead ? unreadRowBg : "transparent",
                        }}
                      >
                        {!msg.isRead && (
                          <div className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: isDark ? "rgba(255,255,255,0.4)" : "#111" }} />
                        )}

                        {/* Sender avatar */}
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-[13px] font-bold text-white"
                          style={{ background: avatarColor(msg.email) }}
                        >
                          {initials(msg.name) || <MessageSquare className="w-4 h-4" />}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 pt-0.5">
                          <div className="flex justify-between items-start gap-4 mb-0.5">
                            <div className="min-w-0">
                              <span className={`text-[13px] ${!msg.isRead ? "font-bold text-[#111] dark:text-white" : "font-medium text-gray-500 dark:text-gray-400"}`}>
                                {msg.name}
                              </span>
                              <span className="text-[12px] text-gray-400 ml-2">· {msg.email}</span>
                            </div>
                            <span className="text-[11px] font-medium shrink-0 pt-0.5 text-gray-400">
                              {new Date(msg.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className={`text-[13px] mb-1 ${!msg.isRead ? "font-semibold text-[#111] dark:text-white" : "text-gray-500 dark:text-gray-400"}`}>
                            {msg.subject}
                          </p>
                          <p className="text-[12px] text-gray-400 dark:text-gray-500 leading-relaxed mb-3 whitespace-pre-wrap">
                            {msg.message}
                          </p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <a
                              href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                              className="inline-flex items-center gap-1.5 bg-[#111] dark:bg-white text-white dark:text-[#111] rounded-xl px-3 py-1.5 text-[11px] font-semibold"
                            >
                              <Mail className="w-3.5 h-3.5" /> Reply via email
                            </a>
                            {!msg.isRead && (
                              <motion.button
                                whileHover={{ y: -1 }}
                                whileTap={{ scale: 0.98 }}
                                disabled={markingContactRead.has(msg.id)}
                                onClick={() => handleContactMarkRead(msg.id)}
                                className="bg-white dark:bg-white/10 border border-[#E5E7EB] dark:border-white/10 text-gray-700 dark:text-gray-200 rounded-xl px-3 py-1.5 text-[11px] font-semibold flex items-center gap-1.5 disabled:opacity-50"
                              >
                                <Check className="w-3.5 h-3.5" />
                                {markingContactRead.has(msg.id) ? "Marking…" : "Mark as read"}
                              </motion.button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
