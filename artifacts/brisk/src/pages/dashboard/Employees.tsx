import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListEmployees, useCreateEmployee } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Mail, Phone, Building } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQueryClient } from "@tanstack/react-query";
import { getListEmployeesQueryKey } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  name: z.string().min(1, "Name required"),
  email: z.string().email(),
  role: z.string().min(1),
  department: z.string().optional(),
  phone: z.string().optional(),
  status: z.enum(["active", "inactive", "on_leave"]),
});

export default function Employees() {
  const { data: employees, isLoading } = useListEmployees();
  const createEmployee = useCreateEmployee();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", role: "", department: "", phone: "", status: "active" }
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createEmployee.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEmployeesQueryKey() });
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employees</h1>
          <p className="text-muted-foreground">Manage your team members and directory.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full"><Plus className="w-4 h-4 mr-2" /> Add Employee</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Employee</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl></FormItem>
                )} />
                <div className="grid grid-cols-2 gap-4">
                  <FormField control={form.control} name="role" render={({ field }) => (
                    <FormItem><FormLabel>Role</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                  <FormField control={form.control} name="department" render={({ field }) => (
                    <FormItem><FormLabel>Department</FormLabel><FormControl><Input {...field} /></FormControl></FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="on_leave">On Leave</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )} />
                <Button type="submit" className="w-full" disabled={createEmployee.isPending}>Add Employee</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {employees?.map((emp) => (
          <Card key={emp.id} className="overflow-hidden hover:border-primary/20 transition-colors">
            <CardContent className="p-6 text-center relative">
              <span className={`absolute top-4 right-4 w-2.5 h-2.5 rounded-full ${emp.status === 'active' ? 'bg-success' : emp.status === 'on_leave' ? 'bg-warning' : 'bg-muted'}`} />
              <Avatar className="w-20 h-20 mx-auto mb-4 border-2 border-background shadow-sm">
                <AvatarImage src={emp.avatarUrl || ''} />
                <AvatarFallback className="bg-secondary text-lg text-secondary-foreground">{emp.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <h3 className="font-semibold text-lg">{emp.name}</h3>
              <p className="text-sm text-primary font-medium mb-1">{emp.role}</p>
              <p className="text-xs text-muted-foreground mb-4">{emp.department || 'No department'}</p>
              
              <div className="flex justify-center gap-2 mt-4 pt-4 border-t border-border">
                <a href={`mailto:${emp.email}`} className="p-2 bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 rounded-full transition-colors">
                  <Mail className="w-4 h-4" />
                </a>
                {emp.phone && (
                  <a href={`tel:${emp.phone}`} className="p-2 bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 rounded-full transition-colors">
                    <Phone className="w-4 h-4" />
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
}
