import { formatCurrency } from "@/lib/format";
import {
  useGetDashboardSummary,
  useGetUnpaidStudents,
  useGetActivityFeed,
  useGetDashboardAcademicYears,
  useSendAllReminders,
  useSendStudentReminder,
  useListStudents,
  useListInvoices,
  useRecordPayment,
  useGetAttendanceToday,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import {
  Users, TrendingUp, AlertCircle, BadgePercent,
  UserPlus, CreditCard, MessageSquare, FileDown,
  Send, CheckCircle2, Bell, ClipboardList, ChevronRight,
  Zap, Calendar, AlertTriangle,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState, useMemo } from "react";

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(dateStr).toLocaleDateString("en-KE", { day: "numeric", month: "short" });
}

function eventIcon(type: string) {
  switch (type) {
    case "PAYMENT_RECEIVED": return <CreditCard className="h-3.5 w-3.5 text-emerald-500" />;
    case "STUDENT_ENROLLED": return <UserPlus className="h-3.5 w-3.5 text-blue-500" />;
    case "SMS_SENT":         return <MessageSquare className="h-3.5 w-3.5 text-violet-500" />;
    case "STK_PUSH":         return <Zap className="h-3.5 w-3.5 text-amber-500" />;
    case "ATTENDANCE_MARKED":return <ClipboardList className="h-3.5 w-3.5 text-slate-500" />;
    default:                 return <Bell className="h-3.5 w-3.5 text-slate-400" />;
  }
}

// ─── CBC Deadline config ──────────────────────────────────────
const NEXT_DEADLINE = { label: "Report cards due — End of Term 1, 2026", date: new Date("2026-04-11") };

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Selected academic year for term filter
  const [selectedTermId, setSelectedTermId] = useState<number | undefined>(undefined);

  // Modal states
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [smsModalOpen, setSmsModalOpen] = useState(false);
  const [sentReminders, setSentReminders] = useState<Set<number>>(new Set());

  // Data hooks
  const { data: terms, isPending: termsPending } = useGetDashboardAcademicYears();
  const { data: summary, isPending: summaryPending } = useGetDashboardSummary(
    selectedTermId ? { academicYearId: selectedTermId } : {}
  );
  const { data: unpaidStudents, isPending: unpaidPending } = useGetUnpaidStudents(
    selectedTermId ? { academicYearId: selectedTermId } : {}
  );
  const { data: activityFeed, isPending: activityPending } = useGetActivityFeed();
  const { data: attendanceToday, isPending: attendancePending } = useGetAttendanceToday();

  // Send all reminders
  const sendAllMutation = useSendAllReminders();
  const handleSendAll = () => {
    sendAllMutation.mutate(
      { data: selectedTermId ? { academicYearId: selectedTermId } : {} },
      {
        onSuccess: (data) => {
          toast({ title: `Reminders sent to ${data.sent} parents.`, description: data.message });
          queryClient.invalidateQueries();
        },
        onError: (err) => {
          toast({ title: "Failed to send reminders", description: (err as Error).message, variant: "destructive" });
        },
      }
    );
  };

  // Per-student reminder
  const sendReminderMutation = useSendStudentReminder();
  const handleSendReminder = (studentId: number, amount: number) => {
    sendReminderMutation.mutate(
      { data: { studentId, amount } },
      {
        onSuccess: () => {
          toast({ title: "Reminder sent", description: "STK push sent to parent's phone." });
          setSentReminders((prev) => new Set([...prev, studentId]));
        },
        onError: (err) => {
          toast({ title: "Failed", description: (err as Error).message, variant: "destructive" });
        },
      }
    );
  };

  // Term label for header
  const activeTermLabel = useMemo(() => {
    if (selectedTermId && terms) {
      const t = terms.find((t) => t.id === selectedTermId);
      return t ? `${t.term} ${t.year}` : "";
    }
    return summary?.currentTerm ?? "Current Term";
  }, [selectedTermId, terms, summary]);

  // CBC deadline proximity
  const daysUntilDeadline = Math.ceil((NEXT_DEADLINE.date.getTime() - Date.now()) / 86400000);
  const deadlineUrgent = daysUntilDeadline <= 14;

  // Download term report
  const handleDownload = () => {
    const params = selectedTermId ? `?academicYearId=${selectedTermId}` : "";
    const url = `${window.location.origin.replace(/:\d+/, ":8080")}/api/dashboard/term-report${params}`;
    window.open(url, "_blank");
  };

  return (
    <div className="space-y-5 pb-10">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-400 font-medium">{greeting()} · {activeTermLabel}</p>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mt-0.5">Dashboard</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Term selector */}
          {termsPending ? (
            <Skeleton className="h-9 w-40 rounded-lg" />
          ) : terms && terms.length > 0 ? (
            <Select
              value={selectedTermId ? String(selectedTermId) : "current"}
              onValueChange={(v) => setSelectedTermId(v === "current" ? undefined : parseInt(v))}
            >
              <SelectTrigger className="h-9 w-44 text-sm border-slate-200 bg-white">
                <SelectValue placeholder="Select term" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">Current Term</SelectItem>
                {terms.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>{t.term} {t.year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          {/* Send all reminders */}
          <Button
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
            onClick={handleSendAll}
            disabled={sendAllMutation.isPending}
          >
            <Bell className="h-3.5 w-3.5" />
            {sendAllMutation.isPending ? "Sending…" : "Send all reminders"}
          </Button>
        </div>
      </div>

      {/* ── 4 KPI Stat Cards ── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Fees Collected"
          value={summaryPending ? undefined : formatCurrency(summary?.totalFeesCollected ?? 0)}
          subtext={summaryPending ? "" : `of ${formatCurrency(summary?.totalFeesExpected ?? 0)} billed`}
          icon={<TrendingUp className="h-4 w-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
          color="text-emerald-700"
          href="/payments"
          loading={summaryPending}
        />
        <StatCard
          label="Outstanding Balance"
          value={summaryPending ? undefined : formatCurrency(summary?.totalPendingBalance ?? 0)}
          subtext={`${summary?.invoicesPending ?? 0} pending + ${summary?.invoicesPartial ?? 0} partial`}
          icon={<AlertCircle className="h-4 w-4 text-amber-600" />}
          iconBg="bg-amber-50"
          color="text-amber-700"
          href="/invoices"
          loading={summaryPending}
        />
        <StatCard
          label="Collection Rate"
          value={summaryPending ? undefined : `${summary?.collectionRate ?? 0}%`}
          subtext=""
          icon={<BadgePercent className="h-4 w-4 text-blue-600" />}
          iconBg="bg-blue-50"
          color="text-blue-700"
          href="/invoices"
          loading={summaryPending}
          progressValue={summary?.collectionRate ?? 0}
        />
        <StatCard
          label="Total Students"
          value={summaryPending ? undefined : (summary?.totalStudents ?? 0)}
          subtext="Enrolled"
          icon={<Users className="h-4 w-4 text-violet-600" />}
          iconBg="bg-violet-50"
          color="text-violet-700"
          href="/students"
          loading={summaryPending}
        />
      </div>

      {/* ── Quick Actions ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <QuickAction
          icon={<UserPlus className="h-4 w-4" />}
          label="Add new student"
          color="bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100"
          onClick={() => setLocation("/students/new")}
        />
        <QuickAction
          icon={<CreditCard className="h-4 w-4" />}
          label="Record payment"
          color="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-100"
          onClick={() => setPaymentModalOpen(true)}
        />
        <QuickAction
          icon={<MessageSquare className="h-4 w-4" />}
          label="Send bulk SMS"
          color="bg-violet-50 text-violet-700 hover:bg-violet-100 border-violet-100"
          onClick={() => setSmsModalOpen(true)}
        />
        <QuickAction
          icon={<FileDown className="h-4 w-4" />}
          label="Download term report"
          color="bg-slate-50 text-slate-700 hover:bg-slate-100 border-slate-100"
          onClick={handleDownload}
        />
      </div>

      {/* ── Two-column section: Unpaid Students + Activity Feed ── */}
      <div className="grid gap-5 lg:grid-cols-2">

        {/* Left — Unpaid Students */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Unpaid Students</h2>
              {!unpaidPending && (
                <p className="text-xs text-slate-400 mt-0.5">
                  {(unpaidStudents?.length ?? 0) === 0
                    ? "All fees collected"
                    : `${unpaidStudents!.length} student${unpaidStudents!.length === 1 ? "" : "s"} with outstanding balances`}
                </p>
              )}
            </div>
            <Link href="/invoices" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-0.5">
              All invoices <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {unpaidPending ? (
            <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}</div>
          ) : !unpaidStudents || unpaidStudents.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-emerald-500" />
              </div>
              <p className="text-sm font-medium text-emerald-700">All fees collected!</p>
              <p className="text-xs text-slate-400">No outstanding balances this term.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {unpaidStudents.map((s) => (
                <div
                  key={s.studentId}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-sm text-slate-800 truncate">{s.studentName}</div>
                    <div className="text-xs text-slate-400">{s.class} · {s.admissionNumber}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm font-semibold text-rose-600">{formatCurrency(s.balance)}</span>
                    <button
                      disabled={sentReminders.has(s.studentId) || sendReminderMutation.isPending}
                      onClick={() => handleSendReminder(s.studentId, s.balance)}
                      className={`text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors ${
                        sentReminders.has(s.studentId)
                          ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                          : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                      }`}
                    >
                      {sentReminders.has(s.studentId) ? "Sent" : "Remind"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right — Activity Feed */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Activity Feed</h2>
              <p className="text-xs text-slate-400 mt-0.5">Recent system events</p>
            </div>
          </div>

          {activityPending ? (
            <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}</div>
          ) : !activityFeed || activityFeed.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 gap-2 text-slate-400">
              <Bell className="h-8 w-8 opacity-30" />
              <p className="text-sm">No activity yet. Events appear here as you use the system.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {activityFeed.map((item) => (
                <div key={item.id} className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    {eventIcon(item.eventType)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-slate-700 leading-tight">{item.description}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{timeAgo(item.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom info strips ── */}
      <div className="grid gap-4 sm:grid-cols-2">

        {/* Attendance Today */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-slate-500" />
              <h2 className="text-sm font-semibold text-slate-700">Attendance Today</h2>
            </div>
            {attendanceToday?.marked && (
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">Marked</span>
            )}
          </div>

          {attendancePending ? (
            <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} className="h-8 w-full rounded-lg" />)}</div>
          ) : !attendanceToday || !attendanceToday.marked ? (
            <div className="flex flex-col items-center justify-center py-4 gap-2 text-slate-400 text-center">
              <p className="text-sm">Not marked yet today</p>
              <p className="text-xs">Teachers can mark via the Teacher Portal</p>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Present bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-emerald-700 font-medium">Present</span>
                  <span className="font-semibold text-slate-700">{attendanceToday.present} / {attendanceToday.totalStudents}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 rounded-full"
                    style={{ width: `${Math.round((attendanceToday.present / Math.max(attendanceToday.totalStudents, 1)) * 100)}%` }}
                  />
                </div>
              </div>
              {/* Absent / Late counts */}
              <div className="flex gap-3 pt-1">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-rose-400" />
                  <span className="text-xs text-slate-600">{attendanceToday.absent} absent</span>
                </div>
                {attendanceToday.late > 0 && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="text-xs text-slate-600">{attendanceToday.late} late</span>
                  </div>
                )}
                {attendanceToday.excused > 0 && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-slate-400" />
                    <span className="text-xs text-slate-600">{attendanceToday.excused} excused</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* CBC Deadline */}
        <div className={`rounded-2xl border shadow-sm p-5 ${deadlineUrgent ? "bg-amber-50 border-amber-200" : "bg-white border-slate-100"}`}>
          <div className={`flex items-center gap-2 mb-3 ${deadlineUrgent ? "text-amber-700" : "text-slate-700"}`}>
            {deadlineUrgent ? <AlertTriangle className="h-4 w-4" /> : <Calendar className="h-4 w-4 text-slate-500" />}
            <h2 className="text-sm font-semibold">Upcoming Deadline</h2>
          </div>
          <p className={`text-sm font-medium ${deadlineUrgent ? "text-amber-800" : "text-slate-700"}`}>{NEXT_DEADLINE.label}</p>
          <p className={`text-xs mt-1 ${deadlineUrgent ? "text-amber-600 font-semibold" : "text-slate-400"}`}>
            {daysUntilDeadline > 0
              ? `${daysUntilDeadline} day${daysUntilDeadline === 1 ? "" : "s"} remaining`
              : daysUntilDeadline === 0
              ? "Due today!"
              : "Past deadline"}
          </p>
        </div>
      </div>

      {/* ── Modals ── */}
      <RecordPaymentModal open={paymentModalOpen} onClose={() => setPaymentModalOpen(false)} />
      <BulkSmsModal open={smsModalOpen} onClose={() => setSmsModalOpen(false)} />
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────
function StatCard({
  label, value, subtext, icon, iconBg, color, href, loading, progressValue,
}: {
  label: string; value?: string | number; subtext: string;
  icon: React.ReactNode; iconBg: string; color: string;
  href: string; loading: boolean; progressValue?: number;
}) {
  return (
    <Link href={href}>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 cursor-pointer hover:shadow-md hover:border-slate-200 transition-all group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-slate-400">{label}</span>
          <div className={`w-8 h-8 rounded-xl ${iconBg} flex items-center justify-center`}>{icon}</div>
        </div>
        {loading ? (
          <Skeleton className="h-7 w-28 rounded-lg" />
        ) : (
          <>
            <div className={`text-2xl font-bold ${color} tracking-tight`}>{value ?? "—"}</div>
            {progressValue !== undefined ? (
              <div className="mt-2">
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full transition-all" style={{ width: `${Math.min(progressValue, 100)}%` }} />
                </div>
                <p className="text-xs text-slate-400 mt-1">{progressValue}% of target</p>
              </div>
            ) : (
              <p className="text-xs text-slate-400 mt-1.5">{subtext}</p>
            )}
          </>
        )}
      </div>
    </Link>
  );
}

// ─── Quick Action Button ─────────────────────────────────────
function QuickAction({
  icon, label, color, onClick,
}: { icon: React.ReactNode; label: string; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border font-medium text-xs transition-all hover:shadow-sm ${color}`}
    >
      {icon}
      <span className="text-center leading-tight">{label}</span>
    </button>
  );
}

// ─── Record Manual Payment Modal ─────────────────────────────
function RecordPaymentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [studentSearch, setStudentSearch] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null);
  const [amount, setAmount] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [notes, setNotes] = useState("");

  const { data: students } = useListStudents(
    { search: studentSearch || undefined },
    { query: { enabled: studentSearch.length >= 2 } }
  );
  const { data: invoices } = useListInvoices(
    { studentId: selectedStudentId ?? undefined },
    { query: { enabled: !!selectedStudentId } }
  );
  const unpaidInvoices = invoices?.filter((inv) => inv.status !== "paid") ?? [];

  const recordPayment = useRecordPayment();

  const reset = () => {
    setStudentSearch(""); setSelectedStudentId(null); setSelectedInvoiceId(null);
    setAmount(""); setTransactionId(""); setNotes("");
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = () => {
    if (!selectedInvoiceId || !amount || !transactionId) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    recordPayment.mutate(
      { data: { invoiceId: selectedInvoiceId, amount: parseFloat(amount), transactionId, notes: notes || undefined } },
      {
        onSuccess: () => {
          toast({ title: "Payment recorded successfully" });
          queryClient.invalidateQueries();
          handleClose();
        },
        onError: (err) => {
          toast({ title: "Failed to record payment", description: (err as Error).message, variant: "destructive" });
        },
      }
    );
  };

  // Pre-fill amount from selected invoice
  const selectedInvoice = unpaidInvoices.find((inv) => inv.id === selectedInvoiceId);
  const suggestedAmount = selectedInvoice
    ? String(Math.round(Number(selectedInvoice.amount) - Number(selectedInvoice.amountPaid)))
    : "";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-600" /> Record Manual Payment
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Student search */}
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Search Student *</Label>
            <Input
              placeholder="Type student name or admission no…"
              value={studentSearch}
              onChange={(e) => { setStudentSearch(e.target.value); setSelectedStudentId(null); setSelectedInvoiceId(null); }}
              className="h-9 text-sm"
            />
            {students && students.length > 0 && !selectedStudentId && (
              <div className="mt-1 border border-slate-200 rounded-lg shadow-sm bg-white max-h-36 overflow-y-auto">
                {students.map((s) => (
                  <button
                    key={s.id}
                    className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50 transition-colors"
                    onClick={() => { setSelectedStudentId(s.id); setStudentSearch(s.name); }}
                  >
                    <span className="font-medium">{s.name}</span>
                    <span className="text-slate-400 ml-2 text-xs">{s.class} · {s.admissionNumber}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Invoice selector */}
          {selectedStudentId && (
            <div>
              <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Select Invoice *</Label>
              {unpaidInvoices.length === 0 ? (
                <p className="text-sm text-slate-400 py-2">No unpaid invoices for this student.</p>
              ) : (
                <Select
                  value={selectedInvoiceId ? String(selectedInvoiceId) : ""}
                  onValueChange={(v) => { setSelectedInvoiceId(parseInt(v)); setAmount(suggestedAmount); }}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="Choose invoice…" />
                  </SelectTrigger>
                  <SelectContent>
                    {unpaidInvoices.map((inv) => (
                      <SelectItem key={inv.id} value={String(inv.id)}>
                        {inv.feeStructureName} — Balance: {formatCurrency(Number(inv.amount) - Number(inv.amountPaid))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          {selectedInvoiceId && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Amount (KES) *</Label>
                  <Input
                    type="number" placeholder="0.00"
                    value={amount || suggestedAmount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Transaction Ref *</Label>
                  <Input
                    placeholder="e.g. CASH001"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Notes (optional)</Label>
                <Input
                  placeholder="e.g. Cash payment at reception"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="h-9 text-sm"
                />
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" size="sm" onClick={handleClose}>Cancel</Button>
          <Button
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
            onClick={handleSubmit}
            disabled={!selectedInvoiceId || !amount || !transactionId || recordPayment.isPending}
          >
            {recordPayment.isPending ? "Recording…" : "Record Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Bulk SMS Modal ───────────────────────────────────────────
function BulkSmsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { toast } = useToast();
  const [message, setMessage] = useState("");
  const [, setLocation] = useLocation();

  const handleSend = () => {
    // Navigate to SMS page with pre-filled message
    onClose();
    setLocation("/sms");
    toast({ title: "Go to the SMS page to send your message", description: "We've opened the SMS section for you." });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-violet-600" /> Send Bulk SMS
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <p className="text-sm text-slate-500">
            Send a custom SMS to all parents in the school. For targeted SMS (by class), use the full SMS page.
          </p>
          <div>
            <Label className="text-xs font-medium text-slate-600 mb-1.5 block">Message *</Label>
            <Textarea
              placeholder="Type your message here…"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              className="text-sm resize-none"
            />
            <p className="text-xs text-slate-400 mt-1">{message.length} characters</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button
            size="sm"
            className="bg-violet-600 hover:bg-violet-700 text-white gap-1.5"
            onClick={handleSend}
            disabled={!message.trim()}
          >
            <Send className="h-3.5 w-3.5" />
            Go to SMS page
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
