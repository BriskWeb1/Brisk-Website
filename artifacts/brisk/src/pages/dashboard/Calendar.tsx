import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListEvents, useCreateEvent } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, Clock, Calendar as CalendarIcon, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { Calendar as CalendarPicker } from "@/components/ui/calendar";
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

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function BigCalendar({ selected, onSelect, events }: {
  selected: Date;
  onSelect: (d: Date) => void;
  events: any[];
}) {
  const [viewDate, setViewDate] = useState(new Date(selected.getFullYear(), selected.getMonth(), 1));

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells: { date: Date; current: boolean }[] = [];
  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ date: new Date(year, month - 1, daysInPrev - i), current: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), current: true });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: new Date(year, month + 1, cells.length - daysInMonth - firstDay + 1), current: false });
  }

  const today = new Date();
  const isSameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

  const hasEvent = (date: Date) =>
    events.some(e => isSameDay(new Date(e.startDate), date));

  return (
    <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-[#F3F4F6]">
        <h2 className="text-[15px] font-extrabold text-[#111]" style={{ letterSpacing: "-0.3px" }}>
          {MONTHS[month]} {year}
        </h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F7F7F7] text-gray-400 hover:text-[#111] transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F7F7F7] text-gray-400 hover:text-[#111] transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 px-4 pt-3 pb-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[11px] font-bold text-gray-400 uppercase tracking-wider py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 px-4 pb-4 gap-y-1">
        {cells.map(({ date, current }, i) => {
          const isToday = isSameDay(date, today);
          const isSelected = isSameDay(date, selected);
          const dot = current && hasEvent(date);

          return (
            <button
              key={i}
              onClick={() => { onSelect(date); if (!current) setViewDate(new Date(date.getFullYear(), date.getMonth(), 1)); }}
              className={`
                relative flex flex-col items-center justify-center h-10 w-full rounded-xl text-[13px] font-medium transition-all
                ${isSelected
                  ? "bg-[#111] text-white font-bold"
                  : isToday
                    ? "bg-[#F3F4F6] text-[#111] font-bold"
                    : current
                      ? "text-[#374151] hover:bg-[#F7F7F7]"
                      : "text-gray-300 hover:bg-[#F7F7F7]"
                }
              `}
            >
              {date.getDate()}
              {dot && (
                <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${isSelected ? "bg-white/60" : "bg-[#111]"}`} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Calendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { data: events = [], isLoading } = useListEvents();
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

  const isSameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

  const dayEvents = (events as any[]).filter(e => isSameDay(new Date(e.startDate), selectedDate))
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  return (
    <DashboardLayout title="Calendar">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

        {/* Page header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Schedule</p>
            <h1 className="text-xl font-extrabold tracking-tight text-[#111]" style={{ letterSpacing: "-0.4px" }}>Calendar</h1>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <motion.button
                whileHover={{ y: -1, boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 bg-[#111] text-white rounded-xl px-4 py-2.5 font-semibold text-[13px]"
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

        {/* Main grid: calendar left, events right */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">

          {/* Calendar — takes 3/5 on xl */}
          <div className="xl:col-span-3">
            <BigCalendar
              selected={selectedDate}
              onSelect={setSelectedDate}
              events={events as any[]}
            />
          </div>

          {/* Events panel — takes 2/5 on xl */}
          <div className="xl:col-span-2 space-y-3">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_1px_3px_rgba(0,0,0,0.05)] overflow-hidden">
              {/* Events header */}
              <div className="px-5 py-4 border-b border-[#F3F4F6]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Selected day</p>
                    <h3 className="text-[14px] font-extrabold text-[#111]" style={{ letterSpacing: "-0.2px" }}>
                      {selectedDate.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-gray-400 bg-[#F7F7F7] border border-[#E5E7EB] rounded-full px-2.5 py-1">
                    {dayEvents.length} event{dayEvents.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {/* Events list */}
              <div className="p-4 space-y-3 max-h-[480px] overflow-y-auto">
                {isLoading ? (
                  <>
                    <div className="h-20 bg-[#F7F7F7] rounded-xl animate-pulse" />
                    <div className="h-20 bg-[#F7F7F7] rounded-xl animate-pulse" />
                  </>
                ) : dayEvents.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-12 h-12 bg-[#F7F7F7] rounded-xl flex items-center justify-center mx-auto mb-3 border border-[#E5E7EB]">
                      <CalendarIcon className="w-6 h-6 text-gray-300" />
                    </div>
                    <p className="text-[13px] font-semibold text-[#111] mb-1">No events</p>
                    <p className="text-[12px] text-gray-400">Nothing scheduled for this day.</p>
                  </div>
                ) : (
                  dayEvents.map(e => (
                    <motion.div
                      key={e.id}
                      whileHover={{ y: -1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      className="flex gap-3 p-4 rounded-xl border border-[#E5E7EB] bg-[#FAFAFA]"
                    >
                      <div className="w-[3px] rounded-full shrink-0 self-stretch bg-[#111]" />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-[#111] mb-1 truncate">{e.title}</p>
                        {e.description && (
                          <p className="text-[12px] text-gray-400 mb-2 line-clamp-2">{e.description}</p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-600 bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-lg">
                            <Clock className="w-3 h-3 text-gray-400" />
                            {new Date(e.startDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            {" – "}
                            {new Date(e.endDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                          {e.location && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-400 bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-lg">
                              <MapPin className="w-3 h-3" />
                              {e.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </DashboardLayout>
  );
}
