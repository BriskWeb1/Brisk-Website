import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListMeetings, useCreateMeeting } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Video, Calendar as CalendarIcon, Clock, Users } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListMeetingsQueryKey } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  scheduledAt: z.string(),
  duration: z.coerce.number().min(15),
  meetingUrl: z.string().optional(),
});

export default function Meetings() {
  const { data: meetings, isLoading } = useListMeetings();
  const createMeeting = useCreateMeeting();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", scheduledAt: "", duration: 30, meetingUrl: "" }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    // format datetime string to ISO
    const dateObj = new Date(data.scheduledAt);
    createMeeting.mutate({ data: { ...data, scheduledAt: dateObj.toISOString() } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMeetingsQueryKey() });
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Meetings</h1>
          <p className="text-muted-foreground">Schedule and manage team syncs and client calls.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full"><Plus className="w-4 h-4 mr-2" /> Schedule Meeting</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Meeting</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="scheduledAt" render={({ field }) => (
                    <FormItem><FormLabel>Date & Time</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="duration" render={({ field }) => (
                    <FormItem><FormLabel>Duration (mins)</FormLabel><FormControl><Input type="number" {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="meetingUrl" render={({ field }) => (
                  <FormItem><FormLabel>Meeting Link</FormLabel><FormControl><Input placeholder="https://zoom.us/j/..." {...field} /></FormControl></FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createMeeting.isPending}>Schedule</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {meetings?.map((m) => (
          <Card key={m.id} className="hover:border-primary/20 transition-colors">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-semibold text-lg">{m.title}</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${m.status === 'scheduled' ? 'bg-primary/10 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                  {m.status}
                </span>
              </div>
              <div className="space-y-2 mb-6">
                <div className="flex items-center text-sm text-muted-foreground gap-2">
                  <CalendarIcon className="w-4 h-4" />
                  <span>{new Date(m.scheduledAt).toLocaleDateString()} at {new Date(m.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{m.duration} minutes</span>
                </div>
                {m.participants?.length > 0 && (
                  <div className="flex items-center text-sm text-muted-foreground gap-2">
                    <Users className="w-4 h-4" />
                    <span>{m.participants.length} participants</span>
                  </div>
                )}
              </div>
              {m.meetingUrl && m.status === 'scheduled' && (
                <a href={m.meetingUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center w-full h-10 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors">
                  <Video className="w-4 h-4 mr-2" /> Join Meeting
                </a>
              )}
            </CardContent>
          </Card>
        ))}
        {(!meetings || meetings.length === 0) && !isLoading && (
          <div className="col-span-1 lg:col-span-2 text-center py-16 bg-card border border-border rounded-xl">
            <Video className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No upcoming meetings</h3>
            <p className="text-muted-foreground">Your schedule is clear.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
