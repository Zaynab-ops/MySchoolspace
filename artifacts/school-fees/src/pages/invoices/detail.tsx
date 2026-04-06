import { useState } from "react";
import { useParams } from "wouter";
import { Link } from "wouter";
import { 
  useGetInvoice,
  useListPayments,
  useInitiateStkPush,
  getGetInvoiceQueryKey,
  getListPaymentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { 
  ArrowLeft, Loader2, DollarSign, Calendar, User, BookOpen, 
  AlertCircle, FileText, Smartphone, CheckCircle2
} from "lucide-react";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { useToast } from "@/hooks/use-toast";
import { InvoiceStatusBadge } from "./index";

export default function InvoiceDetailPage() {
  const params = useParams();
  const invoiceId = parseInt(params.id as string);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [stkOpen, setStkOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [stkSuccess, setStkSuccess] = useState(false);

  const { data: invoice, isPending: invoicePending } = useGetInvoice(invoiceId, {
    query: {
      enabled: !!invoiceId,
      queryKey: getGetInvoiceQueryKey(invoiceId)
    }
  });

  const { data: payments, isPending: paymentsPending } = useListPayments({ invoiceId });

  const stkMutation = useInitiateStkPush();

  const balance = invoice ? invoice.amount - invoice.amountPaid : 0;

  function openStkDialog() {
    setPhone(invoice?.parentPhone ?? "");
    setAmount(String(balance));
    setStkSuccess(false);
    setStkOpen(true);
  }

  function handleStkSubmit(e: React.FormEvent) {
    e.preventDefault();
    stkMutation.mutate(
      { data: { invoiceId, phone, amount: Number(amount) } },
      {
        onSuccess: () => {
          setStkSuccess(true);
          queryClient.invalidateQueries({ queryKey: getGetInvoiceQueryKey(invoiceId) });
          queryClient.invalidateQueries({ queryKey: getListPaymentsQueryKey({ invoiceId }) });
        },
        onError: (err: unknown) => {
          const message = (err as { error?: string })?.error ?? "STK Push failed. Check the phone number and try again.";
          toast({ variant: "destructive", title: "M-Pesa Error", description: message });
        },
      }
    );
  }

  if (invoicePending) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h2 className="text-2xl font-bold">Invoice Not Found</h2>
        <p className="text-muted-foreground mt-2">The requested invoice could not be located.</p>
        <Link href="/invoices">
          <Button className="mt-6">Return to Invoices</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/invoices">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Invoice Details</h1>
          <p className="text-muted-foreground">
            Reference: INV-{invoice.id.toString().padStart(5, '0')}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between bg-muted/50 pb-6">
            <div>
              <CardTitle className="text-2xl">{invoice.feeStructureName}</CardTitle>
              <CardDescription className="flex items-center mt-2 text-sm font-medium">
                <User className="mr-2 h-4 w-4" /> 
                {invoice.studentName} ({invoice.admissionNumber})
              </CardDescription>
            </div>
            <InvoiceStatusBadge status={invoice.status} />
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground flex items-center mb-1">
                    <BookOpen className="mr-2 h-4 w-4" /> Class
                  </div>
                  <div className="font-semibold">{invoice.class}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground flex items-center mb-1">
                    <User className="mr-2 h-4 w-4" /> Parent Phone
                  </div>
                  <div className="font-semibold">{invoice.parentPhone || "—"}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground flex items-center mb-1">
                    <Calendar className="mr-2 h-4 w-4" /> Created Date
                  </div>
                  <div className="font-semibold">{formatDate(invoice.createdAt)}</div>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-muted-foreground flex items-center mb-1">
                    <Calendar className="mr-2 h-4 w-4" /> Due Date
                  </div>
                  <div className="font-semibold text-destructive">{formatDate(invoice.dueDate)}</div>
                </div>
              </div>
            </div>

            <Separator className="my-8" />
            
            <div className="space-y-3">
              <div className="flex justify-between items-center text-lg">
                <span className="text-muted-foreground">Total Amount</span>
                <span className="font-semibold">{formatCurrency(invoice.amount)}</span>
              </div>
              <div className="flex justify-between items-center text-lg text-green-600">
                <span>Amount Paid</span>
                <span className="font-semibold">-{formatCurrency(invoice.amountPaid)}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center text-xl font-bold">
                <span>Balance Due</span>
                <span className={balance > 0 ? "text-red-600" : ""}>{formatCurrency(balance)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Actions card ── */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="bg-primary text-primary-foreground">
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2 h-5 w-5" />
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-3">

              {/* M-Pesa STK Push — primary action */}
              <Button
                className="w-full font-bold bg-green-600 hover:bg-green-700 text-white"
                size="lg"
                disabled={balance <= 0}
                onClick={openStkDialog}
              >
                <Smartphone className="mr-2 h-4 w-4" />
                Request via M-Pesa
              </Button>

              {balance <= 0 && (
                <p className="text-xs text-center text-muted-foreground">Invoice is fully paid</p>
              )}

              <Separator />

              <Link href={`/payments?invoiceId=${invoice.id}`}>
                <Button variant="outline" className="w-full" disabled={balance <= 0}>
                  Record Manual Payment
                </Button>
              </Link>
              <Button variant="outline" className="w-full">
                <FileText className="mr-2 h-4 w-4" />
                Download PDF
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Payment history ── */}
      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
          <CardDescription>All recorded payments for this invoice.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paymentsPending ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                  </TableCell>
                </TableRow>
              ) : payments?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                    No payments recorded for this invoice yet.
                  </TableCell>
                </TableRow>
              ) : (
                payments?.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{formatDateTime(payment.createdAt)}</TableCell>
                    <TableCell className="font-mono text-sm">{payment.transactionId}</TableCell>
                    <TableCell className="font-bold text-green-600">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{payment.notes || "-"}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ── STK Push Dialog ── */}
      <Dialog open={stkOpen} onOpenChange={(o) => { setStkOpen(o); if (!o) setStkSuccess(false); }}>
        <DialogContent className="sm:max-w-md">
          {!stkSuccess ? (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5 text-green-600" />
                  Request M-Pesa Payment
                </DialogTitle>
                <DialogDescription>
                  A payment prompt will be sent to the parent's phone. They enter their M-Pesa PIN to complete.
                </DialogDescription>
              </DialogHeader>

              {/* Invoice summary */}
              <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Student</span>
                  <span className="font-medium">{invoice.studentName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Invoice</span>
                  <span className="font-medium">INV-{invoice.id.toString().padStart(5,'0')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Balance Due</span>
                  <span className="font-bold text-red-600">{formatCurrency(balance)}</span>
                </div>
              </div>

              <form onSubmit={handleStkSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Parent's Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="2547XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">Format: 2547XXXXXXXX (no + sign)</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount (KES)</Label>
                  <Input
                    id="amount"
                    type="number"
                    min={1}
                    max={balance}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Max: {formatCurrency(balance)} (outstanding balance)
                  </p>
                </div>

                <DialogFooter className="gap-2">
                  <Button type="button" variant="outline" onClick={() => setStkOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-green-600 hover:bg-green-700 text-white font-bold"
                    disabled={stkMutation.isPending}
                  >
                    {stkMutation.isPending ? (
                      <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending…</>
                    ) : (
                      <><Smartphone className="mr-2 h-4 w-4" /> Send STK Push</>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </>
          ) : (
            /* Success state */
            <div className="py-6 text-center space-y-4">
              <CheckCircle2 className="mx-auto h-14 w-14 text-green-500" />
              <div>
                <h3 className="text-xl font-bold">Payment Request Sent!</h3>
                <p className="text-muted-foreground mt-2 text-sm">
                  An M-Pesa prompt has been sent to <strong>{phone}</strong>.<br />
                  The parent should check their phone and enter their PIN.
                </p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-sm text-left space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount requested</span>
                  <span className="font-bold">{formatCurrency(Number(amount))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="font-medium">{phone}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                The invoice will update automatically once payment is confirmed by Safaricom.
              </p>
              <Button className="w-full" onClick={() => setStkOpen(false)}>
                Close
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
