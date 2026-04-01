import { formatCurrency, formatDate } from "@/lib/format";
import { useGetDashboardSummary, useGetRecentPayments, useGetClassBreakdown, useGetFeeTrends } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Users, DollarSign, AlertCircle, FileText, UserCheck } from "lucide-react";

export default function DashboardPage() {
  const { data: summary, isPending: summaryPending } = useGetDashboardSummary();
  const { data: recentPayments, isPending: paymentsPending } = useGetRecentPayments();
  const { data: classBreakdown, isPending: breakdownPending } = useGetClassBreakdown();
  const { data: feeTrends, isPending: trendsPending } = useGetFeeTrends();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Students" value={summary?.totalStudents} icon={<Users className="h-4 w-4 text-muted-foreground" />} loading={summaryPending} />
        <StatCard title="Active Staff" value={summary?.totalStaff} icon={<UserCheck className="h-4 w-4 text-muted-foreground" />} loading={summaryPending} />
        <StatCard title="Fees Collected" value={summary?.totalFeesCollected ? formatCurrency(summary.totalFeesCollected) : undefined} icon={<DollarSign className="h-4 w-4 text-green-500" />} loading={summaryPending} />
        <StatCard title="Pending Balance" value={summary?.totalPendingBalance ? formatCurrency(summary.totalPendingBalance) : undefined} icon={<AlertCircle className="h-4 w-4 text-destructive" />} loading={summaryPending} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm">Paid</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-green-600">{summaryPending ? <Skeleton className="h-8 w-16" /> : summary?.invoicesPaid ?? 0}</div><p className="text-xs text-muted-foreground">Invoices fully paid</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Partial</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-yellow-600">{summaryPending ? <Skeleton className="h-8 w-16" /> : summary?.invoicesPartial ?? 0}</div><p className="text-xs text-muted-foreground">Partially paid</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Pending</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-red-600">{summaryPending ? <Skeleton className="h-8 w-16" /> : summary?.invoicesPending ?? 0}</div><p className="text-xs text-muted-foreground">No payment yet</p></CardContent>
        </Card>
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
        <CardHeader><CardTitle>Recent Payments</CardTitle></CardHeader>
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
                  <TableRow key={p.id}>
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

function StatCard({ title, value, icon, loading }: { title: string; value?: string | number; icon: React.ReactNode; loading: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {loading ? <Skeleton className="h-8 w-[100px]" /> : <div className="text-2xl font-bold">{value ?? "—"}</div>}
      </CardContent>
    </Card>
  );
}
