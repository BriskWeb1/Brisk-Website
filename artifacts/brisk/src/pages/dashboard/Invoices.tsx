import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useListInvoices } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { FileSpreadsheet, Download } from "lucide-react";

export default function Invoices() {
  const { data: invoices, isLoading } = useListInvoices();

  return (
    <DashboardLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">Manage your billing and get paid faster.</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center animate-pulse">Loading invoices...</div>
        ) : invoices?.length === 0 ? (
          <div className="text-center py-16">
            <FileSpreadsheet className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No invoices</h3>
            <p className="text-muted-foreground">Create your first invoice to get paid.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-secondary/50 text-muted-foreground text-xs uppercase font-medium">
                <tr>
                  <th className="px-6 py-4">Invoice</th>
                  <th className="px-6 py-4">Client</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Date Issued</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoices?.map(inv => (
                  <tr key={inv.id} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-6 py-4 font-medium">{inv.invoiceNumber}</td>
                    <td className="px-6 py-4">{inv.clientName || 'N/A'}</td>
                    <td className="px-6 py-4 font-medium">${inv.amount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-muted-foreground">{new Date(inv.issuedDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize 
                        ${inv.status === 'paid' ? 'bg-success/10 text-success' : 
                          inv.status === 'overdue' ? 'bg-destructive/10 text-destructive' : 
                          inv.status === 'sent' ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-md hover:bg-secondary">
                        <Download className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
