import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, CheckCircle2, AlertCircle, FileSpreadsheet, RefreshCw } from "lucide-react";
import { useListInvoices, useListStudents } from "@workspace/api-client-react";

interface MpesaRow {
  receiptNo: string;
  completionDate: string;
  details: string;
  transactionStatus: string;
  paidIn: number;
}

interface MatchedItem {
  row: MpesaRow;
  invoice: {
    id: number;
    studentId: number;
    totalAmount: string;
    amountPaid: string;
    status: string;
    studentName: string | null;
    studentPhone: string | null;
  };
  alreadyRecorded: boolean;
}

interface ReconcileResult {
  matched: MatchedItem[];
  unmatched: MpesaRow[];
  total: number;
}

const KES = (n: number) => `KES ${n.toLocaleString("en-KE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function MpesaReconcilePage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<ReconcileResult | null>(null);
  const [parsing, setParsing] = useState(false);
  const [appliedSet, setAppliedSet] = useState<Set<string>>(new Set());
  // For manual matching of unmatched
  const [manualMap, setManualMap] = useState<Record<string, string>>({}); // receiptNo -> invoiceId

  const { data: invoices } = useListInvoices({ status: undefined });
  const { data: students } = useListStudents({});
  const pendingInvoices = (invoices ?? []).filter(inv => inv.status === "pending" || inv.status === "partial");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    try {
      const text = await file.text();
      const res = await fetch("/api/mpesa/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to parse");
      setResult(data);
      setAppliedSet(new Set());
      setManualMap({});
      toast({ title: `Found ${data.total} transaction(s)`, description: `${data.matched.length} matched, ${data.unmatched.length} unmatched` });
    } catch (err: any) {
      toast({ title: "Parse failed", description: err.message, variant: "destructive" });
    } finally {
      setParsing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const applyMutation = useMutation({
    mutationFn: async ({ invoiceId, receiptNo, amount, completionDate }: { invoiceId: number; receiptNo: string; amount: number; completionDate: string }) => {
      const res = await fetch("/api/mpesa/reconcile/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId, receiptNo, amount, completionDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      return data;
    },
    onSuccess: (_, vars) => {
      setAppliedSet(prev => new Set([...prev, vars.receiptNo]));
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: "Payment recorded", description: `Receipt ${vars.receiptNo} applied to invoice.` });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const getStudentName = (studentId: number) =>
    students?.find(s => s.id === studentId)?.name ?? `Student #${studentId}`;

  const getBalance = (inv: { totalAmount: string; amountPaid: string }) =>
    parseFloat(inv.totalAmount) - parseFloat(inv.amountPaid ?? "0");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">M-Pesa Reconciliation</h1>
        <p className="text-muted-foreground mt-1">Upload your M-Pesa statement CSV to auto-match payments against outstanding invoices.</p>
      </div>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><FileSpreadsheet className="h-5 w-5" />Upload M-Pesa Statement</CardTitle>
          <CardDescription>Download your statement from the M-Pesa portal as CSV and upload it here.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 space-y-1.5">
              <Label>M-Pesa Statement (CSV)</Label>
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFile}
                disabled={parsing}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
              />
            </div>
            {parsing && <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Analysing...</div>}
            {result && (
              <Button variant="outline" onClick={() => { setResult(null); setAppliedSet(new Set()); setManualMap({}); }}>
                <RefreshCw className="mr-2 h-4 w-4" />New Statement
              </Button>
            )}
          </div>
          <div className="mt-3 text-xs text-muted-foreground space-y-0.5">
            <p>The CSV should include columns: Receipt No, Completion Time, Details, Paid In.</p>
            <p>Matching is done automatically by phone number. Unmatched entries can be linked manually.</p>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="text-center p-4">
              <p className="text-2xl font-bold">{result.total}</p>
              <p className="text-sm text-muted-foreground">Total Transactions</p>
            </Card>
            <Card className="text-center p-4 border-green-200 bg-green-50/50">
              <p className="text-2xl font-bold text-green-700">{result.matched.length}</p>
              <p className="text-sm text-muted-foreground">Auto-Matched</p>
            </Card>
            <Card className="text-center p-4 border-amber-200 bg-amber-50/50">
              <p className="text-2xl font-bold text-amber-700">{result.unmatched.length}</p>
              <p className="text-sm text-muted-foreground">Unmatched</p>
            </Card>
          </div>

          <Tabs defaultValue="matched">
            <TabsList>
              <TabsTrigger value="matched">Auto-Matched ({result.matched.length})</TabsTrigger>
              <TabsTrigger value="unmatched">Unmatched ({result.unmatched.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="matched">
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Receipt No</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead>Amount Paid</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.matched.length === 0 && (
                        <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No auto-matched transactions</TableCell></TableRow>
                      )}
                      {result.matched.map(({ row, invoice, alreadyRecorded }) => {
                        const isApplied = appliedSet.has(row.receiptNo) || alreadyRecorded;
                        const balance = getBalance(invoice);
                        return (
                          <TableRow key={row.receiptNo}>
                            <TableCell className="font-mono text-xs">{row.receiptNo}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{row.completionDate}</TableCell>
                            <TableCell className="font-medium text-sm">{invoice.studentName ?? getStudentName(invoice.studentId)}</TableCell>
                            <TableCell className="font-semibold text-green-700">{KES(row.paidIn)}</TableCell>
                            <TableCell className="text-sm">{KES(balance)}</TableCell>
                            <TableCell>
                              <Badge variant={invoice.status === "paid" ? "default" : invoice.status === "partial" ? "secondary" : "outline"}>
                                {invoice.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {isApplied ? (
                                <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
                                  <CheckCircle2 className="h-4 w-4" />{alreadyRecorded ? "Already recorded" : "Applied"}
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => applyMutation.mutate({ invoiceId: invoice.id, receiptNo: row.receiptNo, amount: row.paidIn, completionDate: row.completionDate })}
                                  disabled={applyMutation.isPending}
                                >
                                  {applyMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Record"}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="unmatched">
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Receipt No</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Link to Invoice</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.unmatched.length === 0 && (
                        <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">All transactions were auto-matched!</TableCell></TableRow>
                      )}
                      {result.unmatched.map(row => {
                        const isApplied = appliedSet.has(row.receiptNo);
                        const selectedInvoiceId = manualMap[row.receiptNo];
                        return (
                          <TableRow key={row.receiptNo}>
                            <TableCell className="font-mono text-xs">{row.receiptNo}</TableCell>
                            <TableCell className="text-xs text-muted-foreground">{row.completionDate}</TableCell>
                            <TableCell className="text-xs max-w-32 truncate" title={row.details}>{row.details}</TableCell>
                            <TableCell className="font-semibold text-green-700">{KES(row.paidIn)}</TableCell>
                            <TableCell>
                              {isApplied ? (
                                <div className="flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle2 className="h-4 w-4" />Applied</div>
                              ) : (
                                <Select
                                  value={selectedInvoiceId || undefined}
                                  onValueChange={v => setManualMap(prev => ({ ...prev, [row.receiptNo]: v }))}
                                >
                                  <SelectTrigger className="w-52 text-xs"><SelectValue placeholder="Select student invoice..." /></SelectTrigger>
                                  <SelectContent>
                                    {pendingInvoices.map(inv => {
                                      const sName = students?.find(s => s.id === inv.studentId)?.name ?? `#${inv.studentId}`;
                                      return (
                                        <SelectItem key={inv.id} value={String(inv.id)} className="text-xs">
                                          {sName} — Balance: {KES(parseFloat(inv.totalAmount) - parseFloat(inv.amountPaid ?? "0"))}
                                        </SelectItem>
                                      );
                                    })}
                                  </SelectContent>
                                </Select>
                              )}
                            </TableCell>
                            <TableCell>
                              {!isApplied && selectedInvoiceId && (
                                <Button
                                  size="sm"
                                  onClick={() => applyMutation.mutate({ invoiceId: parseInt(selectedInvoiceId), receiptNo: row.receiptNo, amount: row.paidIn, completionDate: row.completionDate })}
                                  disabled={applyMutation.isPending}
                                >
                                  {applyMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Record"}
                                </Button>
                              )}
                              {isApplied && <AlertCircle className="h-4 w-4 text-muted-foreground" />}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}
