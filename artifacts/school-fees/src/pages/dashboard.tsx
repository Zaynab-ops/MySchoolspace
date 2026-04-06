import { formatCurrency, formatDate } from "@/lib/format";
import {
  useGetDashboardSummary, useGetRecentPayments, useGetClassBreakdown,
  useGetFeeTrends, useGetGradePerformance, useGetClassPerformance,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line,
} from "recharts";
import {
  Users, DollarSign, AlertCircle, UserCheck, ChevronRight,
  CheckCircle2, Clock, XCircle, TrendingUp, BookOpen,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState } from "react";

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function todayLabel() {
  const d = new Date();
  return `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const [drillClass, setDrillClass] = useState<string | null>(null);
  const { data: summary, isPending: summaryPending } = useGetDashboardSummary();
  const { data: recentPayments, isPending: paymentsPending } = useGetRecentPayments();
  const { data: classBreakdown, isPending: breakdownPending } = useGetClassBreakdown();
  const { data: feeTrends, isPending: trendsPending } = useGetFeeTrends();
  const { data: gradePerformance, isPending: gradePending } = useGetGradePerformance();

  return (
    <div className="space-y-6 pb-8">

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium">{greeting()} · {todayLabel()}</p>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mt-0.5">Dashboard</h1>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 bg-emerald-50 border border-emerald-100 rounded-full px-3 py-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-emerald-700 font-medium">Live</span>
        </div>
      </div>

      {/* ── 4 Main KPI cards ── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Total Students"
          value={summaryPending ? undefined : (summary?.totalStudents ?? 0)}
          subtext="Enrolled this term"
          icon={<Users className="h-4 w-4 text-blue-600" />}
          iconBg="bg-blue-50"
          accent="text-blue-600"
          href="/students"
          loading={summaryPending}
        />
        <KpiCard
          label="Active Staff"
          value={summaryPending ? undefined : (summary?.totalStaff ?? 0)}
          subtext="View staff list"
          icon={<UserCheck className="h-4 w-4 text-violet-600" />}
          iconBg="bg-violet-50"
          accent="text-violet-600"
          href="/staff"
          loading={summaryPending}
        />
        <KpiCard
          label="Fees Collected"
          value={summaryPending ? undefined : formatCurrency(summary?.totalFeesCollected ?? 0)}
          subtext="Total payments received"
          icon={<TrendingUp className="h-4 w-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
          accent="text-emerald-600"
          href="/payments"
          loading={summaryPending}
        />
        <KpiCard
          label="Outstanding Balance"
          value={summaryPending ? undefined : formatCurrency(summary?.totalPendingBalance ?? 0)}
          subtext="Pending invoices"
          icon={<AlertCircle className="h-4 w-4 text-orange-500" />}
          iconBg="bg-orange-50"
          accent="text-orange-500"
          href="/invoices"
          loading={summaryPending}
        />
      </div>

      {/* ── Invoice status row ── */}
      <div className="grid gap-3 sm:grid-cols-3">
        <InvoiceStatus
          label="Paid"
          value={summary?.invoicesPaid ?? 0}
          note="Fully settled"
          color="text-emerald-600"
          bg="bg-emerald-50"
          border="border-emerald-100"
          icon={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
          href="/invoices?status=paid"
          loading={summaryPending}
        />
        <InvoiceStatus
          label="Partial"
          value={summary?.invoicesPartial ?? 0}
          note="Partially paid"
          color="text-amber-600"
          bg="bg-amber-50"
          border="border-amber-100"
          icon={<Clock className="h-4 w-4 text-amber-500" />}
          href="/invoices?status=partial"
          loading={summaryPending}
        />
        <InvoiceStatus
          label="Pending"
          value={summary?.invoicesPending ?? 0}
          note="No payment yet"
          color="text-rose-600"
          bg="bg-rose-50"
          border="border-rose-100"
          icon={<XCircle className="h-4 w-4 text-rose-500" />}
          href="/invoices?status=pending"
          loading={summaryPending}
        />
      </div>

      {/* ── Charts row ── */}
      <div className="grid gap-4 lg:grid-cols-5">
        {/* Fee trend chart — takes 3/5 */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Fee Collection Trend</h2>
              <p className="text-xs text-slate-400 mt-0.5">Last 6 months</p>
            </div>
            <Link href="/payments" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-0.5">
              All payments <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {trendsPending ? (
            <Skeleton className="h-52 w-full rounded-xl" />
          ) : feeTrends && feeTrends.length > 0 ? (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={feeTrends} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v/1000}k`} width={36} />
                  <Tooltip
                    contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
                    formatter={(v: number) => [formatCurrency(v)]}
                    labelStyle={{ color: "#475569", fontWeight: 600 }}
                  />
                  <Line type="monotone" dataKey="collected" name="Collected" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="expected" name="Expected" stroke="#cbd5e1" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-52 flex flex-col items-center justify-center text-slate-400 text-sm gap-2">
              <DollarSign className="h-8 w-8 opacity-30" />
              No trend data yet
            </div>
          )}
        </div>

        {/* Class breakdown — takes 2/5 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Class Breakdown</h2>
              <p className="text-xs text-slate-400 mt-0.5">Collected vs pending</p>
            </div>
          </div>
          {breakdownPending ? (
            <Skeleton className="h-52 w-full rounded-xl" />
          ) : classBreakdown && classBreakdown.length > 0 ? (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classBreakdown} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="class" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v/1000}k`} width={32} />
                  <Tooltip
                    contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }}
                    formatter={(v: number) => [formatCurrency(v)]}
                    labelStyle={{ color: "#475569", fontWeight: 600 }}
                  />
                  <Bar dataKey="totalCollected" name="Collected" fill="#bfdbfe" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pendingBalance" name="Pending" fill="#fed7aa" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-52 flex flex-col items-center justify-center text-slate-400 text-sm gap-2">
              <Users className="h-8 w-8 opacity-30" />
              No class data yet
            </div>
          )}
        </div>
      </div>

      {/* ── Grade Performance ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Grade Performance</h2>
            <p className="text-xs text-slate-400 mt-0.5">Click a class to see student breakdown</p>
          </div>
          <Link href="/grades" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-0.5">
            View grades <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {gradePending ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-8 w-full rounded-lg" />)}</div>
        ) : gradePerformance && gradePerformance.length > 0 ? (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-4 text-xs text-slate-400 mb-3">
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-400" />EE — Exceeds</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-blue-400" />ME — Meets</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-300" />AE — Approaches</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-rose-400" />BE — Below</span>
            </div>
            {gradePerformance.map((cls) => (
              <div
                key={cls.class}
                className="rounded-xl border border-slate-100 p-3 cursor-pointer hover:border-blue-200 hover:bg-blue-50/40 transition-all group"
                onClick={() => setDrillClass(cls.class)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700 transition-colors">{cls.class}</span>
                  <span className="text-xs text-slate-400 group-hover:text-blue-500 flex items-center gap-1">
                    {cls.total} entries <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
                <div className="flex h-2 rounded-full overflow-hidden gap-px bg-slate-100">
                  {cls.eePercent > 0 && <div className="bg-emerald-400" style={{ width: `${cls.eePercent}%` }} title={`EE: ${cls.eePercent}%`} />}
                  {cls.mePercent > 0 && <div className="bg-blue-400" style={{ width: `${cls.mePercent}%` }} title={`ME: ${cls.mePercent}%`} />}
                  {cls.aePercent > 0 && <div className="bg-amber-300" style={{ width: `${cls.aePercent}%` }} title={`AE: ${cls.aePercent}%`} />}
                  {cls.bePercent > 0 && <div className="bg-rose-400" style={{ width: `${cls.bePercent}%` }} title={`BE: ${cls.bePercent}%`} />}
                </div>
                <div className="flex gap-4 mt-1.5 text-xs">
                  <span className="text-emerald-600 font-medium">EE {cls.EE}</span>
                  <span className="text-blue-600 font-medium">ME {cls.ME}</span>
                  <span className="text-amber-600 font-medium">AE {cls.AE}</span>
                  <span className="text-rose-600 font-medium">BE {cls.BE}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400 text-sm">
            No grade data yet. Add grades in the Grades section to see performance here.
          </div>
        )}
      </div>

      {/* ── Class Performance Drill-down Modal ── */}
      <ClassPerformanceModal
        className={drillClass}
        onClose={() => setDrillClass(null)}
      />

      {/* ── Recent Payments ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">Recent Payments</h2>
            <p className="text-xs text-slate-400 mt-0.5">Latest fee transactions</p>
          </div>
          <Link href="/payments" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-0.5">
            View all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {paymentsPending ? (
          <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-10 w-full rounded-lg" />)}</div>
        ) : recentPayments && recentPayments.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100">
                <TableHead className="text-slate-400 font-medium text-xs">Student</TableHead>
                <TableHead className="text-slate-400 font-medium text-xs">Fee</TableHead>
                <TableHead className="text-slate-400 font-medium text-xs">Ref</TableHead>
                <TableHead className="text-slate-400 font-medium text-xs text-right">Amount</TableHead>
                <TableHead className="text-slate-400 font-medium text-xs">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentPayments.map((p) => (
                <TableRow
                  key={p.id}
                  className="cursor-pointer hover:bg-slate-50 transition-colors border-slate-50"
                  onClick={() => setLocation(`/invoices/${p.invoiceId}`)}
                >
                  <TableCell className="font-medium text-slate-800 text-sm">
                    <div>{p.studentName}</div>
                    <div className="text-xs text-slate-400">{p.admissionNumber} · {p.class}</div>
                  </TableCell>
                  <TableCell className="text-slate-500 text-sm">{p.feeStructureName}</TableCell>
                  <TableCell className="font-mono text-xs text-slate-400">{p.transactionId}</TableCell>
                  <TableCell className="text-right font-semibold text-emerald-600 text-sm">{formatCurrency(p.amount)}</TableCell>
                  <TableCell className="text-slate-400 text-xs">{formatDate(p.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="text-center py-8 text-slate-400 text-sm">No recent payments found.</div>
        )}
      </div>
    </div>
  );
}

function KpiCard({
  label, value, subtext, icon, iconBg, accent, href, loading,
}: {
  label: string;
  value?: string | number;
  subtext: string;
  icon: React.ReactNode;
  iconBg: string;
  accent: string;
  href: string;
  loading: boolean;
}) {
  return (
    <Link href={href}>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 cursor-pointer hover:shadow-md hover:border-slate-200 transition-all group">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-slate-400">{label}</span>
          <div className={`w-8 h-8 rounded-xl ${iconBg} flex items-center justify-center`}>
            {icon}
          </div>
        </div>
        {loading ? (
          <Skeleton className="h-7 w-28 rounded-lg" />
        ) : (
          <>
            <div className="text-2xl font-bold text-slate-800 tracking-tight">{value ?? "—"}</div>
            <p className={`text-xs ${accent} mt-1.5 flex items-center gap-0.5 group-hover:underline`}>
              {subtext} <ChevronRight className="h-3 w-3" />
            </p>
          </>
        )}
      </div>
    </Link>
  );
}

function InvoiceStatus({
  label, value, note, color, bg, border, icon, href, loading,
}: {
  label: string;
  value: number;
  note: string;
  color: string;
  bg: string;
  border: string;
  icon: React.ReactNode;
  href: string;
  loading: boolean;
}) {
  return (
    <Link href={href}>
      <div className={`rounded-2xl border ${border} ${bg} p-4 cursor-pointer hover:shadow-sm transition-all`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-500">{label} Invoices</span>
          {icon}
        </div>
        {loading ? (
          <Skeleton className="h-7 w-12 rounded-lg" />
        ) : (
          <>
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <p className="text-xs text-slate-400 mt-1">{note}</p>
          </>
        )}
      </div>
    </Link>
  );
}

const GRADE_BADGE: Record<string, { label: string; cls: string }> = {
  EE: { label: "EE", cls: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  ME: { label: "ME", cls: "bg-blue-100 text-blue-700 border-blue-200" },
  AE: { label: "AE", cls: "bg-amber-100 text-amber-700 border-amber-200" },
  BE: { label: "BE", cls: "bg-rose-100 text-rose-700 border-rose-200" },
};

function ClassPerformanceModal({
  className,
  onClose,
}: {
  className: string | null;
  onClose: () => void;
}) {
  const { data: students, isPending } = useGetClassPerformance(
    { class: className ?? "" },
    { query: { enabled: !!className } }
  );

  const eeStudents = students?.filter((s) => s.overall === "EE") ?? [];
  const meStudents = students?.filter((s) => s.overall === "ME") ?? [];
  const aeStudents = students?.filter((s) => s.overall === "AE") ?? [];
  const beStudents = students?.filter((s) => s.overall === "BE") ?? [];

  return (
    <Dialog open={!!className} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-blue-600" />
            {className} — Student Performance
          </DialogTitle>
        </DialogHeader>

        {isPending ? (
          <div className="space-y-3 py-4">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full rounded-lg" />)}
          </div>
        ) : !students || students.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-sm">
            No students found in this class.
          </div>
        ) : (
          <div className="space-y-5 py-2">
            {/* Summary badges */}
            <div className="grid grid-cols-4 gap-3">
              {[
                { grade: "EE", count: eeStudents.length, label: "Excelling", bg: "bg-emerald-50", border: "border-emerald-100", text: "text-emerald-700" },
                { grade: "ME", count: meStudents.length, label: "On Track",  bg: "bg-blue-50",   border: "border-blue-100",   text: "text-blue-700" },
                { grade: "AE", count: aeStudents.length, label: "Needs Support", bg: "bg-amber-50", border: "border-amber-100", text: "text-amber-700" },
                { grade: "BE", count: beStudents.length, label: "At Risk",   bg: "bg-rose-50",   border: "border-rose-100",   text: "text-rose-700" },
              ].map(({ grade, count, label, bg, border, text }) => (
                <div key={grade} className={`rounded-xl border ${border} ${bg} p-3 text-center`}>
                  <div className={`text-2xl font-bold ${text}`}>{count}</div>
                  <div className={`text-xs font-semibold ${text}`}>{grade}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{label}</div>
                </div>
              ))}
            </div>

            {/* Student table */}
            <div className="rounded-xl border border-slate-100 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-slate-100 bg-slate-50">
                    <TableHead className="text-xs text-slate-400 font-medium py-2.5">Rank</TableHead>
                    <TableHead className="text-xs text-slate-400 font-medium py-2.5">Student</TableHead>
                    <TableHead className="text-xs text-slate-400 font-medium py-2.5">Overall</TableHead>
                    <TableHead className="text-xs text-slate-400 font-medium py-2.5 text-right">Points</TableHead>
                    <TableHead className="text-xs text-slate-400 font-medium py-2.5 text-right">Subjects</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((s, idx) => {
                    const badge = GRADE_BADGE[s.overall] ?? GRADE_BADGE["BE"];
                    return (
                      <TableRow key={s.studentId} className="border-slate-50 hover:bg-slate-50 transition-colors">
                        <TableCell className="text-xs text-slate-400 font-medium w-10">{idx + 1}</TableCell>
                        <TableCell>
                          <div className="font-medium text-sm text-slate-800">{s.studentName}</div>
                          <div className="text-xs text-slate-400">{s.admissionNumber}</div>
                        </TableCell>
                        <TableCell>
                          {s.hasGrades ? (
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${badge.cls}`}>
                              {badge.label}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-300 italic">No grades</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right text-sm font-semibold text-slate-700">
                          {s.hasGrades ? s.gradePoints.toFixed(1) : "—"}
                        </TableCell>
                        <TableCell className="text-right text-xs text-slate-400">
                          {s.subjectCount} {s.subjectCount === 1 ? "subject" : "subjects"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
