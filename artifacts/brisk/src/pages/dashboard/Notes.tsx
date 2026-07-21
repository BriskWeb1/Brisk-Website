import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotes, useCreateNote, useUpdateNote, useDeleteNote } from "@workspace/api-client-react";
import { Plus, Pin, Trash2, Edit2, FileText } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNotesQueryKey } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { EmptyState } from "@/components/EmptyState";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/lib/theme";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().optional(),
  tags: z.string().optional(),
  isPinned: z.boolean().default(false),
});

export default function Notes() {
  const { isDark } = useTheme();
  const { data: notes, isLoading } = useListNotes();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<any>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", content: "", tags: "", isPinned: false }
  });

  useEffect(() => {
    if (!open) { form.reset({ title: "", content: "", tags: "", isPinned: false }); setEditingNote(null); }
  }, [open, form]);

  const openEdit = (note: any) => {
    setEditingNote(note);
    form.reset({ title: note.title, content: note.content || "", tags: note.tags?.join(", ") || "", isPinned: note.isPinned });
    setOpen(true);
  };

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const payload = { ...data, tags: data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : [] };
    if (editingNote) {
      updateNote.mutate({ id: editingNote.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() }); setOpen(false); }
      });
    } else {
      createNote.mutate({ data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() }); setOpen(false); }
      });
    }
  };

  const handlePin = (id: number, currentPin: boolean) => {
    updateNote.mutate({ id, data: { isPinned: !currentPin } }, {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() })
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Delete this note?")) {
      deleteNote.mutate({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() }) });
    }
  };

  const cardBg = isDark ? "#161616" : "#fff";
  const cardBorder = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB";
  const dividerBorder = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #F3F4F6";
  const tagBg = isDark ? "rgba(255,255,255,0.07)" : "#F7F7F7";
  const tagBorder = isDark ? "rgba(255,255,255,0.08)" : "#E5E7EB";

  return (
    <DashboardLayout title="Notes">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Workspace</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111] dark:text-white" style={{ letterSpacing: "-0.4px" }}>Notes</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="bg-[#111111] text-white rounded-xl px-4 py-2 text-[13px] font-semibold flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> New Note
              </motion.button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-md overflow-y-auto">
              <SheetHeader className="mb-6"><SheetTitle>{editingNote ? "Edit Note" : "Create Note"}</SheetTitle></SheetHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          placeholder="Note Title"
                          className="text-lg font-bold py-6 border-0 shadow-none px-0 rounded-none focus-visible:ring-0"
                          style={{ borderBottom: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #E5E7EB" }}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="content" render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Textarea placeholder="Start writing..." className="min-h-[300px] resize-none border-0 shadow-none px-0 focus-visible:ring-0" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <div className="pt-5 space-y-5" style={{ borderTop: isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid #E5E7EB" }}>
                    <FormField control={form.control} name="tags" render={({ field }) => (
                      <FormItem><FormLabel>Tags (comma separated)</FormLabel><FormControl><Input placeholder="ideas, research, draft" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="isPinned" render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-2xl p-4 bg-white dark:bg-white/5 border border-[#E5E7EB] dark:border-white/10">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Pin Note</FormLabel>
                          <p className="text-sm text-gray-400">Keep this note at the top of your list.</p>
                        </div>
                        <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                      </FormItem>
                    )} />
                  </div>
                  <div className="pt-4">
                    <motion.button
                      whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      className="w-full bg-[#111111] text-white rounded-xl py-2.5 text-[13px] font-semibold disabled:opacity-50"
                      disabled={createNote.isPending || updateNote.isPending}
                    >
                      {editingNote ? "Save Changes" : "Create Note"}
                    </motion.button>
                  </div>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>

        {isLoading ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 rounded-2xl animate-pulse break-inside-avoid" style={{ background: isDark ? "rgba(255,255,255,0.05)" : "#F3F4F6", border: cardBorder }} />
            ))}
          </div>
        ) : !notes || notes.length === 0 ? (
          <EmptyState icon={FileText} title="No notes yet" description="Capture your ideas, meeting summaries, and important information." action="Create Note" onAction={() => setOpen(true)} />
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {notes.sort((a, b) => (b.isPinned === a.isPinned ? 0 : b.isPinned ? 1 : -1)).map(note => (
              <motion.div
                key={note.id}
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
                className="rounded-2xl p-6 relative group break-inside-avoid transition-colors"
                style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
              >
                <div className="flex justify-between items-start mb-3 gap-2">
                  <h3 className="font-bold text-[15px] leading-tight pr-8 text-[#111] dark:text-white">{note.title}</h3>
                  <div
                    className="absolute top-4 right-4 flex gap-1 rounded-xl p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                    style={{ background: cardBg, border: cardBorder, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}
                  >
                    <button
                      onClick={() => handlePin(note.id, note.isPinned)}
                      className={`p-1.5 rounded-lg transition-colors ${note.isPinned ? 'text-[#111] dark:text-white' : 'text-gray-400'}`}
                      onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.08)" : "#F9FAFB")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => openEdit(note)}
                      className="p-1.5 rounded-lg text-gray-400 transition-colors"
                      onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.08)" : "#F9FAFB")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="p-1.5 rounded-lg text-red-500 transition-colors"
                      onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(239,68,68,0.15)" : "#FEF2F2")}
                      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {note.isPinned && <Pin className="w-4 h-4 text-gray-400 absolute top-6 right-6 fill-current group-hover:opacity-0 transition-opacity" />}
                </div>

                <div className="text-[13px] mb-5 line-clamp-6 whitespace-pre-wrap leading-relaxed text-gray-400">
                  {note.content}
                </div>

                <div className="flex items-center justify-between mt-auto pt-4" style={{ borderTop: dividerBorder }}>
                  <div className="flex flex-wrap gap-1.5">
                    {note.tags?.slice(0, 3).map((tag, i) => (
                      <span key={i} className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-gray-400" style={{ background: tagBg, border: `1px solid ${tagBorder}` }}>
                        {tag}
                      </span>
                    ))}
                    {note.tags && note.tags.length > 3 && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md text-gray-400" style={{ background: tagBg, border: `1px solid ${tagBorder}` }}>
                        +{note.tags.length - 3}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-medium shrink-0 text-gray-400">
                    {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
