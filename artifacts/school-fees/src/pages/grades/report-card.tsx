import { useParams } from "wouter";
import { useGetReportCard, useListAcademicYears } from "@workspace/api-client-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Printer } from "lucide-react";
import { Link } from "wouter";

type GradingSystem = "cbc" | "cbe";

const CBC_META: Record<string, { desc: string; cls: string }> = {
  EE: { desc: "Exceeding Expectation",   cls: "text-green-700 font-bold" },
  ME: { desc: "Meeting Expectation",      cls: "text-blue-700 font-bold" },
  AE: { desc: "Approaching Expectation", cls: "text-yellow-700 font-bold" },
  BE: { desc: "Below Expectation",        cls: "text-red-700 font-bold" },
};

const CBE_META: Record<string, { label: string; pts: number; cls: string }> = {
  A: { label: "Distinction", pts: 5, cls: "text-green-700 font-bold" },
  B: { label: "Merit",       pts: 4, cls: "text-blue-700 font-bold" },
  C: { label: "Credit",      pts: 3, cls: "text-yellow-700 font-bold" },
  D: { label: "Pass",        pts: 2, cls: "text-orange-700 font-bold" },
  E: { label: "Fail",        pts: 1, cls: "text-red-700 font-bold" },
};

export default function ReportCardPage() {
  const params = useParams();
  const studentId = parseInt(params.studentId as string);
  const { data: years } = useListAcademicYears();
  const [selectedYear, setSelectedYear] = useState<string>("");

  const { data: report, isPending } = useGetReportCard(studentId, {
    academicYearId: selectedYear ? parseInt(selectedYear) : undefined,
  });

  const sys: GradingSystem = (report as any)?.gradingSystem === "cbc" ? "cbc" : "cbe";

  const gradeClass = (grade: string) =>
    sys === "cbc"
      ? (CBC_META[grade]?.cls ?? "text-gray-700 font-bold")
      : (CBE_META[grade]?.cls ?? "text-gray-700 font-bold");

  const gradeDesc = (grade: string) =>
    sys === "cbc" ? CBC_META[grade]?.desc : CBE_META[grade]?.label;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4 print:hidden">
        <Link href="/grades">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Report Card</h1>
        </div>
        <div className="flex items-center gap-3">
          <Select value={selectedYear || undefined} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-44"><SelectValue placeholder="Select term" /></SelectTrigger>
            <SelectContent>{years?.map(y => <SelectItem key={y.id} value={String(y.id)}>{y.year} {y.term}</SelectItem>)}</SelectContent>
          </Select>
          <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print</Button>
        </div>
      </div>

      {isPending ? (
        <div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-64 w-full" /></div>
      ) : report ? (
        <div className="space-y-4 print:text-black">
          {/* Header Card */}
          <Card>
            <CardHeader className="text-center border-b pb-6">
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
                {sys === "cbc" ? "CBC — Competency Based Curriculum" : "CBE — Competency Based Education"}
              </div>
              <CardTitle className="text-2xl">{report.student.name}</CardTitle>
              <div className="text-muted-foreground space-y-1 mt-1">
                <p>Admission No: <strong>{report.student.admissionNumber}</strong> · Class: <strong>{report.student.class}</strong></p>
                <p className="text-lg font-semibold">{report.academicYear.year} — {report.academicYear.term}</p>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className={`grid gap-4 text-center mb-6 ${sys === "cbe" ? "grid-cols-4" : "grid-cols-3"}`}>
                {sys === "cbe" && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-3xl font-bold">{report.totalScore}</div>
                    <div className="text-sm text-muted-foreground">Total Score</div>
                  </div>
                )}
                <div className="p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold">{report.percentage}%</div>
                  <div className="text-sm text-muted-foreground">Percentage</div>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <div className={`text-3xl ${gradeClass(report.overallGrade)}`}>{report.overallGrade}</div>
                  <div className="text-sm text-muted-foreground">
                    {gradeDesc(report.overallGrade) ?? "Overall"}
                  </div>
                </div>
                {sys === "cbe" && (report as any).meanPoints && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="text-3xl font-bold">{(report as any).meanPoints}</div>
                    <div className="text-sm text-muted-foreground">Mean Points</div>
                  </div>
                )}
                {sys === "cbc" && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className={`text-lg font-semibold ${gradeClass(report.overallGrade)} leading-tight`}>
                      {CBC_META[report.overallGrade]?.desc ?? "—"}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">Performance Level</div>
                  </div>
                )}
              </div>
              {report.position && (
                <p className="text-center text-muted-foreground mb-2">Class Position: <strong>{report.position}</strong></p>
              )}
            </CardContent>
          </Card>

          {/* Subject Table */}
          <Card>
            <CardHeader>
              <CardTitle>Subject Performance</CardTitle>
              {sys === "cbc" && (
                <div className="flex gap-3 flex-wrap text-xs text-muted-foreground mt-2">
                  {Object.entries(CBC_META).map(([k, v]) => (
                    <span key={k}><strong className={v.cls}>{k}</strong> — {v.desc}</span>
                  ))}
                </div>
              )}
              {sys === "cbe" && (
                <div className="flex gap-3 flex-wrap text-xs text-muted-foreground mt-2">
                  {Object.entries(CBE_META).map(([k, v]) => (
                    <span key={k}><strong className={v.cls}>{k}</strong> — {v.label} ({v.pts} pts)</span>
                  ))}
                </div>
              )}
            </CardHeader>
            <CardContent>
              {report.grades.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead className="text-center">Score</TableHead>
                      <TableHead className="text-center">Max</TableHead>
                      <TableHead className="text-center">%</TableHead>
                      <TableHead className="text-center">Grade</TableHead>
                      <TableHead>{sys === "cbc" ? "Performance Level" : "Competency"}</TableHead>
                      {sys === "cbe" && <TableHead className="text-center">Pts</TableHead>}
                      <TableHead>Remarks</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {report.grades.map((g) => (
                      <TableRow key={g.id}>
                        <TableCell className="font-medium">{g.subjectName}</TableCell>
                        <TableCell className="text-center">{g.score}</TableCell>
                        <TableCell className="text-center text-muted-foreground">{g.maxScore}</TableCell>
                        <TableCell className="text-center">{Math.round((g.score / g.maxScore) * 100)}%</TableCell>
                        <TableCell className="text-center">
                          <span className={gradeClass(g.grade ?? "E")}>{g.grade}</span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {gradeDesc(g.grade ?? "E") ?? "—"}
                        </TableCell>
                        {sys === "cbe" && (
                          <TableCell className="text-center text-sm font-medium">
                            {CBE_META[g.grade ?? "E"]?.pts ?? "—"}
                          </TableCell>
                        )}
                        <TableCell className="text-muted-foreground text-sm">{g.remarks ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No grades recorded for this term.</div>
              )}
            </CardContent>
          </Card>

          {/* Key Legend (print-friendly) */}
          <div className="text-xs text-muted-foreground border rounded p-3 print:block">
            {sys === "cbc" ? (
              <p><strong>CBC Performance Levels:</strong> EE = Exceeding Expectation (≥76%) · ME = Meeting Expectation (51–75%) · AE = Approaching Expectation (26–50%) · BE = Below Expectation (≤25%)</p>
            ) : (
              <p><strong>CBE Competency Grades:</strong> A = Distinction (≥75%, 5pts) · B = Merit (60–74%, 4pts) · C = Credit (45–59%, 3pts) · D = Pass (30–44%, 2pts) · E = Fail (&lt;30%, 1pt)</p>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-20 text-muted-foreground">
          <p>No report card found. Select a term above or add grades first.</p>
        </div>
      )}
    </div>
  );
}
