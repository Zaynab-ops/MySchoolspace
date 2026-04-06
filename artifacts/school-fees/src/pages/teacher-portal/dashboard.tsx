import { useGetStaffMe, useStaffLogout } from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GraduationCap, LogOut, Users, BookOpen, DollarSign,
  Loader2, Search, TrendingUp, AlertCircle, CheckCircle2,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/format";

const GRADE_COLORS: Record<string, string> = {
  EE: "bg-green-100 text-green-800 border-green-200",
  ME: "bg-blue-100 text-blue-800 border-blue-200",
  AE: "bg-yellow-100 text-yellow-800 border-yellow-200",
  BE: "bg-red-100 text-red-800 border-red-200",
};

const STATUS_COLORS: Record<string, string> = {
  paid: "bg-green-100 text-green-700",
  partial: "bg-yellow-100 text-yellow-700",
  pending: "bg-red-100 text-red-700",
};

export default function TeacherDashboardPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useGetStaffMe();
  const logoutMutation = useStaffLogout();
  const [studentSearch, setStudentSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");

  useEffect(() => {
    if (!isPending && isError) setLocation("/teacher-login");
  }, [isPending, isError, setLocation]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => { queryClient.clear(); setLocation("/teacher-login"); },
    });
  };

  if (isPending) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }
  if (!data) return null;

  const { staff, students, classes, grades, invoices, academicYear } = data;

  const filteredStudents = students.filter((s) => {
    const matchClass = classFilter === "all" || s.class === classFilter;
    const matchSearch = !studentSearch || s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.admissionNumber.toLowerCase().includes(studentSearch.toLowerCase());
    return matchClass && matchSearch;
  });

  // Fee summary
  const pending = invoices.filter((i) => i.status === "pending").length;
  const partial = invoices.filter((i) => i.status === "partial").length;
  const paid = invoices.filter((i) => i.status === "paid").length;
  const totalCollected = invoices.reduce((a, i) => a + i.amountPaid, 0);
  const totalOutstanding = invoices.reduce((a, i) => a + (i.amount - i.amountPaid), 0);

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      {/* Header */}
      <header className="bg-indigo-900 text-white sticky top-0 z-10 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-1.5 rounded-lg">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm">Teacher Portal</div>
              <div className="text-xs text-indigo-300">
                {staff.name} · {staff.role.charAt(0).toUpperCase() + staff.role.slice(1)}
                {staff.subject ? ` · ${staff.subject}` : ""}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {academicYear && (
              <Badge className="bg-white/10 text-indigo-100 border-white/20 hidden sm:flex">
                {academicYear.name} · Term {academicYear.term}
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="border-white/20 text-white hover:bg-white/10 hover:text-white"
            >
              {logoutMutation.isPending
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <><LogOut className="mr-2 h-4 w-4" />Logout</>}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* KPI cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-indigo-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                  <Users className="h-5 w-5 text-indigo-700" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{students.length}</div>
                  <div className="text-xs text-muted-foreground">Total Students</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-emerald-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{paid}</div>
                  <div className="text-xs text-muted-foreground">Fees Cleared</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-orange-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{pending + partial}</div>
                  <div className="text-xs text-muted-foreground">Outstanding</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-blue-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <div className="text-lg font-extrabold text-slate-800">{formatCurrency(totalCollected)}</div>
                  <div className="text-xs text-muted-foreground">Total Collected</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main tabs */}
        <Tabs defaultValue="students">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger value="students" className="gap-2">
              <Users className="h-4 w-4" /> My Students
            </TabsTrigger>
            <TabsTrigger value="fees" className="gap-2">
              <DollarSign className="h-4 w-4" /> Fee Status
            </TabsTrigger>
            {grades.length > 0 && (
              <TabsTrigger value="grades" className="gap-2">
                <BookOpen className="h-4 w-4" /> Grades
              </TabsTrigger>
            )}
          </TabsList>

          {/* ── Students tab ── */}
          <TabsContent value="students" className="mt-4">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                  <CardTitle className="text-base">Student List</CardTitle>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by name or admission no..."
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        className="pl-9 h-9"
                      />
                    </div>
                    <select
                      value={classFilter}
                      onChange={(e) => setClassFilter(e.target.value)}
                      className="border border-input rounded-md px-3 h-9 text-sm bg-background"
                    >
                      <option value="all">All Classes</option>
                      {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredStudents.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No students found.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Admission No.</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Stream</TableHead>
                        <TableHead>Parent Phone</TableHead>
                        <TableHead>Fee Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => {
                        const studentInvoices = invoices.filter((i) => i.studentName === student.name);
                        const hasOutstanding = studentInvoices.some((i) => i.status !== "paid");
                        const feeStatus = studentInvoices.length === 0 ? "none"
                          : studentInvoices.every((i) => i.status === "paid") ? "paid"
                          : studentInvoices.some((i) => i.status === "partial") ? "partial"
                          : "pending";
                        return (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{student.admissionNumber}</TableCell>
                            <TableCell>{student.class}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{student.stream ?? "—"}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{student.parentPhone ?? "—"}</TableCell>
                            <TableCell>
                              {feeStatus === "none" ? (
                                <span className="text-xs text-muted-foreground">No invoices</span>
                              ) : (
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[feeStatus] ?? ""}`}>
                                  {feeStatus}
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Fee Status tab ── */}
          <TabsContent value="fees" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <DollarSign className="h-5 w-5" /> Fee Invoice Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                {invoices.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No invoices found for your school.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Fee</TableHead>
                        <TableHead>Due</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead className="text-right">Paid</TableHead>
                        <TableHead className="text-right">Balance</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoices.slice(0, 100).map((inv) => (
                        <TableRow key={inv.id}>
                          <TableCell className="font-medium">{inv.studentName}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{inv.class}</TableCell>
                          <TableCell className="text-sm">{inv.feeName}</TableCell>
                          <TableCell className="text-muted-foreground text-sm whitespace-nowrap">
                            {inv.dueDate ? formatDate(inv.dueDate) : "—"}
                          </TableCell>
                          <TableCell className="text-right">{formatCurrency(inv.amount)}</TableCell>
                          <TableCell className="text-right text-emerald-600">{formatCurrency(inv.amountPaid)}</TableCell>
                          <TableCell className="text-right text-red-600">{formatCurrency(inv.amount - inv.amountPaid)}</TableCell>
                          <TableCell>
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[inv.status] ?? ""}`}>
                              {inv.status}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
                {invoices.length > 100 && (
                  <p className="text-xs text-muted-foreground mt-3 text-center">Showing first 100 invoices. Log in as admin to see all.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Grades tab ── */}
          {grades.length > 0 && (
            <TabsContent value="grades" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="h-5 w-5" /> Grade Records
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {grades.map((g) => {
                        const student = students.find((s) => s.id === g.studentId);
                        return (
                          <TableRow key={g.id}>
                            <TableCell className="font-medium">{student?.name ?? `Student #${g.studentId}`}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{g.subjectName ?? "—"}</TableCell>
                            <TableCell>
                              {g.grade && (
                                <Badge className={`${GRADE_COLORS[g.grade] ?? ""} border text-xs font-bold`}>
                                  {g.grade}
                                </Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {g.score != null ? g.score : "—"}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">{g.remarks ?? "—"}</TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>

        {/* Footer note */}
        <p className="text-center text-xs text-muted-foreground pb-4">
          Teacher view — read only. Contact your school admin to make changes.
          <Link href="/" className="ml-2 text-indigo-600 hover:underline">Back to home</Link>
        </p>
      </main>
    </div>
  );
}
