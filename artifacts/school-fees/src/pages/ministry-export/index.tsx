import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download, Users, School, BookOpen, BarChart3, Loader2, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { useLang } from "@/lib/i18n";

interface EmisReport {
  school: { name: string; address?: string; phone?: string; email?: string };
  academicYear: string | null;
  generatedAt: string;
  summary: { totalStudents: number; totalMale: number; totalFemale: number; totalClasses: number };
  enrollment: Array<{ class: string; total: number; male: number; female: number; other: number }>;
  attendance: Array<{ class: string; presentDays: number; absentDays: number; attendanceRate: number }>;
  gradePerformance: Array<{ class: string; avgScore: number; total: number; aCount: number; bCount: number; cCount: number; dCount: number }>;
}

function downloadCSV(filename: string, rows: string[][]) {
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function MinistryExportPage() {
  const { t } = useLang();

  const { data: report, isPending, isError } = useQuery<EmisReport>({
    queryKey: ["/api/ministry/emis-report"],
    queryFn: async () => {
      const res = await fetch("/api/ministry/emis-report", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to load report");
      return res.json() as Promise<EmisReport>;
    },
  });

  const handleDownloadEnrollment = () => {
    if (!report) return;
    const headers = ["Class", "Total", "Male", "Female", "Other"];
    const rows = report.enrollment.map(r => [r.class, r.total, r.male, r.female, r.other].map(String));
    downloadCSV(`${report.school.name}_enrollment_${new Date().toISOString().split("T")[0]}.csv`, [headers, ...rows]);
  };

  const handleDownloadAttendance = () => {
    if (!report) return;
    const headers = ["Class", "Present Days", "Absent Days", "Attendance Rate (%)"];
    const rows = report.attendance.map(r => [r.class, r.presentDays, r.absentDays, r.attendanceRate].map(String));
    downloadCSV(`${report.school.name}_attendance_${new Date().toISOString().split("T")[0]}.csv`, [headers, ...rows]);
  };

  const handleDownloadGrades = () => {
    if (!report) return;
    const headers = ["Class", "Total Records", "Avg Score", "A Count", "B Count", "C Count", "D Count"];
    const rows = report.gradePerformance.map(r => [r.class, r.total, r.avgScore, r.aCount, r.bCount, r.cCount, r.dCount].map(String));
    downloadCSV(`${report.school.name}_grades_${new Date().toISOString().split("T")[0]}.csv`, [headers, ...rows]);
  };

  const handleDownloadAll = () => {
    if (!report) return;
    const now = new Date().toISOString().split("T")[0];
    const allRows: string[][] = [
      [`SOMALILAND MINISTRY OF EDUCATION — EMIS REPORT`],
      [`School: ${report.school.name}`],
      [`Address: ${report.school.address ?? "N/A"}`],
      [`Academic Year: ${report.academicYear ?? "N/A"}`],
      [`Generated: ${new Date(report.generatedAt).toLocaleString("en-GB")}`],
      [],
      ["SECTION 1: ENROLLMENT SUMMARY"],
      ["Total Students", String(report.summary.totalStudents)],
      ["Total Male", String(report.summary.totalMale)],
      ["Total Female", String(report.summary.totalFemale)],
      ["Total Classes", String(report.summary.totalClasses)],
      [],
      ["SECTION 2: ENROLLMENT BY CLASS"],
      ["Class", "Total", "Male", "Female", "Other"],
      ...report.enrollment.map(r => [r.class, r.total, r.male, r.female, r.other].map(String)),
      [],
      ...(report.attendance.length > 0 ? [
        ["SECTION 3: ATTENDANCE (Last 30 Days)"],
        ["Class", "Present", "Absent", "Attendance Rate (%)"],
        ...report.attendance.map(r => [r.class, r.presentDays, r.absentDays, r.attendanceRate].map(String)),
        [],
      ] : []),
      ...(report.gradePerformance.length > 0 ? [
        ["SECTION 4: ACADEMIC PERFORMANCE"],
        ["Class", "Total Records", "Avg Score", "Grade A", "Grade B", "Grade C", "Grade D"],
        ...report.gradePerformance.map(r => [r.class, r.total, r.avgScore, r.aCount, r.bCount, r.cCount, r.dCount].map(String)),
      ] : []),
    ];
    downloadCSV(`${report.school.name}_EMIS_Report_${now}.csv`, allRows);
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !report) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">{t("ministryExport")}</h1>
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="pt-6 text-center text-muted-foreground">Failed to load EMIS report data.</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("ministryExport")}</h1>
          <p className="text-muted-foreground mt-1">
            Somaliland Ministry of Education — EMIS export for{" "}
            <span className="font-medium text-foreground">{report.school.name}</span>
            {report.academicYear && <>, {report.academicYear}</>}
          </p>
        </div>
        <Button onClick={handleDownloadAll} className="flex items-center gap-2 bg-blue-900 hover:bg-blue-800">
          <Download className="h-4 w-4" />
          Download Full EMIS Report
        </Button>
      </div>

      {/* Ministry compliance badge */}
      <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
        <CheckCircle2 className="h-5 w-5 text-emerald-600 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-emerald-800">EMIS Compatible Format</p>
          <p className="text-xs text-emerald-700 mt-0.5">
            This export is formatted to match the Somaliland Ministry of Education's Education Management Information System (EMIS) reporting requirements.
          </p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: t("totalStudents"), value: report.summary.totalStudents, icon: Users, color: "text-blue-600 bg-blue-50" },
          { label: t("totalMale"), value: report.summary.totalMale, icon: Users, color: "text-indigo-600 bg-indigo-50" },
          { label: t("totalFemale"), value: report.summary.totalFemale, icon: Users, color: "text-pink-600 bg-pink-50" },
          { label: t("totalClasses"), value: report.summary.totalClasses, icon: School, color: "text-emerald-600 bg-emerald-50" },
        ].map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardContent className="pt-5 pb-4">
              <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center mb-3`}>
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed tabs */}
      <Tabs defaultValue="enrollment">
        <TabsList>
          <TabsTrigger value="enrollment" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            {t("enrollment")}
          </TabsTrigger>
          {report.attendance.length > 0 && (
            <TabsTrigger value="attendance" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              {t("attendance")}
            </TabsTrigger>
          )}
          {report.gradePerformance.length > 0 && (
            <TabsTrigger value="grades" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              {t("performance")}
            </TabsTrigger>
          )}
        </TabsList>

        {/* Enrollment */}
        <TabsContent value="enrollment">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">{t("enrollment")} by Class & Gender</CardTitle>
                <CardDescription>Total registered students grouped by class</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={handleDownloadEnrollment}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />CSV
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("class")}</TableHead>
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-center">{t("male")}</TableHead>
                    <TableHead className="text-center">{t("female")}</TableHead>
                    <TableHead className="text-center">% Girls</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.enrollment.map(row => (
                    <TableRow key={row.class}>
                      <TableCell className="font-medium">{row.class}</TableCell>
                      <TableCell className="text-center font-bold">{row.total}</TableCell>
                      <TableCell className="text-center">{row.male}</TableCell>
                      <TableCell className="text-center">{row.female}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline">
                          {row.total > 0 ? Math.round((row.female / row.total) * 100) : 0}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {/* Totals row */}
                  <TableRow className="bg-slate-50 font-bold border-t-2">
                    <TableCell>TOTAL</TableCell>
                    <TableCell className="text-center">{report.summary.totalStudents}</TableCell>
                    <TableCell className="text-center">{report.summary.totalMale}</TableCell>
                    <TableCell className="text-center">{report.summary.totalFemale}</TableCell>
                    <TableCell className="text-center">
                      <Badge>
                        {report.summary.totalStudents > 0 ? Math.round((report.summary.totalFemale / report.summary.totalStudents) * 100) : 0}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Attendance */}
        {report.attendance.length > 0 && (
          <TabsContent value="attendance">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">{t("attendance")} Summary (Last 30 Days)</CardTitle>
                  <CardDescription>Present vs absent days per class</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={handleDownloadAttendance}>
                  <FileSpreadsheet className="mr-2 h-4 w-4" />CSV
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("class")}</TableHead>
                      <TableHead className="text-center">Present Days</TableHead>
                      <TableHead className="text-center">Absent Days</TableHead>
                      <TableHead className="text-center">{t("attendanceRate")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.attendance.map(row => (
                      <TableRow key={row.class}>
                        <TableCell className="font-medium">{row.class}</TableCell>
                        <TableCell className="text-center text-green-700 font-medium">{row.presentDays}</TableCell>
                        <TableCell className="text-center text-red-600">{row.absentDays}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={row.attendanceRate >= 80 ? "default" : row.attendanceRate >= 60 ? "secondary" : "destructive"}>
                            {row.attendanceRate}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Grade Performance */}
        {report.gradePerformance.length > 0 && (
          <TabsContent value="grades">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">{t("performance")}</CardTitle>
                  <CardDescription>Grade distribution and average scores by class</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={handleDownloadGrades}>
                  <FileSpreadsheet className="mr-2 h-4 w-4" />CSV
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("class")}</TableHead>
                      <TableHead className="text-center">{t("avgScore")}</TableHead>
                      <TableHead className="text-center">A</TableHead>
                      <TableHead className="text-center">B</TableHead>
                      <TableHead className="text-center">C</TableHead>
                      <TableHead className="text-center">D</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.gradePerformance.map(row => (
                      <TableRow key={row.class}>
                        <TableCell className="font-medium">{row.class}</TableCell>
                        <TableCell className="text-center">
                          <Badge variant={row.avgScore >= 70 ? "default" : row.avgScore >= 50 ? "secondary" : "outline"}>
                            {row.avgScore}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center text-emerald-700 font-medium">{row.aCount}</TableCell>
                        <TableCell className="text-center text-blue-700">{row.bCount}</TableCell>
                        <TableCell className="text-center text-yellow-700">{row.cCount}</TableCell>
                        <TableCell className="text-center text-red-600">{row.dCount}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      <p className="text-xs text-muted-foreground">
        Generated: {new Date(report.generatedAt).toLocaleString("en-GB")} &nbsp;·&nbsp;
        School: {report.school.name} &nbsp;·&nbsp; MySchoolspace EMIS Export
      </p>
    </div>
  );
}
