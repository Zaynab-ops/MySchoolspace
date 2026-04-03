import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  useListPayments, 
  useRecordPayment,
  useListInvoices,
  getListPaymentsQueryKey,
  getListInvoicesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, DollarSign, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatDateTime } from "@/lib/format";

const paymentSchema = z.object({
  invoiceId: z.coerce.number().min(1, "Please select an invoice"),
  amount: z.coerce.number().min(1, "Amount must be greater than 0"),
  transactionId: z.string().min(3, "Transaction ID is required"),
  notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export default function PaymentsPage() {
  const [isRecordOpen, setIsRecordOpen] = useState(false);
  const searchParams = new URLSearchParams(window.location.search);
  const preselectInvoiceId = searchParams.get("invoiceId");
  
  const { data: payments, isPending } = useListPayments();
  const { data: pendingInvoices, isPending: pendingInvoicesLoading } = useListInvoices({ status: "pending" });
  const { data: partialInvoices, isPending: partialInvoicesLoading } = useListInvoices({ status: "partial" });
  
  const recordMutation = useRecordPayment();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      invoiceId: preselectInvoiceId ? parseInt(preselectInvoiceId) : 0,
      amount: 0,
      transactionId: "",
      notes: "",
    },
  });

  // Open dialog automatically if navigated with ?invoiceId=...
  useEffect(() => {
    if (preselectInvoiceId) {
      setIsRecordOpen(true);
    }
  }, [preselectInvoiceId]);

  const onSubmit = async (data: PaymentFormValues) => {
    try {
      await recordMutation.mutateAsync({ data });
      toast({ title: "Payment recorded successfully" });
      queryClient.invalidateQueries({ queryKey: getListPaymentsQueryKey() });
      queryClient.invalidateQueries({ queryKey: getListInvoicesQueryKey() });
      setIsRecordOpen(false);
      form.reset();
      
      // Clean up URL if we came from invoice detail
      if (preselectInvoiceId) {
        window.history.replaceState({}, '', '/payments');
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error recording payment",
        description: error.error || "Please verify the details and try again.",
      });
    }
  };

  const eligibleInvoices = [
    ...(pendingInvoices || []),
    ...(partialInvoices || [])
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments</h1>
          <p className="text-muted-foreground">Record and track M-Pesa or bank deposits.</p>
        </div>
        
        <Dialog open={isRecordOpen} onOpenChange={setIsRecordOpen}>
          <DialogTrigger asChild>
            <Button className="font-bold">
              <Plus className="mr-2 h-4 w-4" />
              Record Payment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Record New Payment</DialogTitle>
              <DialogDescription>
                Enter the transaction details to credit a student's invoice.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="invoiceId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Invoice</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(parseInt(val))} 
                        value={field.value ? field.value.toString() : ""}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select student & invoice..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {pendingInvoicesLoading || partialInvoicesLoading ? (
                            <div className="p-2 text-sm text-center text-muted-foreground">Loading invoices...</div>
                          ) : eligibleInvoices.length === 0 ? (
                            <div className="p-2 text-sm text-center text-muted-foreground">No pending invoices found</div>
                          ) : (
                            eligibleInvoices.map(inv => {
                              const balance = inv.amount - inv.amountPaid;
                              return (
                                <SelectItem key={inv.id} value={inv.id.toString()}>
                                  {inv.studentName} - {inv.feeStructureName} (Bal: {formatCurrency(balance)})
                                </SelectItem>
                              );
                            })
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount (KES)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="5000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="transactionId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Transaction ID / Ref</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. QWE123RTY" className="font-mono uppercase" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="M-Pesa payment by John's mother..." 
                          className="resize-none" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <DialogFooter className="pt-4">
                  <Button variant="outline" type="button" onClick={() => setIsRecordOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={recordMutation.isPending}>
                    {recordMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DollarSign className="mr-2 h-4 w-4" />}
                    Submit Payment
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Fee Structure</TableHead>
              <TableHead>Transaction Ref</TableHead>
              <TableHead>Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                </TableRow>
              ))
            ) : payments?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No payments recorded yet.
                </TableCell>
              </TableRow>
            ) : (
              payments?.map((payment) => {
                const p = payment as typeof payment & {
                  studentName?: string;
                  admissionNumber?: string;
                  class?: string;
                  feeStructureName?: string;
                };
                return (
                  <TableRow key={p.id}>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatDateTime(p.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold">{p.studentName ?? "—"}</div>
                      <div className="text-xs text-muted-foreground">{p.admissionNumber} • {p.class}</div>
                    </TableCell>
                    <TableCell>{p.feeStructureName ?? "—"}</TableCell>
                    <TableCell className="font-mono text-sm">{p.transactionId}</TableCell>
                    <TableCell className="font-bold text-green-600">{formatCurrency(p.amount)}</TableCell>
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