import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListMeetings, useCreateMeeting } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, Video, Calendar as CalendarIcon, Clock, Users, ArrowUpRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListMeetingsQueryKey } from "@workspace/api-client-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  scheduledAt: z.string().min(1, "Date and time required"),
  duration: z.coerce.number().min(15, "Duration must be at least 15 mins"),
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

  useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    const dateObj = new Date(data.scheduledAt);
    createMeeting.mutate({ data: { ...data, scheduledAt: dateObj.toISOString() } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMeetingsQueryKey() });
        setOpen(false);
      }
    });
  };

  const upcomingMeetings = meetings?.filter(m => new Date(m.scheduledAt) >= new Date()).sort((a,b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()) || [];
  const pastMeetings = meetings?.filter(m => new Date(m.scheduledAt) < new Date()).sort((a,b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()) || [];

  return (
    <DashboardLayout title="Meetings">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex-1" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Schedule Meeting</Button>
          </SheetTrigger>
          <SheetContent className="sm:max-w-md overflow-y-auto">
            <SheetHeader className="mb-6">
              <SheetTitle>Schedule New Meeting</SheetTitle>
            </SheetHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem><FormLabel>Meeting Title</FormLabel><FormControl><Input placeholder="E.g. Client Discovery Call" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="scheduledAt" render={({ field }) => (
                    <FormItem><FormLabel>Date & Time</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="duration" render={({ field }) => (
                    <FormItem><FormLabel>Duration (mins)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="meetingUrl" render={({ field }) => (
                  <FormItem><FormLabel>Meeting Link (Optional)</FormLabel><FormControl><Input placeholder="https://zoom.us/j/..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="pt-4">
                  <Button type="submit" className="w-full" disabled={createMeeting.isPending}>Schedule</Button>
                </div>
              </form>
            </Form>
          </SheetContent>
        </Sheet>
      </div>

      <Tabs defaultValue="upcoming" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="past">Past</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming" className="mt-0">
          {isLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[1,2].map(i => <div key={i} className="h-48 bg-white border border-[#EAEAEA] rounded-xl shadow-sm animate-pulse" />)}
            </div>
          ) : upcomingMeetings.length === 0 ? (
            <EmptyState 
              icon={Video} 
              title="No upcoming meetings" 
              description="Your schedule is clear. Schedule a meeting to connect with your team or clients." 
              action="Schedule Meeting" 
              onAction={() => setOpen(true)} 
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {upcomingMeetings.map(m => (
                <div key={m.id} className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-6 hover:border-primary/30 transition-colors flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4 gap-2">
                    <h3 className="font-bold text-lg leading-tight line-clamp-2">{m.title}</h3>
                    <StatusBadge value={m.status || 'scheduled'} />
                  </div>
                  
                  <div className="space-y-3 mb-6 flex-1">
                    <div className="flex items-center text-sm font-medium text-foreground gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center shrink-0">
                        <CalendarIcon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <span>{new Date(m.scheduledAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {new Date(m.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex items-center text-sm font-medium text-foreground gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <span>{m.duration} minutes</span>
                    </div>
                    {m.participants && m.participants.length > 0 && (
                      <div className="flex items-center text-sm font-medium text-foreground gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center shrink-0">
                          <Users className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <span>{m.participants.length} participants</span>
                      </div>
                    )}
                  </div>

                  {m.meetingUrl ? (
                    <a href={m.meetingUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center w-full h-10 bg-primary text-white rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors">
                      <Video className="w-4 h-4 mr-2" /> Join Meeting <ArrowUpRight className="w-4 h-4 ml-1 opacity-70" />
                    </a>
                  ) : (
                    <div className="flex items-center justify-center w-full h-10 bg-[#F7F7F7] text-muted-foreground rounded-lg text-sm font-semibold border border-[#EAEAEA]">
                      No Link Provided
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="past" className="mt-0">
          {pastMeetings.length === 0 ? (
            <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-12 text-center">
              <p className="text-muted-foreground">No past meetings recorded.</p>
            </div>
          ) : (
            <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl overflow-hidden">
              <div className="divide-y divide-[#EAEAEA]">
                {pastMeetings.map(m => (
                  <div key={m.id} className="p-5 flex items-center justify-between hover:bg-secondary/20 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#F7F7F7] border border-[#EAEAEA] flex items-center justify-center shrink-0 text-muted-foreground">
                        <Video className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-base mb-0.5">{m.title}</h4>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                          <span>{new Date(m.scheduledAt).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{m.duration} mins</span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge value={m.status || 'completed'} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}
