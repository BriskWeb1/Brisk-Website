import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListNotes, useCreateNote, useUpdateNote, useDeleteNote } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Pin, Trash2, Edit2, Search } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListNotesQueryKey } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().optional(),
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
    defaultValues: { title: "", content: "" }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    if (editingNote) {
      updateNote.mutate({ id: editingNote.id, data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
          setOpen(false);
          setEditingNote(null);
          form.reset();
        }
      });
    } else {
      createNote.mutate({ data }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListNotesQueryKey() });
          setOpen(false);
          form.reset();
        }
      });
    }
  };

  const openEdit = (note: any) => {
    setEditingNote(note);
    form.reset({ title: note.title, content: note.content || "" });
    setOpen(true);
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
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
          <p className="text-muted-foreground">Capture ideas and important information.</p>
        </div>
        <Dialog open={open} onOpenChange={(val) => {
          if (!val) { setEditingNote(null); form.reset({ title: "", content: "" }); }
          setOpen(val);
        }}>
          <DialogTrigger asChild>
            <Button className="rounded-full"><Plus className="w-4 h-4 mr-2" /> New Note</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingNote ? "Edit Note" : "Create Note"}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormControl><Input placeholder="Title" {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="content" render={({ field }) => (
                  <FormItem><FormControl><Textarea placeholder="Content..." className="min-h-[200px]" {...field} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createNote.isPending || updateNote.isPending}>
                  Save Note
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {notes?.sort((a,b) => (b.isPinned === a.isPinned ? 0 : b.isPinned ? 1 : -1)).map(note => (
          <Card key={note.id} className="relative group hover:border-primary/20 transition-colors">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold text-lg line-clamp-1 pr-8">{note.title}</h3>
                <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handlePin(note.id, note.isPinned)} className={`p-1.5 rounded-md hover:bg-secondary ${note.isPinned ? 'text-primary' : 'text-muted-foreground'}`}>
                    <Pin className="w-4 h-4" />
                  </button>
                  <button onClick={() => openEdit(note)} className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(note.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                {note.isPinned && <Pin className="w-4 h-4 text-primary absolute top-5 right-5 group-hover:opacity-0 transition-opacity" />}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">{note.content}</p>
              <div className="mt-4 pt-4 border-t border-border/50 text-xs text-muted-foreground">
                {new Date(note.updatedAt).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
