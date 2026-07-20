import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotes, useCreateNote, useUpdateNote, useDeleteNote } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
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

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().optional(),
  tags: z.string().optional(),
  isPinned: z.boolean().default(false),
});

export default function Notes() {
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
    if (!open) {
      form.reset({ title: "", content: "", tags: "", isPinned: false });
      setEditingNote(null);
    }
  }, [open, form]);

  const openEdit = (note: any) => {
    setEditingNote(note);
    form.reset({ 
      title: note.title, 
      content: note.content || "", 
      tags: note.tags?.join(", ") || "", 
      isPinned: note.isPinned 
    });
    setOpen(true);
  };

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const payload = {
      ...data,
      tags: data.tags ? data.tags.split(",").map(t => t.trim()).filter(Boolean) : []
    };

    if (editingNote) {
      updateNote.mutate({ id: editingNote.id, data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
          setOpen(false);
        }
      });
    } else {
      createNote.mutate({ data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
          setOpen(false);
        }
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
      deleteNote.mutate({ id }, {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() })
      });
    }
  };

  return (
    <DashboardLayout title="Notes">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex-1" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> New Note</Button>
          </SheetTrigger>
          <SheetContent className="sm:max-w-md overflow-y-auto">
            <SheetHeader className="mb-6">
              <SheetTitle>{editingNote ? "Edit Note" : "Create Note"}</SheetTitle>
            </SheetHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormControl><Input placeholder="Note Title" className="text-lg font-bold py-6 border-0 shadow-none px-0 rounded-none border-b border-[#EAEAEA] focus-visible:ring-0 focus-visible:border-primary" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="content" render={({ field }) => (
                  <FormItem><FormControl><Textarea placeholder="Start writing..." className="min-h-[300px] resize-none border-0 shadow-none px-0 focus-visible:ring-0" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="border-t border-[#EAEAEA] pt-5 space-y-5">
                  <FormField control={form.control} name="tags" render={({ field }) => (
                    <FormItem><FormLabel>Tags (comma separated)</FormLabel><FormControl><Input placeholder="ideas, research, draft" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="isPinned" render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border border-[#EAEAEA] p-4 shadow-sm bg-white">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Pin Note</FormLabel>
                        <p className="text-sm text-muted-foreground">Keep this note at the top of your list.</p>
                      </div>
                      <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                    </FormItem>
                  )} />
                </div>
                <div className="pt-4">
                  <Button type="submit" className="w-full" disabled={createNote.isPending || updateNote.isPending}>
                    {editingNote ? "Save Changes" : "Create Note"}
                  </Button>
                </div>
              </form>
            </Form>
          </SheetContent>
        </Sheet>
      </div>

      {isLoading ? (
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {[1,2,3].map(i => <div key={i} className="h-48 bg-white border border-[#EAEAEA] rounded-xl shadow-sm animate-pulse break-inside-avoid" />)}
        </div>
      ) : !notes || notes.length === 0 ? (
        <EmptyState 
          icon={FileText} 
          title="No notes yet" 
          description="Capture your ideas, meeting summaries, and important information." 
          action="Create Note" 
          onAction={() => setOpen(true)}
        />
      ) : (
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {notes.sort((a,b) => (b.isPinned === a.isPinned ? 0 : b.isPinned ? 1 : -1)).map(note => (
            <div key={note.id} className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-6 relative group hover:border-primary/30 transition-colors break-inside-avoid">
              <div className="flex justify-between items-start mb-3 gap-2">
                <h3 className="font-bold text-lg leading-tight text-foreground pr-8">{note.title}</h3>
                <div className="absolute top-4 right-4 flex gap-1 bg-white shadow-sm border border-[#EAEAEA] rounded-lg p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <button onClick={() => handlePin(note.id, note.isPinned)} className={`p-1.5 rounded-md hover:bg-secondary ${note.isPinned ? 'text-primary' : 'text-muted-foreground'}`}>
                    <Pin className={`w-3.5 h-3.5 ${note.isPinned ? 'fill-current' : ''}`} />
                  </button>
                  <button onClick={() => openEdit(note)} className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground">
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(note.id)} className="p-1.5 rounded-md hover:bg-red-50 text-red-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {note.isPinned && <Pin className="w-4 h-4 text-primary absolute top-6 right-6 fill-current group-hover:opacity-0 transition-opacity" />}
              </div>
              
              <div className="text-sm text-muted-foreground mb-5 line-clamp-6 whitespace-pre-wrap leading-relaxed">
                {note.content}
              </div>
              
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#EAEAEA]">
                <div className="flex flex-wrap gap-1.5">
                  {note.tags?.slice(0, 3).map((tag, i) => (
                    <span key={i} className="text-[10px] font-semibold tracking-wider uppercase bg-[#F7F7F7] text-muted-foreground px-2 py-0.5 rounded-md border border-[#EAEAEA]">
                      {tag}
                    </span>
                  ))}
                  {note.tags && note.tags.length > 3 && (
                    <span className="text-[10px] font-semibold tracking-wider uppercase bg-[#F7F7F7] text-muted-foreground px-2 py-0.5 rounded-md border border-[#EAEAEA]">
                      +{note.tags.length - 3}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium text-muted-foreground/60 shrink-0">
                  {new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
