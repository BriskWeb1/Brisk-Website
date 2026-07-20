import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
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

  const upcomingMeetings = meetings?.filter(m => new Date(m.scheduledAt) >= new Date()).sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()) || [];
  const pastMeetings = meetings?.filter(m => new Date(m.scheduledAt) < new Date()).sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()) || [];

  return (
    <DashboardLayout title="Meetings">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Collaboration</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Meetings</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
              >
                <Plus className="w-4 h-4" /> Schedule Meeting
              </motion.button>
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
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {[1, 2].map(i => <div key={i} className="h-48 bg-white rounded-2xl animate-pulse border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]" />)}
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
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {upcomingMeetings.map(m => (
                  <motion.div
                    key={m.id}
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-5 flex flex-col"
                  >
                    <div className="flex items-center justify-between mb-4 gap-2">
                      <div className="flex items-center justify-between px-0 py-0 w-full border-b border-[#F3F4F6] pb-4">
                        <h3 className="text-[13px] font-bold text-[#111] leading-snug line-clamp-2 flex-1 mr-2">{m.title}</h3>
                        <StatusBadge value={m.status || 'scheduled'} />
                      </div>
                    </div>

                    <div className="space-y-2.5 mb-5 flex-1">
                      <div className="flex items-center text-[13px] font-medium text-gray-700 gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                          <CalendarIcon className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                        <span>{new Date(m.scheduledAt).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} at {new Date(m.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div className="flex items-center text-[13px] font-medium text-gray-700 gap-3">
                        <div className="w-7 h-7 rounded-lg bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                        </div>
                        <span>{m.duration} minutes</span>
                      </div>
                      {m.participants && m.participants.length > 0 && (
                        <div className="flex items-center text-[13px] font-medium text-gray-700 gap-3">
                          <div className="w-7 h-7 rounded-lg bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                            <Users className="w-3.5 h-3.5 text-gray-400" />
                          </div>
                          <span>{m.participants.length} participants</span>
                        </div>
                      )}
                    </div>

                    {m.meetingUrl ? (
                      <motion.a
                        href={m.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                        whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center justify-center w-full h-9 rounded-xl text-[13px] font-bold bg-[#111111] text-white transition-colors"
                      >
                        <Video className="w-3.5 h-3.5 mr-2" /> Join Meeting <ArrowUpRight className="w-3.5 h-3.5 ml-1 opacity-70" />
                      </motion.a>
                    ) : (
                      <div className="flex items-center justify-center w-full h-9 rounded-xl text-[13px] font-semibold bg-[#FAFAFA] text-gray-400 border border-[#E5E7EB]">
                        No Link Provided
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="past" className="mt-0">
            {pastMeetings.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-12 text-center">
                <p className="text-[13px] text-gray-400">No past meetings recorded.</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl overflow-hidden border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
                {pastMeetings.map(m => (
                  <div key={m.id} className="px-5 py-4 flex items-center justify-between hover:bg-[#FAFAFA] transition-colors border-b border-[#F3F4F6]">
                    <div className="flex items-center gap-4">
                      <div className="w-9 h-9 rounded-xl bg-[#FAFAFA] border border-[#E5E7EB] flex items-center justify-center shrink-0">
                        <Video className="w-4 h-4 text-gray-400" />
                      </div>
                      <div>
                        <h4 className="text-[13px] font-semibold text-[#111] mb-0.5">{m.title}</h4>
                        <div className="flex items-center gap-2.5 text-[11px] font-medium text-gray-400">
                          <span>{new Date(m.scheduledAt).toLocaleDateString()}</span>
                          <span>·</span>
                          <span>{m.duration} mins</span>
                        </div>
                      </div>
                    </div>
                    <StatusBadge value={m.status || 'completed'} />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </motion.div>
    </DashboardLayout>
  );
}
