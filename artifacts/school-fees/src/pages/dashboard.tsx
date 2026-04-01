import { formatCurrency, formatDate } from "@/lib/format";
import { useGetDashboardSummary, useGetRecentPayments, useGetClassBreakdown, getGetDashboardSummaryQueryKey, getGetRecentPaymentsQueryKey, getGetClassBreakdownQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Users, DollarSign, AlertCircle, FileText } from "lucide-react";

export default function DashboardPage() {
  const { data: summary, isPending: summaryPending } = useGetDashboardSummary();
  const { data: recentPayments, isPending: paymentsPending } = useGetRecentPayments();
  const { data: classBreakdown, isPending: breakdownPending } = useGetClassBreakdown();

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-sidebar-foreground">Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Total Students" 
          value={summary?.totalStudents} 
          icon={<Users className="h-4 w-4 text-muted-foreground" />} 
          loading={summaryPending} 
        />
        <StatCard 
          title="Fees Collected" 
          value={summary?.totalFeesCollected ? formatCurrency(summary.totalFeesCollected) : undefined} 
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />} 
          loading={summaryPending} 
        />
        <StatCard 
          title="Pending Balance" 
          value={summary?.totalPendingBalance ? formatCurrency(summary.totalPendingBalance) : undefined} 
          icon={<AlertCircle className="h-4 w-4 text-destructive" />} 
          loading={summaryPending} 
        />
        <StatCard 
          title="Paid Invoices" 
          value={summary ? `${summary.invoicesPaid} / ${summary.totalInvoices}` : undefined} 
          icon={<FileText className="h-4 w-4 text-muted-foreground" />} 
          loading={summaryPending} 
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Class Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            {breakdownPending ? (
              <Skeleton className="h-[300px] w-full" />
            ) : classBreakdown && classBreakdown.length > 0 ? (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={classBreakdown} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="class" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `KES ${value / 1000}k`} />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--muted))'}}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}
                    />
                    <Legend />
                    <Bar dataKey="totalCollected" name="Collected" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="pendingBalance" name="Pending" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No class data available.
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Payments</CardTitle>
          </CardHeader>
          <CardContent>
            {paymentsPending ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
              </div>
            ) : recentPayments && recentPayments.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentPayments.slice(0, 5).map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">
                        <div>{payment.studentName}</div>
                        <div className="text-xs text-muted-foreground">{payment.admissionNumber} • {payment.class}</div>
                      </TableCell>
                      <TableCell className="font-bold text-green-600 dark:text-green-500">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDate(payment.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No recent payments found.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, loading }: { title: string, value?: string | number, icon: React.ReactNode, loading: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-[100px]" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );
}