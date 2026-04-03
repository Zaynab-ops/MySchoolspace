import { useParams } from "wouter";
import { useGetReportCard, useListAcademicYears } from "@workspace/api-client-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Printer } from "lucide-react";
import { Link } from "wouter";

const CBC_META: Record<string, { desc: string; cls: string }> = {
  EE: { desc: "Exceeding Expectation",   cls: "text-green-700 font-bold" },
  ME: { desc: "Meeting Expectation",      cls: "text-blue-700 font-bold" },
  AE: { desc: "Approaching Expectation", cls: "text-yellow-700 font-bold" },
  BE: { desc: "Below Expectation",        cls: "text-red-700 font-bold" },
};

export default function ReportCardPage() {
  const params = useParams();
  const studentId = parseInt(params.studentId as string);
  const { data: years } = useListAcademicYears();
  const [selectedYear, setSelectedYear] = useState<string>("");

  const { data: report, isPending } = useGetReportCard(studentId, {
    academicYearId: selectedYear ? parseInt(selectedYear) : undefined,
  });

  const gradeClass = (grade: string) => CBC_META[grade]?.cls ?? "text-gray-700 font-bold";
  const gradeDesc = (grade: string) => CBC_META[grade]?.desc;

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
                CBC — Competency Based Curriculum
              </div>
              <CardTitle className="text-2xl">{report.student.name}</CardTitle>
              <div className="text-muted-foreground space-y-1 mt-1">
                <p>Admission No: <strong>{report.student.admissionNumber}</strong> · Class: <strong>{report.student.class}</strong></p>
                <p className="text-lg font-semibold">{report.academicYear.year} — {report.academicYear.term}</p>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid gap-4 text-center mb-6 grid-cols-3">
                <div className="p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold">{report.totalScore}</div>
                  <div className="text-sm text-muted-foreground">Total Score</div>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <div className="text-3xl font-bold">{report.percentage}%</div>
                  <div className="text-sm text-muted-foreground">Percentage</div>
                </div>
                <div className="p-4 bg-muted rounded-lg">
                  <div className={`text-3xl ${gradeClass(report.overallGrade)}`}>{report.overallGrade}</div>
                  <div className="text-sm text-muted-foreground">
                    {gradeDesc(report.overallGrade) ?? "Overall Grade"}
                  </div>
                </div>
              </div>
              <div className="p-4 bg-muted rounded-lg text-center mb-4">
                <div className={`text-lg font-semibold ${gradeClass(report.overallGrade)} leading-tight`}>
                  {CBC_META[report.overallGrade]?.desc ?? "—"}
                </div>
                <div className="text-sm text-muted-foreground mt-1">Performance Level</div>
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
              <div className="flex gap-3 flex-wrap text-xs text-muted-foreground mt-2">
                {Object.entries(CBC_META).map(([k, v]) => (
                  <span key={k}><strong className={v.cls}>{k}</strong> — {v.desc}</span>
                ))}
              </div>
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
                      <TableHead>Performance Level</TableHead>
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
                          <span className={gradeClass(g.grade ?? "BE")}>{g.grade}</span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {gradeDesc(g.grade ?? "BE") ?? "—"}
                        </TableCell>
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
            <p><strong>CBC Performance Levels:</strong> EE = Exceeding Expectation (≥76%) · ME = Meeting Expectation (51–75%) · AE = Approaching Expectation (26–50%) · BE = Below Expectation (≤25%)</p>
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
