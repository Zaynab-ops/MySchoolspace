import { useState, useEffect } from "react";
import { Link } from "wouter";
import { 
  useListInvoices, 
  getListInvoicesQueryKey,
  ListInvoicesStatus
} from "@workspace/api-client-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate } from "@/lib/format";
import { ArrowRight, Eye } from "lucide-react";

export function InvoiceStatusBadge({ status }: { status: "pending" | "partial" | "paid" }) {
  if (status === "paid") {
    return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">Paid</Badge>;
  }
  if (status === "partial") {
    return <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-amber-200">Partial</Badge>;
  }
  return <Badge className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">Pending</Badge>;
}

export default function InvoicesPage() {
  const initialStatus = new URLSearchParams(window.location.search).get("status") ?? "all";
  const [statusFilter, setStatusFilter] = useState<string>(
    ["pending", "partial", "paid"].includes(initialStatus) ? initialStatus : "all"
  );
  
  const { data: invoices, isPending } = useListInvoices({ 
    status: statusFilter === "all" ? undefined : (statusFilter as ListInvoicesStatus)
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
          <p className="text-muted-foreground">Track expected fees and balances across all students.</p>
        </div>
      </div>

      <div className="flex bg-card p-4 rounded-lg border shadow-sm items-center gap-4">
        <div className="text-sm font-medium">Filter:</div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Invoices</SelectItem>
            <SelectItem value="pending">Pending Only</SelectItem>
            <SelectItem value="partial">Partial Only</SelectItem>
            <SelectItem value="paid">Paid Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Fee Structure</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Paid</TableHead>
              <TableHead>Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-[100px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              Array.from({ length: 8 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                </TableRow>
              ))
            ) : invoices?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                  No invoices found.
                </TableCell>
              </TableRow>
            ) : (
              invoices?.map((invoice) => {
                const balance = invoice.amount - invoice.amountPaid;
                return (
                  <TableRow key={invoice.id}>
                    <TableCell>
                      <div className="font-semibold">{invoice.studentName}</div>
                      <div className="text-xs text-muted-foreground">{invoice.admissionNumber} • {invoice.class}</div>
                    </TableCell>
                    <TableCell className="font-medium text-sidebar-ring">{invoice.feeStructureName}</TableCell>
                    <TableCell className="text-sm">{formatDate(invoice.dueDate)}</TableCell>
                    <TableCell>{formatCurrency(invoice.amount)}</TableCell>
                    <TableCell className="text-green-600 font-medium">{formatCurrency(invoice.amountPaid)}</TableCell>
                    <TableCell className={balance > 0 ? "font-bold text-red-600" : "text-muted-foreground"}>
                      {formatCurrency(balance)}
                    </TableCell>
                    <TableCell>
                      <InvoiceStatusBadge status={invoice.status} />
                    </TableCell>
                    <TableCell>
                      <Link href={`/invoices/${invoice.id}`}>
                        <Button variant="ghost" size="sm" className="w-full">
                          View <Eye className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}