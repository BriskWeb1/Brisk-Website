import React, { useState, useEffect } from "react";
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
  }).sort((a,b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()) || [];

  return (
    <DashboardLayout title="Calendar">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex-1" />
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Add Event</Button>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 xl:col-span-3">
          <div className="bg-white border border-[#EAEAEA] shadow-sm p-4 rounded-xl flex justify-center">
            <style dangerouslySetInnerHTML={{ __html: `
              .rdp { --rdp-cell-size: 40px; --rdp-accent-color: #111111; --rdp-background-color: #F7F7F7; margin: 0; }
              .rdp-day_selected, .rdp-day_selected:focus-visible, .rdp-day_selected:hover { background-color: #111111; color: white; font-weight: bold; }
              .rdp-button:hover:not([disabled]):not(.rdp-day_selected) { background-color: #F7F7F7; }
              .rdp-day_today:not(.rdp-day_selected) { font-weight: bold; color: #111111; }
            ` }} />
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={(d) => d && setSelectedDate(d)}
            />
          </div>
        </div>

        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          <h2 className="text-xl font-bold text-foreground border-b border-[#EAEAEA] pb-4 mb-6">
            {selectedDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </h2>
          
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-24 bg-white border border-[#EAEAEA] rounded-xl shadow-sm animate-pulse" />
              <div className="h-24 bg-white border border-[#EAEAEA] rounded-xl shadow-sm animate-pulse" />
            </div>
          ) : dayEvents.length === 0 ? (
            <div className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-16 text-center">
              <div className="w-16 h-16 bg-[#F7F7F7] rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1">No events scheduled</h3>
              <p className="text-muted-foreground">Enjoy your free time, or schedule something new.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {dayEvents.map(e => (
                <div key={e.id} className="bg-white border border-[#EAEAEA] shadow-sm rounded-xl p-5 flex gap-5 hover:border-primary/30 transition-colors">
                  <div className="w-1.5 rounded-full bg-primary shrink-0 self-stretch" />
                  <div className="flex-1">
                    <h4 className="font-bold text-lg mb-2">{e.title}</h4>
                    {e.description && <p className="text-sm text-muted-foreground mb-4">{e.description}</p>}
                    <div className="flex flex-wrap gap-4 text-sm font-medium">
                      <div className="flex items-center gap-1.5 text-foreground bg-[#F7F7F7] px-2.5 py-1 rounded-md border border-[#EAEAEA]">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        {new Date(e.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(e.endDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {e.location && (
                        <div className="flex items-center gap-1.5 text-muted-foreground bg-[#F7F7F7] px-2.5 py-1 rounded-md border border-[#EAEAEA]">
                          <MapPin className="w-4 h-4" />
                          {e.location}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
