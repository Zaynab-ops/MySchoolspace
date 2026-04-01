import { useParams } from "wouter";
import { Link } from "wouter";
import { 
  useGetInvoice,
  useListPayments,
  getGetInvoiceQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Loader2, DollarSign, Calendar, User, BookOpen, AlertCircle, FileText } from "lucide-react";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import { InvoiceStatusBadge } from "./index";

export default function InvoiceDetailPage() {
  const params = useParams();
  const invoiceId = parseInt(params.id as string);

  const { data: invoice, isPending: invoicePending } = useGetInvoice(invoiceId, {
    query: {
      enabled: !!invoiceId,
      queryKey: getGetInvoiceQueryKey(invoiceId)
    }
  });

  const { data: payments, isPending: paymentsPending } = useListPayments({ invoiceId });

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

  const balance = invoice.amount - invoice.amountPaid;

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
                  <div className="font-semibold">{invoice.parentPhone}</div>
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

        <div className="space-y-6">
          <Card>
            <CardHeader className="bg-primary text-primary-foreground">
              <CardTitle className="flex items-center">
                <DollarSign className="mr-2 h-5 w-5" />
                Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <Link href={`/payments?invoiceId=${invoice.id}`}>
                <Button className="w-full font-bold" size="lg" disabled={balance <= 0}>
                  Record Payment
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
    </div>
  );
}