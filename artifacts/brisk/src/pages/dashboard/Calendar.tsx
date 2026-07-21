import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListEvents, useCreateEvent } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Plus, Clock, Calendar as CalendarIcon, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { getListEventsQueryKey } from "@workspace/api-client-react";
import { useTheme } from "@/lib/theme";

const formSchema = z.object({
  title: z.string().min(1, "Title required"),
  description: z.string().optional(),
  startDate: z.string().min(1, "Start date required"),
  endDate: z.string().min(1, "End date required"),
  location: z.string().optional(),
});

const MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function BigCalendar({ selected, onSelect, events, isDark }: {
  selected: Date;
  onSelect: (d: Date) => void;
  events: any[];
  isDark: boolean;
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

  // Color tokens
  const cardBg = isDark ? "#161616" : "#fff";
  const cardBorder = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB";
  const dividerBorder = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6";
  const headingColor = isDark ? "#F9FAFB" : "#111";
  const navHoverBg = isDark ? "rgba(255,255,255,0.07)" : "#F7F7F7";
  const navHoverColor = isDark ? "#F9FAFB" : "#111";
  const todayBg = isDark ? "rgba(255,255,255,0.10)" : "#F3F4F6";
  const todayColor = isDark ? "#F9FAFB" : "#111";
  const currentDayColor = isDark ? "#D1D5DB" : "#374151";
  const currentDayHoverBg = isDark ? "rgba(255,255,255,0.06)" : "#F7F7F7";
  const prevNextColor = isDark ? "rgba(255,255,255,0.20)" : "#D1D5DB";
  const eventDotColor = isDark ? "#E5E7EB" : "#111";

  return (
    <div className="rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]" style={{ background: cardBg, border: cardBorder }}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: dividerBorder }}>
        <h2 className="text-[15px] font-extrabold" style={{ letterSpacing: "-0.3px", color: headingColor }}>
          {MONTHS[month]} {year}
        </h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setViewDate(new Date(year, month - 1, 1))}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 transition-colors"
            style={{ color: "#9CA3AF" }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = navHoverBg; (e.currentTarget as HTMLButtonElement).style.color = navHoverColor; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "#9CA3AF"; }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewDate(new Date(year, month + 1, 1))}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 transition-colors"
            style={{ color: "#9CA3AF" }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = navHoverBg; (e.currentTarget as HTMLButtonElement).style.color = navHoverColor; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "#9CA3AF"; }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 px-4 pt-4 pb-1">
        {DAYS.map(d => (
          <div key={d} className="text-center text-[11px] font-bold uppercase tracking-wider py-1 text-gray-400">{d}</div>
        ))}
      </div>

      {/* Date grid */}
      <div className="grid grid-cols-7 px-4 pb-5 gap-y-1">
        {cells.map(({ date, current }, i) => {
          const isToday = isSameDay(date, today);
          const isSelected = isSameDay(date, selected);
          const dot = current && hasEvent(date);

          let bg = "transparent";
          let color = current ? currentDayColor : prevNextColor;
          let fontWeight: any = "500";

          if (isSelected) { bg = isDark ? "#F9FAFB" : "#111"; color = isDark ? "#111" : "#fff"; fontWeight = "700"; }
          else if (isToday) { bg = todayBg; color = todayColor; fontWeight = "700"; }

          return (
            <button
              key={i}
              onClick={() => { onSelect(date); if (!current) setViewDate(new Date(date.getFullYear(), date.getMonth(), 1)); }}
              className="relative flex flex-col items-center justify-center h-10 w-full rounded-xl text-[13px] transition-all"
              style={{ background: bg, color, fontWeight }}
              onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = currentDayHoverBg; }}
              onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = isToday ? todayBg : "transparent"; }}
            >
              {date.getDate()}
              {dot && (
                <span
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                  style={{ background: isSelected ? (isDark ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.6)") : eventDotColor }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Calendar() {
  const { isDark } = useTheme();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { data: events = [], isLoading } = useListEvents();
  const createEvent = useCreateEvent();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", description: "", startDate: "", endDate: "", location: "" }
  });

  useEffect(() => { if (!open) form.reset(); }, [open, form]);

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createEvent.mutate({ data: {
      ...data,
      startDate: new Date(data.startDate).toISOString(),
      endDate: new Date(data.endDate).toISOString(),
      allDay: false,
      isRecurring: false
    } }, {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() }); setOpen(false); }
    });
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();

  const dayEvents = (events as any[])
    .filter(e => isSameDay(new Date(e.startDate), selectedDate))
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

  // Color tokens
  const cardBg = isDark ? "#161616" : "#fff";
  const cardBorder = isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid #E5E7EB";
  const dividerBorder = isDark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #F3F4F6";
  const headingColor = isDark ? "#F9FAFB" : "#111";
  const pillBg = isDark ? "rgba(255,255,255,0.07)" : "#F7F7F7";
  const pillBorder = isDark ? "rgba(255,255,255,0.08)" : "#E5E7EB";
  const eventCardBg = isDark ? "rgba(255,255,255,0.04)" : "#FAFAFA";
  const eventCardBorder = isDark ? "rgba(255,255,255,0.07)" : "#E5E7EB";
  const timeBadgeBg = isDark ? "rgba(255,255,255,0.07)" : "#fff";
  const timeBadgeBorder = isDark ? "rgba(255,255,255,0.08)" : "#E5E7EB";
  const timeBadgeColor = isDark ? "#D1D5DB" : "#4B5563";
  const emptyIconBg = isDark ? "rgba(255,255,255,0.05)" : "#F7F7F7";
  const emptyIconBorder = isDark ? "rgba(255,255,255,0.07)" : "#E5E7EB";
  const skeletonBg = isDark ? "rgba(255,255,255,0.05)" : "#F7F7F7";

  return (
    <DashboardLayout title="Calendar">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>

        {/* Page header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-1">Schedule</p>
            <h1 className="text-xl font-extrabold tracking-tight" style={{ letterSpacing: "-0.4px", color: headingColor }}>Calendar</h1>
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
              <SheetHeader className="mb-6"><SheetTitle>Create New Event</SheetTitle></SheetHeader>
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

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">

          {/* Calendar — 3/5 */}
          <div className="xl:col-span-3">
            <BigCalendar
              selected={selectedDate}
              onSelect={setSelectedDate}
              events={events as any[]}
              isDark={isDark}
            />
          </div>

          {/* Events panel — 2/5 */}
          <div className="xl:col-span-2 space-y-3">
            <div className="rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.05)]" style={{ background: cardBg, border: cardBorder }}>
              {/* Events header */}
              <div className="px-5 py-4" style={{ borderBottom: dividerBorder }}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-0.5">Selected day</p>
                    <h3 className="text-[14px] font-extrabold" style={{ letterSpacing: "-0.2px", color: headingColor }}>
                      {selectedDate.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}
                    </h3>
                  </div>
                  <span
                    className="text-[11px] font-bold text-gray-400 rounded-full px-2.5 py-1"
                    style={{ background: pillBg, border: `1px solid ${pillBorder}` }}
                  >
                    {dayEvents.length} event{dayEvents.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>

              {/* Events list */}
              <div className="p-4 space-y-3 max-h-[480px] overflow-y-auto">
                {isLoading ? (
                  <>
                    <div className="h-20 rounded-xl animate-pulse" style={{ background: skeletonBg }} />
                    <div className="h-20 rounded-xl animate-pulse" style={{ background: skeletonBg }} />
                  </>
                ) : dayEvents.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: emptyIconBg, border: `1px solid ${emptyIconBorder}` }}>
                      <CalendarIcon className="w-6 h-6 text-gray-400" />
                    </div>
                    <p className="text-[13px] font-semibold mb-1" style={{ color: headingColor }}>No events</p>
                    <p className="text-[12px] text-gray-400">Nothing scheduled for this day.</p>
                  </div>
                ) : (
                  dayEvents.map(e => (
                    <motion.div
                      key={e.id}
                      whileHover={{ y: -1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      className="flex gap-3 p-4 rounded-xl"
                      style={{ background: eventCardBg, border: `1px solid ${eventCardBorder}` }}
                    >
                      <div className="w-[3px] rounded-full shrink-0 self-stretch" style={{ background: isDark ? "#E5E7EB" : "#111" }} />
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold mb-1 truncate" style={{ color: headingColor }}>{e.title}</p>
                        {e.description && (
                          <p className="text-[12px] text-gray-400 mb-2 line-clamp-2">{e.description}</p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg"
                            style={{ background: timeBadgeBg, border: `1px solid ${timeBadgeBorder}`, color: timeBadgeColor }}
                          >
                            <Clock className="w-3 h-3 text-gray-400" />
                            {new Date(e.startDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            {" – "}
                            {new Date(e.endDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                          {e.location && (
                            <span
                              className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg text-gray-400"
                              style={{ background: timeBadgeBg, border: `1px solid ${timeBadgeBorder}` }}
                            >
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
