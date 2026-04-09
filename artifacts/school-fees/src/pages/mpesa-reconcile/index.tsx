import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Loader2, Upload, CheckCircle2, AlertCircle, FileSpreadsheet,
  RefreshCw, Smartphone, PenLine,
} from "lucide-react";
import { useListInvoices, useListStudents } from "@workspace/api-client-react";
import { useLang } from "@/lib/i18n";

type Provider = "zaad" | "edahab";

interface MobileMoneyRow {
  receiptNo: string;
  completionDate: string;
  senderName: string;
  details: string;
  paidIn: number;
  provider: string;
}

interface MatchedItem {
  row: MobileMoneyRow;
  invoice: {
    id: number;
    studentId: number;
    totalAmount: string;
    amountPaid: string;
    status: string;
    studentName: string | null;
    studentPhone: string | null;
    admissionNumber?: string | null;
  };
  alreadyRecorded: boolean;
}

interface ReconcileResult {
  matched: MatchedItem[];
  unmatched: MobileMoneyRow[];
  total: number;
}

const USD = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PROVIDER_LABELS: Record<Provider, string> = { zaad: "Zaad (Telesom)", edahab: "e-Dahab (Somtel)" };
const PROVIDER_COLORS: Record<Provider, string> = { zaad: "bg-green-100 text-green-800 border-green-200", edahab: "bg-blue-100 text-blue-800 border-blue-200" };

export default function MobileMoneyReconcilePage() {
  const { t } = useLang();
  const { toast } = useToast();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<ReconcileResult | null>(null);
  const [parsing, setParsing] = useState(false);
  const [appliedSet, setAppliedSet] = useState<Set<string>>(new Set());
  const [manualMap, setManualMap] = useState<Record<string, string>>({});
  const [activeProvider, setActiveProvider] = useState<Provider>("zaad");

  // Manual entry state
  const [manual, setManual] = useState({
    invoiceId: "",
    receiptNo: "",
    senderName: "",
    amount: "",
    date: "",
    provider: "zaad" as Provider,
  });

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
      toast({
        title: `Found ${data.total} transaction(s)`,
        description: `${data.matched.length} matched, ${data.unmatched.length} unmatched`,
      });
    } catch (err: any) {
      toast({ title: "Parse failed", description: err.message, variant: "destructive" });
    } finally {
      setParsing(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const applyMutation = useMutation({
    mutationFn: async (vars: { invoiceId: number; receiptNo: string; amount: number; completionDate: string; provider: string }) => {
      const res = await fetch("/api/mpesa/reconcile/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vars),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      return data;
    },
    onSuccess: (_, vars) => {
      setAppliedSet(prev => new Set([...prev, vars.receiptNo]));
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
      toast({ title: t("applied"), description: `Ref ${vars.receiptNo} recorded.` });
    },
    onError: (e: any) => toast({ title: t("error"), description: e.message, variant: "destructive" }),
  });

  const manualMutation = useMutation({
    mutationFn: async (vars: typeof manual) => {
      const res = await fetch("/api/mpesa/reconcile/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: parseInt(vars.invoiceId),
          receiptNo: vars.receiptNo,
          amount: parseFloat(vars.amount),
          senderName: vars.senderName,
          date: vars.date,
          provider: vars.provider,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["invoices"] });
      qc.invalidateQueries({ queryKey: ["payments"] });
      setManual({ invoiceId: "", receiptNo: "", senderName: "", amount: "", date: "", provider: "zaad" });
      toast({ title: t("success"), description: "Payment recorded successfully." });
    },
    onError: (e: any) => toast({ title: t("error"), description: e.message, variant: "destructive" }),
  });

  const getStudentName = (studentId: number) =>
    students?.find(s => s.id === studentId)?.name ?? `Student #${studentId}`;

  const getBalance = (inv: { totalAmount: string; amountPaid: string }) =>
    parseFloat(inv.totalAmount) - parseFloat(inv.amountPaid ?? "0");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("reconcileTitle")}</h1>
        <p className="text-muted-foreground mt-1">{t("reconcileSub")}</p>
      </div>

      {/* Provider selector */}
      <div className="flex gap-3">
        {(["zaad", "edahab"] as Provider[]).map((p) => (
          <button
            key={p}
            onClick={() => setActiveProvider(p)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${
              activeProvider === p ? PROVIDER_COLORS[p] + " shadow-sm" : "border-slate-200 text-slate-500 hover:border-slate-300"
            }`}
          >
            <Smartphone className="h-4 w-4" />
            {PROVIDER_LABELS[p]}
          </button>
        ))}
      </div>

      <Tabs defaultValue="upload">
        <TabsList>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4" />
            {t("uploadStatement")}
          </TabsTrigger>
          <TabsTrigger value="manual" className="flex items-center gap-2">
            <PenLine className="h-4 w-4" />
            {t("manualEntry")}
          </TabsTrigger>
        </TabsList>

        {/* ── CSV Upload ── */}
        <TabsContent value="upload" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload {PROVIDER_LABELS[activeProvider]} Statement
              </CardTitle>
              <CardDescription>
                Download your merchant statement from the {activeProvider === "zaad" ? "Telesom Zaad" : "Somtel e-Dahab"} portal as CSV and upload it here.
                We auto-match transactions by student name, admission number, or phone number.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 space-y-1.5">
                  <Label>Merchant Statement (CSV)</Label>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleFile}
                    disabled={parsing}
                    className="block w-full text-sm text-muted-foreground file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
                  />
                </div>
                {parsing && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />Analysing...
                  </div>
                )}
                {result && (
                  <Button variant="outline" onClick={() => { setResult(null); setAppliedSet(new Set()); setManualMap({}); }}>
                    <RefreshCw className="mr-2 h-4 w-4" />New Statement
                  </Button>
                )}
              </div>
              <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs text-muted-foreground space-y-1">
                <p className="font-medium text-slate-600">Matching logic:</p>
                <p>1. Admission number (e.g. ADM2024001) found in description</p>
                <p>2. Phone number matching</p>
                <p>3. Sender name matching against student name</p>
                <p>4. Unmatched entries can be linked manually below</p>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {result && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <Card className="text-center p-4">
                  <p className="text-2xl font-bold">{result.total}</p>
                  <p className="text-sm text-muted-foreground">Total Transactions</p>
                </Card>
                <Card className="text-center p-4 border-green-200 bg-green-50/50">
                  <p className="text-2xl font-bold text-green-700">{result.matched.length}</p>
                  <p className="text-sm text-muted-foreground">{t("autoMatched")}</p>
                </Card>
                <Card className="text-center p-4 border-amber-200 bg-amber-50/50">
                  <p className="text-2xl font-bold text-amber-700">{result.unmatched.length}</p>
                  <p className="text-sm text-muted-foreground">{t("unmatched")}</p>
                </Card>
              </div>

              <Tabs defaultValue="matched">
                <TabsList>
                  <TabsTrigger value="matched">{t("autoMatched")} ({result.matched.length})</TabsTrigger>
                  <TabsTrigger value="unmatched">{t("unmatched")} ({result.unmatched.length})</TabsTrigger>
                </TabsList>

                <TabsContent value="matched">
                  <Card><CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Ref #</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Sender</TableHead>
                          <TableHead>Student</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Balance</TableHead>
                          <TableHead>Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.matched.length === 0 && (
                          <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No auto-matched transactions</TableCell></TableRow>
                        )}
                        {result.matched.map(({ row, invoice, alreadyRecorded }) => {
                          const isApplied = appliedSet.has(row.receiptNo) || alreadyRecorded;
                          return (
                            <TableRow key={row.receiptNo}>
                              <TableCell className="font-mono text-xs">{row.receiptNo}</TableCell>
                              <TableCell className="text-xs text-muted-foreground">{row.completionDate}</TableCell>
                              <TableCell className="text-xs">{row.senderName || row.details}</TableCell>
                              <TableCell className="font-medium text-sm">{invoice.studentName ?? getStudentName(invoice.studentId)}</TableCell>
                              <TableCell className="font-semibold text-green-700">{USD(row.paidIn)}</TableCell>
                              <TableCell className="text-sm">{USD(getBalance(invoice))}</TableCell>
                              <TableCell>
                                {isApplied ? (
                                  <div className="flex items-center gap-1 text-green-600 text-xs font-medium">
                                    <CheckCircle2 className="h-4 w-4" />
                                    {alreadyRecorded ? t("alreadyRecorded") : t("applied")}
                                  </div>
                                ) : (
                                  <Button
                                    size="sm"
                                    onClick={() => applyMutation.mutate({
                                      invoiceId: invoice.id,
                                      receiptNo: row.receiptNo,
                                      amount: row.paidIn,
                                      completionDate: row.completionDate,
                                      provider: activeProvider,
                                    })}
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
                  </CardContent></Card>
                </TabsContent>

                <TabsContent value="unmatched">
                  <Card><CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Ref #</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Sender / Details</TableHead>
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
                              <TableCell className="text-xs max-w-32 truncate">{row.senderName || row.details}</TableCell>
                              <TableCell className="font-semibold text-green-700">{USD(row.paidIn)}</TableCell>
                              <TableCell>
                                {isApplied ? (
                                  <div className="flex items-center gap-1 text-green-600 text-xs font-medium"><CheckCircle2 className="h-4 w-4" />{t("applied")}</div>
                                ) : (
                                  <Select value={selectedInvoiceId || undefined} onValueChange={v => setManualMap(prev => ({ ...prev, [row.receiptNo]: v }))}>
                                    <SelectTrigger className="w-52 text-xs"><SelectValue placeholder={t("selectInvoice")} /></SelectTrigger>
                                    <SelectContent>
                                      {pendingInvoices.map(inv => {
                                        const sName = students?.find(s => s.id === inv.studentId)?.name ?? `#${inv.studentId}`;
                                        return (
                                          <SelectItem key={inv.id} value={String(inv.id)} className="text-xs">
                                            {sName} — Balance: {USD(inv.amount - (inv.amountPaid ?? 0))}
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
                                    onClick={() => applyMutation.mutate({
                                      invoiceId: parseInt(selectedInvoiceId),
                                      receiptNo: row.receiptNo,
                                      amount: row.paidIn,
                                      completionDate: row.completionDate,
                                      provider: activeProvider,
                                    })}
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
                  </CardContent></Card>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </TabsContent>

        {/* ── Manual Entry ── */}
        <TabsContent value="manual">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenLine className="h-5 w-5" />
                {t("manualEntry")}
              </CardTitle>
              <CardDescription>
                Enter a single Zaad or e-Dahab payment reference and link it to a student invoice.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>{t("provider")}</Label>
                  <Select value={manual.provider} onValueChange={v => setManual(p => ({ ...p, provider: v as Provider }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="zaad">Zaad (Telesom)</SelectItem>
                      <SelectItem value="edahab">e-Dahab (Somtel)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>{t("transactionRef")} *</Label>
                  <Input placeholder="e.g. ZD2024001234" value={manual.receiptNo} onChange={e => setManual(p => ({ ...p, receiptNo: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>{t("senderName")}</Label>
                  <Input placeholder="e.g. Asad Warsame" value={manual.senderName} onChange={e => setManual(p => ({ ...p, senderName: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>{t("amount")} *</Label>
                  <Input type="number" placeholder="150.00" min="0.01" step="0.01" value={manual.amount} onChange={e => setManual(p => ({ ...p, amount: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>{t("date")}</Label>
                  <Input type="date" value={manual.date} onChange={e => setManual(p => ({ ...p, date: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Student Invoice *</Label>
                  <Select value={manual.invoiceId || undefined} onValueChange={v => setManual(p => ({ ...p, invoiceId: v }))}>
                    <SelectTrigger><SelectValue placeholder={t("selectInvoice")} /></SelectTrigger>
                    <SelectContent>
                      {pendingInvoices.map(inv => {
                        const sName = students?.find(s => s.id === inv.studentId)?.name ?? `#${inv.studentId}`;
                        return (
                          <SelectItem key={inv.id} value={String(inv.id)}>
                            {sName} — Balance: {USD(inv.amount - (inv.amountPaid ?? 0))}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button
                className="mt-5 w-full sm:w-auto"
                onClick={() => manualMutation.mutate(manual)}
                disabled={manualMutation.isPending || !manual.receiptNo || !manual.amount || !manual.invoiceId}
              >
                {manualMutation.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Recording...</> : t("recordPayment")}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
