import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListEvents, useCreateEvent } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, Clock, Calendar as CalendarIcon, MapPin } from "lucide-react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { getListEventsQueryKey } from "@workspace/api-client-react";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  description: z.string().optional(),
  startDate: z.string().min(1, "Start date required"),
  endDate: z.string().min(1, "End date required"),
  location: z.string().optional(),
});

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { data: events, isLoading } = useListEvents();
  const createEvent = useCreateEvent();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", description: "", startDate: "", endDate: "", location: "" }
  });

  useEffect(() => {
    if (!open) form.reset();
  }, [open, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createEvent.mutate({ data: {
      ...data,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      allDay: false,
      isRecurring: false
    } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
        setOpen(false);
      }
    });
  };

  const dayEvents = events?.filter(e => {
    const d = new Date(e.startDate);
    return d.getDate() === selectedDate.getDate() &&
           d.getMonth() === selectedDate.getMonth() &&
           d.getFullYear() === selectedDate.getFullYear();
  }).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()) || [];

  return (
    <DashboardLayout title="Calendar">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Schedule</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Calendar</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-[#111111] text-white rounded-xl px-4 py-2 font-semibold text-[13px]"
              >
                <Plus className="w-4 h-4" /> Add Event
              </motion.button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-md overflow-y-auto">
              <SheetHeader className="mb-6">
                <SheetTitle>Create New Event</SheetTitle>
              </SheetHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Event Title</FormLabel><FormControl><Input placeholder="E.g. Team Sync" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea placeholder="Details..." className="resize-none" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField control={form.control} name="startDate" render={({ field }) => (
                      <FormItem><FormLabel>Start Time</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="endDate" render={({ field }) => (
                      <FormItem><FormLabel>End Time</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                  </div>
                  <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem><FormLabel>Location / Meeting Link</FormLabel><FormControl><Input placeholder="Room 2A or Zoom URL" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <div className="pt-4">
                    <Button type="submit" className="w-full" disabled={createEvent.isPending}>Add Event</Button>
                  </div>
                </form>
              </Form>
            </SheetContent>
          </Sheet>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-4 flex justify-center"
            >
              <style dangerouslySetInnerHTML={{ __html: `
                .rdp { --rdp-cell-size: 38px; --rdp-accent-color: #111111; --rdp-background-color: #FAFAFA; margin: 0; }
                .rdp-day_selected, .rdp-day_selected:focus-visible, .rdp-day_selected:hover { background-color: #111111; color: white; font-weight: bold; border-radius: 8px; }
                .rdp-button:hover:not([disabled]):not(.rdp-day_selected) { background-color: #FAFAFA; border-radius: 8px; }
                .rdp-day_today:not(.rdp-day_selected) { font-weight: bold; color: #111111; }
                .rdp-caption_label { font-size: 13px; font-weight: 700; color: #111111; }
                .rdp-head_cell { font-size: 10px; font-weight: 700; color: #9CA3AF; text-transform: uppercase; letter-spacing: 0.05em; }
                .rdp-day { font-size: 13px; color: #374151; }
              ` }} />
              <DayPicker
                mode="single"
                selected={selectedDate}
                onSelect={(d) => d && setSelectedDate(d)}
              />
            </motion.div>
          </div>

          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            <div className="flex items-center justify-between pb-4 border-b border-[#F3F4F6]">
              <h2 className="text-[13px] font-bold text-[#111]">
                {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h2>
              <span className="text-[11px] font-semibold text-gray-400">{dayEvents.length} event{dayEvents.length !== 1 ? 's' : ''}</span>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                <div className="h-24 bg-white rounded-2xl animate-pulse border border-[#E5E7EB]" />
                <div className="h-24 bg-white rounded-2xl animate-pulse border border-[#E5E7EB]" />
              </div>
            ) : dayEvents.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-14 text-center">
                <div className="w-14 h-14 bg-[#FAFAFA] rounded-2xl flex items-center justify-center mx-auto mb-4 border border-[#E5E7EB]">
                  <CalendarIcon className="w-7 h-7 text-gray-300" />
                </div>
                <h3 className="text-[13px] font-bold text-[#111] mb-1">No events scheduled</h3>
                <p className="text-[13px] text-gray-400">Enjoy your free time, or schedule something new.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {dayEvents.map(e => (
                  <motion.div
                    key={e.id}
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] p-5 flex gap-5"
                  >
                    <div className="w-1 rounded-full shrink-0 self-stretch bg-[#111111]" />
                    <div className="flex-1">
                      <h4 className="text-[13px] font-bold text-[#111] mb-1.5">{e.title}</h4>
                      {e.description && <p className="text-[13px] text-gray-400 mb-3">{e.description}</p>}
                      <div className="flex flex-wrap gap-3">
                        <div className="flex items-center gap-1.5 text-[12px] font-medium text-gray-700 bg-[#FAFAFA] px-2.5 py-1 rounded-lg border border-[#E5E7EB]">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          {new Date(e.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} – {new Date(e.endDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        {e.location && (
                          <div className="flex items-center gap-1.5 text-[12px] font-medium text-gray-400 bg-[#FAFAFA] px-2.5 py-1 rounded-lg border border-[#E5E7EB]">
                            <MapPin className="w-3.5 h-3.5" />
                            {e.location}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
