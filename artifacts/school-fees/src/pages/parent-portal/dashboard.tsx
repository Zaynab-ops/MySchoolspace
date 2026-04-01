import { useGetParentMe, useParentLogout } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GraduationCap, LogOut, User, DollarSign, FileText, Loader2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";

const STATUS_BADGE: Record<string, string> = {
  paid: "bg-green-100 text-green-800",
  partial: "bg-yellow-100 text-yellow-800",
  pending: "bg-red-100 text-red-800",
};

export default function ParentDashboardPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useGetParentMe();
  const logoutMutation = useParentLogout();

  useEffect(() => {
    if (!isPending && isError) setLocation("/parent-portal/login");
  }, [isPending, isError, setLocation]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => { queryClient.clear(); setLocation("/parent-portal/login"); },
    });
  };

  if (isPending) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-[100dvh] bg-muted/20">
      <header className="bg-sidebar text-sidebar-foreground border-b border-sidebar-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/20 p-1.5 rounded-md">
              <GraduationCap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="font-bold text-sm">Parent Portal</div>
              <div className="text-xs text-sidebar-foreground/60">Welcome, {data.parent.name}</div>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} disabled={logoutMutation.isPending} className="border-sidebar-border hover:bg-sidebar-accent">
            {logoutMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><LogOut className="mr-2 h-4 w-4" />Logout</>}
          </Button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {data.children.map((child) => (
            <Card key={child.student.id} className="border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  {child.student.name}
                </CardTitle>
                <p className="text-sm text-muted-foreground">{child.student.admissionNumber} · Class {child.student.class}</p>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <div className="text-lg font-bold text-green-600">{formatCurrency(child.totalPaid)}</div>
                  <div className="text-xs text-muted-foreground">Paid</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-red-600">{formatCurrency(child.balance)}</div>
                  <div className="text-xs text-muted-foreground">Balance</div>
                </div>
                <div>
                  <div className="text-lg font-bold">{child.invoices.length}</div>
                  <div className="text-xs text-muted-foreground">Invoices</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue={data.children[0]?.student.id.toString()}>
          <TabsList>
            {data.children.map((child) => (
              <TabsTrigger key={child.student.id} value={child.student.id.toString()}>
                {child.student.name}
              </TabsTrigger>
            ))}
          </TabsList>
          {data.children.map((child) => (
            <TabsContent key={child.student.id} value={child.student.id.toString()} className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" /> Fee Invoices — {child.student.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {child.invoices.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Fee Structure</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead className="text-right">Paid</TableHead>
                          <TableHead className="text-right">Balance</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {child.invoices.map((inv) => (
                          <TableRow key={inv.id}>
                            <TableCell className="font-medium">{inv.feeStructureName}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{formatDate(inv.dueDate)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(inv.amount)}</TableCell>
                            <TableCell className="text-right text-green-600">{formatCurrency(inv.amountPaid)}</TableCell>
                            <TableCell className="text-right text-red-600">{formatCurrency(inv.amount - inv.amountPaid)}</TableCell>
                            <TableCell>
                              <span className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${STATUS_BADGE[inv.status] ?? ""}`}>
                                {inv.status}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">No invoices found for this student.</div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </main>
    </div>
  );
}
