import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useGetProject,
  useListTasks,
  useCreateTask,
  useUpdateTask,
  useUpdateProject,
  getListTasksQueryKey,
  getGetProjectQueryKey,
} from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { useAuth } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft, Plus, Calendar as CalendarIcon, Clock, Users, MessageSquare,
  Link2, Copy, Check, Trash2, ChevronDown, Paperclip, Send, X, Image as ImageIcon,
  Shield, Edit3, Eye,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { toDateInputValue } from "@/lib/dateUtils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme } from "@/lib/theme";

// ─── types ──────────────────────────────────────────────────────────────────
interface Member {
  id: number;
  clerkId: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  role: string;
  joinedAt: string;
  isOwner: boolean;
}

interface Attachment {
  name: string;
  type: string;
  url: string;  // base64 data-URL
  size: number;
}

interface ChatMessage {
  id: number;
  senderClerkId: string;
  senderName: string;
  senderRole: string;
  senderAvatarUrl?: string | null;
  content: string;
  attachments: Attachment[];
  createdAt: string;
}

// ─── helpers ────────────────────────────────────────────────────────────────
const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";
const API  = "/api"; // root-relative — same as the generated API client hooks

function initials(name: string) {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function roleIcon(role: string) {
  if (role === "admin")  return <Shield className="w-3 h-3" />;
  if (role === "editor") return <Edit3  className="w-3 h-3" />;
  return <Eye className="w-3 h-3" />;
}

function roleColor(role: string) {
  if (role === "admin")  return "bg-[#111] text-white";
  if (role === "editor") return "bg-[#F3F4F6] text-[#374151]";
  return "bg-[#F9FAFB] text-gray-400";
}

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function fmtMsgDate(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const diff = today.getDate() - d.getDate();
  if (diff === 0 && today.getMonth() === d.getMonth()) return "Today";
  if (diff === 1 && today.getMonth() === d.getMonth()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

// ─── task form schema ─────────────────────────────────────────────────────
const taskSchema = z.object({
  title:       z.string().min(1, "Title required"),
  description: z.string().optional(),
  priority:    z.enum(["low", "medium", "high", "urgent"]),
  status:      z.enum(["todo", "in_progress", "review", "done"]),
  dueDate:     z.string().optional(),
});

// ─── component ───────────────────────────────────────────────────────────────
export default function ProjectDetail() {
  const [, params] = useRoute("/dashboard/projects/:id");
  const projectId = Number(params?.id);
  const { isDark } = useTheme();
  const { userId, getToken } = useAuth();

  // project + tasks
  const { data: project, isLoading: loadingProject } = useGetProject(projectId, {
    query: { enabled: !!projectId } as any,
  });
  const { data: tasks, isLoading: loadingTasks } = useListTasks(
    { projectId },
    { query: { enabled: !!projectId } as any },
  );
  const createTask  = useCreateTask();
  const updateTask  = useUpdateTask();
  const updateProject = useUpdateProject();
  const queryClient = useQueryClient();

  // task sheet state
  const [open, setOpen]               = useState(false);
  const [editOpen, setEditOpen]       = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [defaultStatus, setDefaultStatus] = useState("todo");

  // ── members state ──────────────────────────────────────────────────────────
  const [members, setMembers]         = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [inviteToken, setInviteToken] = useState("");
  const [inviteRole, setInviteRole]   = useState("viewer");
  const [copied, setCopied]           = useState(false);
  const [generatingLink, setGeneratingLink] = useState(false);
  const isOwner = project?.userId === userId;

  // ── chat state ─────────────────────────────────────────────────────────────
  const [messages, setMessages]       = useState<ChatMessage[]>([]);
  const [msgText, setMsgText]         = useState("");
  const [pendingFiles, setPendingFiles] = useState<Attachment[]>([]);
  const [sending, setSending]         = useState(false);
  const [activeTab, setActiveTab]     = useState("tasks");
  const fileInputRef   = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ── auth header helper ─────────────────────────────────────────────────────
  const authHeader = useCallback(async () => {
    const jwt = await getToken();
    return `Bearer ${jwt}`;
  }, [getToken]);

  // ── fetch members ──────────────────────────────────────────────────────────
  const fetchMembers = useCallback(async () => {
    if (!projectId) return;
    setLoadingMembers(true);
    try {
      const r = await fetch(`${API}/projects/${projectId}/members`, {
        headers: { Authorization: await authHeader() },
      });
      if (r.ok) setMembers(await r.json());
    } finally {
      setLoadingMembers(false);
    }
  }, [projectId, authHeader]);

  // ── fetch messages (also used for polling) ─────────────────────────────────
  const fetchMessages = useCallback(async () => {
    if (!projectId) return;
    try {
      const r = await fetch(`${API}/projects/${projectId}/messages`, {
        headers: { Authorization: await authHeader() },
      });
      if (r.ok) setMessages(await r.json());
    } catch { /* silent — polling */ }
  }, [projectId, authHeader]);

  // load members when team tab is active
  useEffect(() => {
    if (activeTab === "team" && projectId) fetchMembers();
  }, [activeTab, projectId, fetchMembers]);

  // load + poll messages when chat tab is active
  useEffect(() => {
    if (activeTab !== "chat") return;
    fetchMessages();
    const id = setInterval(fetchMessages, 3000);
    return () => clearInterval(id);
  }, [activeTab, fetchMessages]);

  // scroll to bottom when new messages arrive
  useEffect(() => {
    if (activeTab === "chat") {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  // ── generate invite link ───────────────────────────────────────────────────
  const generateInvite = async () => {
    setGeneratingLink(true);
    try {
      const r = await fetch(`${API}/projects/${projectId}/invite`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: await authHeader() },
        body: JSON.stringify({ defaultRole: inviteRole }),
      });
      const data = await r.json();
      if (r.ok) setInviteToken(data.token);
    } finally {
      setGeneratingLink(false);
    }
  };

  const inviteUrl = inviteToken
    ? `${window.location.origin}${BASE}/join/${inviteToken}`
    : "";

  const copyLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── update member role ─────────────────────────────────────────────────────
  const updateRole = async (memberId: number, role: string) => {
    await fetch(`${API}/projects/${projectId}/members/${memberId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: await authHeader() },
      body: JSON.stringify({ role }),
    });
    setMembers(prev => prev.map(m => m.id === memberId ? { ...m, role } : m));
  };

  const removeMember = async (memberId: number) => {
    await fetch(`${API}/projects/${projectId}/members/${memberId}`, {
      method: "DELETE",
      headers: { Authorization: await authHeader() },
    });
    setMembers(prev => prev.filter(m => m.id !== memberId));
  };

  // ── file picker ────────────────────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.forEach(file => {
      if (file.size > 2 * 1024 * 1024) {
        alert(`"${file.name}" exceeds 2 MB limit.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = ev => {
        const url = ev.target?.result as string;
        setPendingFiles(prev => [...prev, { name: file.name, type: file.type, url, size: file.size }]);
      };
      reader.readAsDataURL(file);
    });
    // reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── send message ───────────────────────────────────────────────────────────
  const sendMessage = async () => {
    if (!msgText.trim() && pendingFiles.length === 0) return;
    setSending(true);
    try {
      const r = await fetch(`${API}/projects/${projectId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: await authHeader() },
        body: JSON.stringify({ content: msgText.trim(), attachments: pendingFiles }),
      });
      if (r.ok) {
        setMsgText("");
        setPendingFiles([]);
        const msg = await r.json();
        setMessages(prev => [...prev, msg]);
      }
    } finally {
      setSending(false);
    }
  };

  // ── task forms ─────────────────────────────────────────────────────────────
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
      },
    });
  };

  const form = useForm<z.infer<typeof taskSchema>>({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: "", description: "", priority: "medium", status: "todo", dueDate: "" },
  });
  useEffect(() => {
    if (!open) {
      form.reset({ title: "", description: "", priority: "medium", status: defaultStatus as any, dueDate: "" });
      setEditingTask(null);
    }
  }, [open]);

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
      dueDate: toDateInputValue(task.dueDate),
    });
    setOpen(true);
  };

  const onSubmit = (data: z.infer<typeof taskSchema>) => {
    const payload = { ...data, projectId, dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined };
    if (editingTask) {
      updateTask.mutate({ id: editingTask.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() }); setOpen(false); },
      });
    } else {
      createTask.mutate({ data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() }); setOpen(false); },
      });
    }
  };

  // ── styles ─────────────────────────────────────────────────────────────────
  const card = isDark
    ? "bg-[#161616] border border-[rgba(255,255,255,0.07)] shadow-none rounded-2xl"
    : "bg-white border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] rounded-2xl";
  const txt  = isDark ? "#F9FAFB" : "#111111";
  const muted = isDark ? "#6B7280" : "#9CA3AF";
  const bg   = isDark ? "#0D0D0D" : "#F7F7F7";
  const inputBg = isDark ? "#1A1A1A" : "#FAFAFA";
  const borderColor = isDark ? "rgba(255,255,255,0.07)" : "#E5E7EB";

  // ── loading / not found ────────────────────────────────────────────────────
  if (loadingProject || loadingTasks) {
    return (
      <DashboardLayout title="Loading...">
        <div className={`animate-pulse h-64 ${card}`} />
      </DashboardLayout>
    );
  }
  if (!project) {
    return <DashboardLayout title="Not Found"><div>Project not found</div></DashboardLayout>;
  }

  const columns = [
    { id: "todo",        label: "To Do" },
    { id: "in_progress", label: "In Progress" },
    { id: "review",      label: "Review" },
    { id: "done",        label: "Done" },
  ];

  // group messages by date for dividers
  const groupedMessages: Array<{ date: string; msgs: ChatMessage[] }> = [];
  messages.forEach(m => {
    const d = fmtMsgDate(m.createdAt);
    const last = groupedMessages[groupedMessages.length - 1];
    if (last?.date === d) last.msgs.push(m);
    else groupedMessages.push({ date: d, msgs: [m] });
  });

  return (
    <DashboardLayout title={project.name}>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

        {/* ── header ───────────────────────────────────────────────────────── */}
        <div className="mb-5">
          <Link href="/dashboard/projects"
            className="inline-flex items-center text-[13px] font-medium text-gray-400 hover:text-gray-700 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to projects
          </Link>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div className="flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-widest mb-1" style={{ color: muted }}>Project</p>
              <h1 className="text-xl font-extrabold tracking-tight" style={{ color: txt, letterSpacing: "-0.4px" }}>{project.name}</h1>
              {project.description && <p className="text-[13px] mt-1 max-w-2xl" style={{ color: muted }}>{project.description}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <Sheet open={editOpen} onOpenChange={setEditOpen}>
                <SheetTrigger asChild>
                  <button
                    style={{ color: txt, borderColor }}
                    className="inline-flex items-center gap-2 border rounded-xl px-4 py-2 font-semibold text-[13px] hover:opacity-80 transition-opacity cursor-pointer"
                  >
                    Edit Project
                  </button>
                </SheetTrigger>
                <SheetContent className="sm:max-w-md">
                  <SheetHeader className="mb-6"><SheetTitle>Edit Project</SheetTitle></SheetHeader>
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
                onClick={() => openCreate("todo")}
                className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
              >
                <Plus className="w-4 h-4" /> Add Task
              </motion.button>
            </div>
          </div>
        </div>

        {/* ── meta card ─────────────────────────────────────────────────────── */}
        <motion.div
          whileHover={{ y: -2 }} transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className={`${card} p-6 mb-6`}
        >
          <div className="flex flex-wrap gap-x-12 gap-y-6">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider block mb-2" style={{ color: muted }}>Status</span>
              <StatusBadge value={project.status} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider block mb-2" style={{ color: muted }}>Priority</span>
              <StatusBadge value={project.priority} />
            </div>
            {project.dueDate && (
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider block mb-2" style={{ color: muted }}>Due Date</span>
                <div className="flex items-center gap-1.5 text-[13px] font-medium" style={{ color: txt }}>
                  <CalendarIcon className="w-4 h-4" style={{ color: muted }} />
                  {new Date(project.dueDate).toLocaleDateString()}
                </div>
              </div>
            )}
            <div className="flex-1 min-w-[240px] max-w-md">
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: muted }}>Progress</span>
                <span className="text-[13px] font-bold" style={{ color: txt }}>{project.progress || 0}%</span>
              </div>
              <Progress value={project.progress || 0} className="h-2" />
            </div>
          </div>
        </motion.div>

        {/* ── main tabs ─────────────────────────────────────────────────────── */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="tasks">Board</TabsTrigger>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="team" className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" /> Team
            </TabsTrigger>
            <TabsTrigger value="chat" className="flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" /> Chat
            </TabsTrigger>
          </TabsList>

          {/* ── Board tab ─────────────────────────────────────────────────── */}
          <TabsContent value="tasks" className="mt-0">
            <div className="flex gap-4 overflow-x-auto pb-4 snap-x snap-mandatory">
              {columns.map(col => {
                const colTasks = tasks?.filter(t => t.status === col.id) || [];
                return (
                  <div
                    key={col.id}
                    style={{ background: isDark ? "#111" : "#FAFAFA", borderColor }}
                    className="flex-shrink-0 w-[300px] snap-center border rounded-2xl flex flex-col h-[calc(100vh-380px)] min-h-[480px]"
                  >
                    <div className="px-4 py-3 flex items-center justify-between" style={{ borderBottom: `1px solid ${borderColor}` }}>
                      <div className="flex items-center gap-2">
                        <h3 className="text-[11px] font-bold uppercase tracking-wider" style={{ color: muted }}>{col.label}</h3>
                        <span className="text-[11px] px-2 py-0.5 rounded-full font-bold border" style={{ color: txt, borderColor, background: isDark ? "#161616" : "#fff" }}>
                          {colTasks.length}
                        </span>
                      </div>
                      <button
                        onClick={() => openCreate(col.id)}
                        className="p-1.5 rounded-lg transition-colors"
                        style={{ color: muted }}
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
                          className="border rounded-xl p-4 cursor-pointer transition-colors"
                          style={{ background: isDark ? "#161616" : "#fff", borderColor }}
                        >
                          <div className="flex justify-between items-start mb-2 gap-2">
                            <h4 className="text-[13px] font-semibold leading-snug line-clamp-2" style={{ color: txt }}>{task.title}</h4>
                            <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              task.priority === "urgent" ? "bg-gray-800" : task.priority === "high" ? "bg-gray-500" : "bg-gray-300"
                            }`} />
                          </div>
                          {task.dueDate && (
                            <div className="flex items-center gap-1.5 text-[11px] mt-3 font-medium" style={{ color: muted }}>
                              <Clock className="w-3 h-3" />
                              {new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                            </div>
                          )}
                          {task.assigneeName && (
                            <div className="mt-3 flex justify-end">
                              <span className="text-[11px] font-medium px-2 py-0.5 rounded-lg border" style={{ color: muted, borderColor }}>{task.assigneeName}</span>
                            </div>
                          )}
                        </motion.div>
                      ))}
                      {colTasks.length === 0 && (
                        <div
                          className="border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors"
                          style={{ borderColor }}
                          onClick={() => openCreate(col.id)}
                        >
                          <span className="text-[12px] font-medium" style={{ color: muted }}>Drop tasks here or click to add</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>

          {/* ── Overview tab ──────────────────────────────────────────────── */}
          <TabsContent value="overview" className="mt-0">
            <div className={`${card} p-6`}>
              <h3 className="text-[13px] font-bold mb-4" style={{ color: txt }}>Project Overview</h3>
              <p className="text-[13px]" style={{ color: muted }}>{project.description || "No detailed description provided."}</p>
              <div className="mt-8 grid grid-cols-2 max-w-md gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: muted }}>Created At</span>
                  <span className="text-[13px] font-medium" style={{ color: txt }}>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider block mb-1" style={{ color: muted }}>Last Updated</span>
                  <span className="text-[13px] font-medium" style={{ color: txt }}>{new Date(project.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* ── Team tab ──────────────────────────────────────────────────── */}
          <TabsContent value="team" className="mt-0">
            <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
              {/* members list */}
              <div className={`${card} p-6`}>
                <h3 className="text-[13px] font-bold mb-5" style={{ color: txt }}>
                  Team Members
                  <span className="ml-2 text-[11px] font-semibold px-2 py-0.5 rounded-full border" style={{ color: muted, borderColor }}>
                    {members.length}
                  </span>
                </h3>
                {loadingMembers ? (
                  <div className="space-y-3">
                    {[1,2].map(i => <div key={i} className="h-14 rounded-xl animate-pulse" style={{ background: isDark ? "#222" : "#F3F4F6" }} />)}
                  </div>
                ) : members.length === 0 ? (
                  <p className="text-[13px]" style={{ color: muted }}>No members yet. Generate an invite link to add people.</p>
                ) : (
                  <div className="space-y-2">
                    {members.map(member => (
                      <div
                        key={member.id}
                        className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                        style={{ background: isDark ? "#1A1A1A" : "#FAFAFA", border: `1px solid ${borderColor}` }}
                      >
                        {/* avatar */}
                        {member.avatarUrl ? (
                          <img src={member.avatarUrl} alt={member.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-[12px] font-bold"
                            style={{ background: isDark ? "#333" : "#E5E7EB", color: txt }}>
                            {initials(member.name)}
                          </div>
                        )}
                        {/* info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-semibold truncate" style={{ color: txt }}>{member.name}</span>
                            {member.isOwner && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#111] text-white">Owner</span>
                            )}
                          </div>
                          <span className="text-[11px] truncate" style={{ color: muted }}>{member.email}</span>
                        </div>
                        {/* role badge / selector */}
                        {!member.isOwner && isOwner ? (
                          <Select value={member.role} onValueChange={role => updateRole(member.id, role)}>
                            <SelectTrigger className="w-28 h-7 text-[11px] font-semibold border rounded-lg" style={{ borderColor }}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="editor">Editor</SelectItem>
                              <SelectItem value="viewer">Viewer</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-lg ${roleColor(member.role)}`}>
                            {roleIcon(member.role)} {member.role}
                          </span>
                        )}
                        {/* remove */}
                        {!member.isOwner && isOwner && (
                          <button
                            onClick={() => removeMember(member.id)}
                            className="p-1 rounded-lg opacity-40 hover:opacity-100 transition-opacity"
                            style={{ color: txt }}
                            title="Remove member"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* invite panel */}
              <div className={`${card} p-6 h-fit`}>
                <div className="flex items-center gap-2 mb-1">
                  <Link2 className="w-4 h-4" style={{ color: txt }} />
                  <h3 className="text-[13px] font-bold" style={{ color: txt }}>Invite Link</h3>
                </div>
                <p className="text-[12px] mb-5" style={{ color: muted }}>
                  Share this link so people can join this project directly.
                </p>

                {isOwner ? (
                  <>
                    <div className="mb-3">
                      <label className="text-[11px] font-semibold uppercase tracking-wider mb-1.5 block" style={{ color: muted }}>Default role for new members</label>
                      <Select value={inviteRole} onValueChange={setInviteRole}>
                        <SelectTrigger className="h-9 text-[13px]" style={{ borderColor }}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="viewer">Viewer — read only</SelectItem>
                          <SelectItem value="editor">Editor — can edit tasks</SelectItem>
                          <SelectItem value="admin">Admin — full access</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <button
                      onClick={generateInvite}
                      disabled={generatingLink}
                      className="w-full h-9 rounded-xl text-[13px] font-semibold mb-4 flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ background: isDark ? "#F9FAFB" : "#111", color: isDark ? "#111" : "#fff" }}
                    >
                      <Link2 className="w-4 h-4" />
                      {generatingLink ? "Generating…" : inviteToken ? "Regenerate Link" : "Generate Invite Link"}
                    </button>

                    {inviteUrl && (
                      <div
                        className="flex items-center gap-2 p-3 rounded-xl border"
                        style={{ background: isDark ? "#1A1A1A" : "#FAFAFA", borderColor }}
                      >
                        <span className="text-[11px] truncate flex-1 font-mono" style={{ color: muted }}>{inviteUrl}</span>
                        <button
                          onClick={copyLink}
                          className="shrink-0 flex items-center gap-1 text-[11px] font-semibold transition-colors"
                          style={{ color: txt }}
                        >
                          {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                          {copied ? "Copied!" : "Copy"}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-[13px]" style={{ color: muted }}>Only the project owner can generate invite links.</p>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ── Chat tab ──────────────────────────────────────────────────── */}
          <TabsContent value="chat" className="mt-0">
            <div className={`${card} flex flex-col`} style={{ height: "calc(100vh - 340px)", minHeight: "500px" }}>
              {/* messages area */}
              <div className="flex-1 overflow-y-auto p-5 space-y-1">
                {messages.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-full gap-3 opacity-50">
                    <MessageSquare className="w-10 h-10" style={{ color: muted }} />
                    <p className="text-[13px]" style={{ color: muted }}>No messages yet. Say hello 👋</p>
                  </div>
                )}

                {groupedMessages.map(group => (
                  <div key={group.date}>
                    {/* date divider */}
                    <div className="flex items-center gap-3 py-3">
                      <div className="flex-1 h-px" style={{ background: borderColor }} />
                      <span className="text-[11px] font-semibold" style={{ color: muted }}>{group.date}</span>
                      <div className="flex-1 h-px" style={{ background: borderColor }} />
                    </div>

                    {group.msgs.map((msg, idx) => {
                      const isMe = msg.senderClerkId === userId;
                      const showHeader = idx === 0 || group.msgs[idx - 1].senderClerkId !== msg.senderClerkId;
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex gap-3 ${isMe ? "flex-row-reverse" : "flex-row"} ${showHeader ? "mt-4" : "mt-1"}`}
                        >
                          {/* avatar (only on first message in a run) */}
                          <div className="w-8 shrink-0">
                            {showHeader && (
                              msg.senderAvatarUrl ? (
                                <img src={msg.senderAvatarUrl} alt={msg.senderName} className="w-8 h-8 rounded-full object-cover" />
                              ) : (
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold"
                                  style={{ background: isDark ? "#333" : "#E5E7EB", color: txt }}>
                                  {initials(msg.senderName)}
                                </div>
                              )
                            )}
                          </div>

                          {/* bubble */}
                          <div className={`max-w-[72%] ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                            {showHeader && (
                              <div className={`flex items-center gap-2 mb-1.5 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                                <span className="text-[12px] font-bold" style={{ color: txt }}>{msg.senderName}</span>
                                <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${roleColor(msg.senderRole)}`}>
                                  {roleIcon(msg.senderRole)} {msg.senderRole}
                                </span>
                                <span className="text-[11px]" style={{ color: muted }}>{fmtTime(msg.createdAt)}</span>
                              </div>
                            )}

                            {/* text */}
                            {msg.content && (
                              <div
                                className="px-4 py-2.5 rounded-2xl text-[13px] leading-relaxed"
                                style={isMe
                                  ? { background: "#111", color: "#fff" }
                                  : { background: isDark ? "#1A1A1A" : "#F3F4F6", color: txt }
                                }
                              >
                                {msg.content}
                              </div>
                            )}

                            {/* attachments */}
                            {msg.attachments?.length > 0 && (
                              <div className="mt-1.5 space-y-1.5">
                                {msg.attachments.map((att, ai) => (
                                  att.type.startsWith("image/") ? (
                                    <img
                                      key={ai}
                                      src={att.url}
                                      alt={att.name}
                                      className="max-w-[280px] rounded-xl border object-cover cursor-pointer"
                                      style={{ borderColor }}
                                      onClick={() => window.open(att.url, "_blank")}
                                    />
                                  ) : (
                                    <a
                                      key={ai}
                                      href={att.url}
                                      download={att.name}
                                      className="flex items-center gap-2 px-3 py-2 rounded-xl border text-[12px] font-medium transition-opacity hover:opacity-70"
                                      style={{ background: isDark ? "#1A1A1A" : "#F9FAFB", borderColor, color: txt }}
                                    >
                                      <Paperclip className="w-3.5 h-3.5 shrink-0" style={{ color: muted }} />
                                      <span className="truncate">{att.name}</span>
                                      <span className="shrink-0" style={{ color: muted }}>
                                        {(att.size / 1024).toFixed(0)} KB
                                      </span>
                                    </a>
                                  )
                                ))}
                              </div>
                            )}

                            {/* timestamp (when no header shown) */}
                            {!showHeader && (
                              <span className="text-[10px] mt-0.5 px-1" style={{ color: muted }}>{fmtTime(msg.createdAt)}</span>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* pending file previews */}
              {pendingFiles.length > 0 && (
                <div
                  className="px-5 pt-3 pb-1 flex gap-2 overflow-x-auto"
                  style={{ borderTop: `1px solid ${borderColor}` }}
                >
                  {pendingFiles.map((f, i) => (
                    <div key={i} className="relative shrink-0">
                      {f.type.startsWith("image/") ? (
                        <img src={f.url} alt={f.name} className="w-16 h-16 rounded-xl object-cover border" style={{ borderColor }} />
                      ) : (
                        <div className="w-16 h-16 rounded-xl border flex flex-col items-center justify-center gap-1" style={{ borderColor, background: isDark ? "#1A1A1A" : "#F3F4F6" }}>
                          <Paperclip className="w-5 h-5" style={{ color: muted }} />
                          <span className="text-[9px] text-center font-medium px-1 truncate w-full text-center" style={{ color: muted }}>{f.name.split(".").pop()}</span>
                        </div>
                      )}
                      <button
                        onClick={() => setPendingFiles(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* input bar */}
              <div className="p-4" style={{ borderTop: `1px solid ${borderColor}` }}>
                <div
                  className="flex items-end gap-2 rounded-xl border px-3 py-2"
                  style={{ background: inputBg, borderColor }}
                >
                  {/* file attach */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx,.txt,.zip"
                    onChange={handleFileChange}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-1.5 rounded-lg transition-opacity hover:opacity-70 shrink-0 mb-0.5"
                    style={{ color: muted }}
                    title="Attach file or image"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  {/* textarea */}
                  <textarea
                    value={msgText}
                    onChange={e => setMsgText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
                    rows={1}
                    className="flex-1 resize-none bg-transparent outline-none text-[13px] leading-relaxed py-1 max-h-32"
                    style={{ color: txt }}
                  />

                  {/* send */}
                  <button
                    onClick={sendMessage}
                    disabled={sending || (!msgText.trim() && pendingFiles.length === 0)}
                    className="p-1.5 rounded-lg transition-all hover:opacity-80 disabled:opacity-30 shrink-0 mb-0.5"
                    style={{ color: isDark ? "#F9FAFB" : "#111" }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[10px] mt-1.5 text-center" style={{ color: muted }}>
                  Max 2 MB per file · Images, PDFs, docs supported
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* ── Task sheet ────────────────────────────────────────────────────── */}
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
