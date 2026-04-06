import { formatCurrency, formatDate } from "@/lib/format";
import {
  useGetDashboardSummary, useGetRecentPayments, useGetClassBreakdown,
  useGetFeeTrends, useGetGradePerformance,
} from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line,
} from "recharts";
import {
  Users, DollarSign, AlertCircle, UserCheck, ChevronRight,
  CheckCircle2, Clock, XCircle, TrendingUp,
} from "lucide-react";
import { Link, useLocation } from "wouter";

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

      {/* ── CBC Grade Performance ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">CBC Grade Performance</h2>
            <p className="text-xs text-slate-400 mt-0.5">Distribution by class</p>
          </div>
          <Link href="/grades" className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-0.5">
            View grades <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {gradePending ? (
          <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-8 w-full rounded-lg" />)}</div>
        ) : gradePerformance && gradePerformance.length > 0 ? (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-4 text-xs text-slate-400 mb-1">
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-emerald-400" />EE — Exceeds</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-blue-400" />ME — Meets</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-amber-300" />AE — Approaches</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-sm bg-rose-400" />BE — Below</span>
            </div>
            {gradePerformance.map((cls) => (
              <div key={cls.class}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-700">{cls.class}</span>
                  <span className="text-xs text-slate-400">{cls.total} entries</span>
                </div>
                <div className="flex h-2.5 rounded-full overflow-hidden gap-px bg-slate-100">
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
