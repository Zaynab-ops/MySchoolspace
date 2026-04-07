import {
  useGetStaffMe, useStaffLogout,
  useGetStudentsForClass, useMarkAttendance,
} from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useEffect, useState, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  GraduationCap, LogOut, Users, BookOpen,
  Loader2, Search, CheckCircle2,
  ClipboardList, Save, Calendar, UserCheck, UserX, FileText, PenLine,
} from "lucide-react";
import { formatDate } from "@/lib/format";

const GRADE_COLORS: Record<string, string> = {
  EE: "bg-green-100 text-green-800 border-green-200",
  ME: "bg-blue-100 text-blue-800 border-blue-200",
  AE: "bg-yellow-100 text-yellow-800 border-yellow-200",
  BE: "bg-red-100 text-red-800 border-red-200",
};

const ATTENDANCE_STATUS_CONFIG = {
  present: { label: "P", fullLabel: "Present", color: "bg-emerald-50 text-emerald-700 border-emerald-200", active: "bg-emerald-500 text-white border-emerald-600 shadow-sm" },
  absent:  { label: "A", fullLabel: "Absent",  color: "bg-red-50 text-red-700 border-red-200",     active: "bg-red-500 text-white border-red-600 shadow-sm" },
  late:    { label: "L", fullLabel: "Late",    color: "bg-amber-50 text-amber-700 border-amber-200", active: "bg-amber-500 text-white border-amber-600 shadow-sm" },
  excused: { label: "E", fullLabel: "Excused", color: "bg-slate-100 text-slate-500 border-slate-200", active: "bg-slate-500 text-white border-slate-600 shadow-sm" },
} as const;

type AttStatus = keyof typeof ATTENDANCE_STATUS_CONFIG;

function getGreeting(firstName: string): string {
  const hour = new Date().getHours();
  const salutation = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return `${salutation}, ${firstName}`;
}

function todayFormatted() {
  return new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

const TODAY = new Date().toISOString().split("T")[0];

export default function TeacherDashboardPage() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data, isPending, isError } = useGetStaffMe();
  const logoutMutation = useStaffLogout();
  const [studentSearch, setStudentSearch] = useState("");

  // Attendance state — date locked to today
  const [attClass, setAttClass] = useState<string>("");
  const [localStatuses, setLocalStatuses] = useState<Record<number, AttStatus>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!isPending && isError) setLocation("/teacher-login");
  }, [isPending, isError, setLocation]);

  // Set default class when data loads (locked — teacher cannot switch)
  useEffect(() => {
    if (data?.classes && data.classes.length > 0 && !attClass) {
      setAttClass(data.classes[0]);
    }
  }, [data?.classes, attClass]);

  // Attendance students query — always today
  const { data: attStudents, isPending: attLoading, refetch: refetchAtt } = useGetStudentsForClass(
    { class: attClass, date: TODAY },
    { query: { enabled: !!attClass } }
  );

  // Initialise local statuses when attStudents loads
  useEffect(() => {
    if (attStudents) {
      const map: Record<number, AttStatus> = {};
      for (const s of attStudents) {
        map[s.id] = (s.status as AttStatus) ?? "present";
      }
      setLocalStatuses(map);
      setSubmitted(attStudents.length > 0 && attStudents.every((s) => s.marked));
    }
  }, [attStudents]);

  const markAttendance = useMarkAttendance();

  const handleSubmitAttendance = () => {
    if (!attClass || !attStudents) return;
    const records = attStudents.map((s) => ({
      studentId: s.id,
      status: localStatuses[s.id] ?? "present",
      notes: "",
    }));
    markAttendance.mutate(
      { data: { class: attClass, date: TODAY, records } },
      {
        onSuccess: (res) => {
          toast({ title: `Attendance saved for ${attClass}`, description: `${res.count} students marked for ${res.date}` });
          setSubmitted(true);
          refetchAtt();
          queryClient.invalidateQueries();
        },
        onError: (err) => {
          toast({ title: "Failed to save attendance", description: (err as Error).message, variant: "destructive" });
        },
      }
    );
  };

  const handleMarkAllPresent = () => {
    if (!attStudents) return;
    const map: Record<number, AttStatus> = {};
    for (const s of attStudents) map[s.id] = "present";
    setLocalStatuses(map);
  };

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

  const { staff, students, classes, grades, academicYear } = data;

  const firstName = staff.name.split(" ")[0];

  // Term display — fix "Term Term 1" → "Term 1, 2026"
  const termDisplay = (() => {
    if (!academicYear) return null;
    const termVal = String(academicYear.term ?? "").trim();
    if (!termVal) return null;
    // If term already starts with "Term", don't prepend again
    const termLabel = termVal.toLowerCase().startsWith("term") ? termVal : `Term ${termVal}`;
    // Only append year if it exists and is not null/empty
    const year = academicYear.year ? String(academicYear.year).trim() : "";
    return year ? `${termLabel}, ${year}` : termLabel;
  })();

  // Filtered students (My Students tab — teacher's class only for attendance, all for list)
  const myClassStudents = useMemo(() =>
    attClass ? students.filter(s => s.class === attClass) : students,
    [students, attClass]
  );

  const filteredStudents = myClassStudents.filter((s) => {
    return !studentSearch || s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.admissionNumber.toLowerCase().includes(studentSearch.toLowerCase());
  });

  // Attendance quick counts from local state
  const presentCount = Object.values(localStatuses).filter((s) => s === "present").length;
  const absentCount = Object.values(localStatuses).filter((s) => s === "absent").length;
  const lateCount = Object.values(localStatuses).filter((s) => s === "late").length;

  // Today's confirmed attendance (from the API data, not local state)
  const presentToday = attStudents?.filter(s => s.marked && s.status === "present").length ?? 0;
  const absentToday = attStudents?.filter(s => s.marked && s.status === "absent").length ?? 0;

  // CBC / grades pending for this teacher's class
  const gradedStudentIds = useMemo(() => new Set(grades.map(g => g.studentId)), [grades]);
  const cbcReportsPending = myClassStudents.filter(s => !gradedStudentIds.has(s.id)).length;
  const gradesToSubmit = useMemo(() => {
    const subjectIds = [...new Set(grades.map(g => g.subjectId).filter(Boolean))];
    const subjectCount = Math.max(subjectIds.length, 1);
    const existingGradeEntries = grades.filter(g => myClassStudents.some(s => s.id === g.studentId)).length;
    return Math.max(0, myClassStudents.length * subjectCount - existingGradeEntries);
  }, [grades, myClassStudents]);

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      {/* ── Header ── */}
      <header className="bg-indigo-900 text-white sticky top-0 z-10 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-1.5 rounded-lg">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm">Teacher Portal</div>
              <div className="text-xs text-indigo-300">
                {getGreeting(firstName)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {termDisplay && (
              <Badge className="bg-white/10 text-indigo-100 border-white/20 hidden sm:flex">
                {termDisplay}
              </Badge>
            )}
            <Button
              variant="outline" size="sm" onClick={handleLogout}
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

        {/* ── KPI Cards: attendance + academic, no financial data ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-emerald-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <UserCheck className="h-5 w-5 text-emerald-700" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">
                    {attLoading ? <Loader2 className="h-5 w-5 animate-spin text-slate-300" /> : presentToday}
                  </div>
                  <div className="text-xs text-muted-foreground">Present today</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center flex-shrink-0">
                  <UserX className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">
                    {attLoading ? <Loader2 className="h-5 w-5 animate-spin text-slate-300" /> : absentToday}
                  </div>
                  <div className="text-xs text-muted-foreground">Absent today</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{cbcReportsPending}</div>
                  <div className="text-xs text-muted-foreground">CBC reports pending</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-indigo-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                  <PenLine className="h-5 w-5 text-indigo-700" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{gradesToSubmit}</div>
                  <div className="text-xs text-muted-foreground">Grades to submit</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Main tabs ── */}
        <Tabs defaultValue="attendance">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger value="attendance" className="gap-2">
              <ClipboardList className="h-4 w-4" /> Attendance
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-2">
              <Users className="h-4 w-4" /> My Students
            </TabsTrigger>
            {grades.length > 0 && (
              <TabsTrigger value="grades" className="gap-2">
                <BookOpen className="h-4 w-4" /> Grades
              </TabsTrigger>
            )}
          </TabsList>

          {/* ── Attendance tab ── */}
          <TabsContent value="attendance" className="mt-4">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <ClipboardList className="h-4 w-4 text-indigo-600" /> Mark Attendance
                      {attClass && (
                        <Badge variant="secondary" className="ml-1 font-semibold">{attClass}</Badge>
                      )}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {todayFormatted()}
                    </p>
                  </div>

                  {/* Mark all present — top-right */}
                  {attStudents && attStudents.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-emerald-700 border-emerald-200 hover:bg-emerald-50 gap-1.5 shrink-0"
                      onClick={handleMarkAllPresent}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark all present
                    </Button>
                  )}
                </div>

                {/* Running count summary */}
                {attStudents && attStudents.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
                      ✓ Present: {presentCount}
                    </span>
                    <span className="text-xs bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-full font-medium">
                      ✗ Absent: {absentCount}
                    </span>
                    {lateCount > 0 && (
                      <span className="text-xs bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-1 rounded-full font-medium">
                        ⏰ Late: {lateCount}
                      </span>
                    )}
                    {submitted && (
                      <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 px-2.5 py-1 rounded-full font-medium">
                        ✓ Saved
                      </span>
                    )}
                  </div>
                )}
              </CardHeader>

              <CardContent>
                {!attClass ? (
                  <div className="text-center py-10 text-muted-foreground">No class assigned.</div>
                ) : attLoading ? (
                  <div className="space-y-2">
                    {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 w-full rounded-xl" />)}
                  </div>
                ) : !attStudents || attStudents.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No students in {attClass}.</div>
                ) : (
                  <>
                    <div className="space-y-1.5 mb-5">
                      {attStudents.map((student, idx) => {
                        const currentStatus = localStatuses[student.id] ?? "present";
                        return (
                          <div
                            key={student.id}
                            className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-slate-100 hover:bg-slate-50/80 transition-colors"
                          >
                            {/* Row number */}
                            <span className="text-xs text-slate-300 w-5 text-right flex-shrink-0 select-none">{idx + 1}</span>
                            {/* Student info */}
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-sm text-slate-800 leading-tight">{student.name}</div>
                              <div className="text-xs text-slate-400">{student.admissionNumber}</div>
                            </div>
                            {/* P / A / L / E buttons */}
                            <div className="flex gap-1 flex-shrink-0">
                              {(Object.keys(ATTENDANCE_STATUS_CONFIG) as AttStatus[]).map((s) => {
                                const cfg = ATTENDANCE_STATUS_CONFIG[s];
                                const isActive = currentStatus === s;
                                return (
                                  <button
                                    key={s}
                                    onClick={() => setLocalStatuses((prev) => ({ ...prev, [student.id]: s }))}
                                    title={cfg.fullLabel}
                                    className={`text-xs font-bold w-8 h-8 rounded-lg border transition-all ${
                                      isActive ? cfg.active : cfg.color + " hover:opacity-80"
                                    }`}
                                  >
                                    {cfg.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <Button
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
                      onClick={handleSubmitAttendance}
                      disabled={markAttendance.isPending}
                    >
                      {markAttendance.isPending ? (
                        <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
                      ) : submitted ? (
                        <><CheckCircle2 className="h-4 w-4" /> Update Attendance</>
                      ) : (
                        <><Save className="h-4 w-4" /> Submit Attendance for {attClass}</>
                      )}
                    </Button>

                    {submitted && (
                      <p className="text-center text-xs text-emerald-600 mt-2 font-medium">
                        ✓ Attendance saved — you can still make corrections above
                      </p>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── My Students tab ── */}
          <TabsContent value="students" className="mt-4">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                  <div>
                    <CardTitle className="text-base">My Students</CardTitle>
                    {attClass && <p className="text-xs text-muted-foreground mt-0.5">{attClass} · {myClassStudents.length} students</p>}
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name or admission no..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="pl-9 h-9"
                    />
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
                        <TableHead>#</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Admission No.</TableHead>
                        <TableHead>Stream</TableHead>
                        <TableHead>Parent Phone</TableHead>
                        <TableHead>CBC Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student, idx) => {
                        const hasGrades = gradedStudentIds.has(student.id);
                        return (
                          <TableRow key={student.id}>
                            <TableCell className="text-muted-foreground text-sm">{idx + 1}</TableCell>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{student.admissionNumber}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{student.stream ?? "—"}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{student.parentPhone ?? "—"}</TableCell>
                            <TableCell>
                              {hasGrades ? (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Graded</span>
                              ) : (
                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Pending</span>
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

          {/* ── Grades tab ── */}
          {grades.length > 0 && (
            <TabsContent value="grades" className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <BookOpen className="h-5 w-5" /> Grade Records
                    {attClass && <Badge variant="secondary">{attClass}</Badge>}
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
                      {grades
                        .filter(g => myClassStudents.some(s => s.id === g.studentId))
                        .map((g) => {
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
      </main>
    </div>
  );
}
