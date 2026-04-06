import { formatCurrency, formatDate } from "@/lib/format";
import { useGetDashboardSummary, useGetRecentPayments, useGetClassBreakdown, useGetFeeTrends, useGetGradePerformance } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Users, DollarSign, AlertCircle, UserCheck, ChevronRight, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const { data: summary, isPending: summaryPending } = useGetDashboardSummary();
  const { data: recentPayments, isPending: paymentsPending } = useGetRecentPayments();
  const { data: classBreakdown, isPending: breakdownPending } = useGetClassBreakdown();
  const { data: feeTrends, isPending: trendsPending } = useGetFeeTrends();
  const { data: gradePerformance, isPending: gradePending } = useGetGradePerformance();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Students"
          value={summary?.totalStudents}
          icon={<Users className="h-4 w-4 text-muted-foreground" />}
          loading={summaryPending}
          href="/students"
          hint="View all students"
        />
        <StatCard
          title="Active Staff"
          value={summary?.totalStaff}
          icon={<UserCheck className="h-4 w-4 text-muted-foreground" />}
          loading={summaryPending}
          href="/staff"
          hint="View staff list"
        />
        <StatCard
          title="Fees Collected"
          value={summary?.totalFeesCollected ? formatCurrency(summary.totalFeesCollected) : undefined}
          icon={<DollarSign className="h-4 w-4 text-green-500" />}
          loading={summaryPending}
          href="/payments"
          hint="View all payments"
        />
        <StatCard
          title="Pending Balance"
          value={summary?.totalPendingBalance ? formatCurrency(summary.totalPendingBalance) : undefined}
          icon={<AlertCircle className="h-4 w-4 text-destructive" />}
          loading={summaryPending}
          href="/invoices?status=pending"
          hint="View pending invoices"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatusCard
          title="Paid"
          value={summary?.invoicesPaid ?? 0}
          subtitle="Invoices fully paid"
          icon={<CheckCircle2 className="h-5 w-5 text-green-500" />}
          valueClass="text-green-600"
          loading={summaryPending}
          href="/invoices?status=paid"
        />
        <StatusCard
          title="Partial"
          value={summary?.invoicesPartial ?? 0}
          subtitle="Partially paid"
          icon={<Clock className="h-5 w-5 text-yellow-500" />}
          valueClass="text-yellow-600"
          loading={summaryPending}
          href="/invoices?status=partial"
        />
        <StatusCard
          title="Pending"
          value={summary?.invoicesPending ?? 0}
          subtitle="No payment yet"
          icon={<XCircle className="h-5 w-5 text-red-500" />}
          valueClass="text-red-600"
          loading={summaryPending}
          href="/invoices?status=pending"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Fee Collection Trend (6 Months)</CardTitle></CardHeader>
          <CardContent className="pl-2">
            {trendsPending ? <Skeleton className="h-[250px] w-full" /> : feeTrends && feeTrends.length > 0 ? (
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={feeTrends} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v/1000}k`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)', fontSize: 12 }} formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Line type="monotone" dataKey="collected" name="Collected" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="expected" name="Expected" stroke="hsl(var(--chart-4))" strokeWidth={2} dot={false} strokeDasharray="5 5" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No trend data yet</div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Class Breakdown</CardTitle></CardHeader>
          <CardContent className="pl-2">
            {breakdownPending ? <Skeleton className="h-[250px] w-full" /> : classBreakdown && classBreakdown.length > 0 ? (
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={classBreakdown} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="class" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v/1000}k`} />
                    <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)', fontSize: 12 }} formatter={(v: number) => formatCurrency(v)} />
                    <Legend />
                    <Bar dataKey="totalCollected" name="Collected" fill="hsl(var(--chart-2))" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="pendingBalance" name="Pending" fill="hsl(var(--chart-4))" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">No class data yet</div>}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>CBC Academic Performance by Class</CardTitle>
          <Link href="/grades">
            <span className="text-sm text-primary flex items-center gap-1 hover:underline cursor-pointer">
              View grades <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        </CardHeader>
        <CardContent>
          {gradePending ? (
            <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : gradePerformance && gradePerformance.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-3 rounded-sm bg-green-500" />EE — Exceeds Expectation</span>
                <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-3 rounded-sm bg-blue-500" />ME — Meets Expectation</span>
                <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-3 rounded-sm bg-yellow-400" />AE — Approaches Expectation</span>
                <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-3 rounded-sm bg-red-400" />BE — Below Expectation</span>
              </div>
              {gradePerformance.map((cls) => (
                <div key={cls.class}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{cls.class}</span>
                    <span className="text-xs text-muted-foreground">{cls.total} grade entries</span>
                  </div>
                  <div className="flex h-5 rounded-md overflow-hidden gap-px bg-muted">
                    {cls.eePercent > 0 && (
                      <div
                        className="bg-green-500 flex items-center justify-center text-[10px] text-white font-bold"
                        style={{ width: `${cls.eePercent}%` }}
                        title={`EE: ${cls.EE} (${cls.eePercent}%)`}
                      >
                        {cls.eePercent >= 8 ? `${cls.eePercent}%` : ""}
                      </div>
                    )}
                    {cls.mePercent > 0 && (
                      <div
                        className="bg-blue-500 flex items-center justify-center text-[10px] text-white font-bold"
                        style={{ width: `${cls.mePercent}%` }}
                        title={`ME: ${cls.ME} (${cls.mePercent}%)`}
                      >
                        {cls.mePercent >= 8 ? `${cls.mePercent}%` : ""}
                      </div>
                    )}
                    {cls.aePercent > 0 && (
                      <div
                        className="bg-yellow-400 flex items-center justify-center text-[10px] text-slate-800 font-bold"
                        style={{ width: `${cls.aePercent}%` }}
                        title={`AE: ${cls.AE} (${cls.aePercent}%)`}
                      >
                        {cls.aePercent >= 8 ? `${cls.aePercent}%` : ""}
                      </div>
                    )}
                    {cls.bePercent > 0 && (
                      <div
                        className="bg-red-400 flex items-center justify-center text-[10px] text-white font-bold"
                        style={{ width: `${cls.bePercent}%` }}
                        title={`BE: ${cls.BE} (${cls.bePercent}%)`}
                      >
                        {cls.bePercent >= 8 ? `${cls.bePercent}%` : ""}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-3 mt-1 text-xs text-muted-foreground">
                    <span className="text-green-600 font-medium">EE {cls.EE}</span>
                    <span className="text-blue-600 font-medium">ME {cls.ME}</span>
                    <span className="text-yellow-600 font-medium">AE {cls.AE}</span>
                    <span className="text-red-600 font-medium">BE {cls.BE}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No grade data yet. Add grades in the Grades section to see class performance here.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Payments</CardTitle>
          <Link href="/payments">
            <span className="text-sm text-primary flex items-center gap-1 hover:underline cursor-pointer">
              View all <ChevronRight className="h-4 w-4" />
            </span>
          </Link>
        </CardHeader>
        <CardContent>
          {paymentsPending ? (
            <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : recentPayments && recentPayments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Fee Structure</TableHead>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentPayments.map((p) => (
                  <TableRow
                    key={p.id}
                    className="cursor-pointer hover:bg-muted/60 transition-colors"
                    onClick={() => setLocation(`/invoices/${p.invoiceId}`)}
                  >
                    <TableCell className="font-medium">
                      <div>{p.studentName}</div>
                      <div className="text-xs text-muted-foreground">{p.admissionNumber} · {p.class}</div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{p.feeStructureName}</TableCell>
                    <TableCell className="font-mono text-xs">{p.transactionId}</TableCell>
                    <TableCell className="text-right font-bold text-green-600">{formatCurrency(p.amount)}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{formatDate(p.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : <div className="text-center py-8 text-muted-foreground">No recent payments found.</div>}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title, value, icon, loading, href, hint,
}: {
  title: string;
  value?: string | number;
  icon: React.ReactNode;
  loading: boolean;
  href: string;
  hint: string;
}) {
  return (
    <Link href={href}>
      <Card className="cursor-pointer hover:shadow-md hover:border-primary/40 transition-all group">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {icon}
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-8 w-[100px]" />
          ) : (
            <>
              <div className="text-2xl font-bold">{value ?? "—"}</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1 group-hover:text-primary transition-colors">
                {hint} <ChevronRight className="h-3 w-3" />
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function StatusCard({
  title, value, subtitle, icon, valueClass, loading, href,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ReactNode;
  valueClass: string;
  loading: boolean;
  href: string;
}) {
  return (
    <Link href={href}>
      <Card className="cursor-pointer hover:shadow-md hover:border-primary/40 transition-all group">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          {icon}
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-8 w-16" />
          ) : (
            <>
              <div className={`text-2xl font-bold ${valueClass}`}>{value}</div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1 group-hover:text-primary transition-colors">
                {subtitle} <ChevronRight className="h-3 w-3" />
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
