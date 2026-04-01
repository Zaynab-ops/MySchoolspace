import { useState } from "react";
import {
  useListGrades, useUpsertGrade, useDeleteGrade,
  useListStudents, useListSubjects, useListAcademicYears,
  getListGradesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, FileText, Filter } from "lucide-react";
import { Link } from "wouter";

const GRADE_COLORS: Record<string, string> = {
  A: "bg-green-100 text-green-800", B: "bg-blue-100 text-blue-800",
  C: "bg-yellow-100 text-yellow-800", D: "bg-orange-100 text-orange-800",
  E: "bg-red-100 text-red-800",
};

export default function GradesPage() {
  const { data: students } = useListStudents();
  const { data: subjects } = useListSubjects();
  const { data: years } = useListAcademicYears();

  const [filterStudent, setFilterStudent] = useState<string>("");
  const [filterYear, setFilterYear] = useState<string>("");

  const { data: grades, isPending } = useListGrades({
    studentId: filterStudent ? parseInt(filterStudent) : undefined,
    academicYearId: filterYear ? parseInt(filterYear) : undefined,
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const upsertGrade = useUpsertGrade();
  const deleteGrade = useDeleteGrade();

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ studentId: "", subjectId: "", academicYearId: "", score: "", maxScore: "100", remarks: "" });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListGradesQueryKey() });

  const handleAdd = async () => {
    if (!form.studentId || !form.subjectId || !form.academicYearId || !form.score) {
      toast({ variant: "destructive", title: "Fill all required fields" });
      return;
    }
    try {
      await upsertGrade.mutateAsync({ data: {
        studentId: parseInt(form.studentId), subjectId: parseInt(form.subjectId),
        academicYearId: parseInt(form.academicYearId), score: parseFloat(form.score),
        maxScore: parseFloat(form.maxScore) || 100, remarks: form.remarks || undefined,
      }});
      toast({ title: "Grade saved" });
      setAddOpen(false);
      setForm({ studentId: "", subjectId: "", academicYearId: "", score: "", maxScore: "100", remarks: "" });
      invalidate();
    } catch { toast({ variant: "destructive", title: "Failed to save grade" }); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this grade?")) return;
    try { await deleteGrade.mutateAsync({ id }); toast({ title: "Deleted" }); invalidate(); }
    catch { toast({ variant: "destructive", title: "Failed" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Grades</h1>
          <p className="text-muted-foreground">Record and view student academic performance</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setAddOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Grade</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-sm font-medium"><Filter className="h-4 w-4" /> Filters:</div>
            <Select value={filterStudent || "all"} onValueChange={(v) => setFilterStudent(v === "all" ? "" : v)}>
              <SelectTrigger className="w-48"><SelectValue placeholder="All Students" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Students</SelectItem>
                {students?.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={filterYear || "all"} onValueChange={(v) => setFilterYear(v === "all" ? "" : v)}>
              <SelectTrigger className="w-48"><SelectValue placeholder="All Terms" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Terms</SelectItem>
                {years?.map(y => <SelectItem key={y.id} value={String(y.id)}>{y.year} {y.term}</SelectItem>)}
              </SelectContent>
            </Select>
            {filterStudent && students?.find(s => String(s.id) === filterStudent) && (
              <Link href={`/grades/report-card/${filterStudent}`}>
                <Button variant="outline" size="sm"><FileText className="mr-2 h-4 w-4" />View Report Card</Button>
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isPending ? <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
           : grades && grades.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Term</TableHead>
                  <TableHead className="text-center">Score</TableHead>
                  <TableHead className="text-center">Grade</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.map((g) => (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium">{g.studentName}</TableCell>
                    <TableCell>{g.subjectName}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{g.academicYear} {g.term}</TableCell>
                    <TableCell className="text-center">{g.score}/{g.maxScore}</TableCell>
                    <TableCell className="text-center">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${GRADE_COLORS[g.grade ?? "E"] ?? ""}`}>{g.grade}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{g.remarks ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(g.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : <div className="text-center py-12 text-muted-foreground">No grades found. Add some using the button above.</div>}
        </CardContent>
      </Card>

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Add / Update Grade</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Student *</Label>
              <Select value={form.studentId || undefined} onValueChange={(v) => setForm(p => ({ ...p, studentId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students?.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name} ({s.admissionNumber})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Subject *</Label>
              <Select value={form.subjectId || undefined} onValueChange={(v) => setForm(p => ({ ...p, subjectId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                <SelectContent>{subjects?.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Academic Year / Term *</Label>
              <Select value={form.academicYearId || undefined} onValueChange={(v) => setForm(p => ({ ...p, academicYearId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select term" /></SelectTrigger>
                <SelectContent>{years?.map(y => <SelectItem key={y.id} value={String(y.id)}>{y.year} {y.term}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Score *</Label><Input type="number" placeholder="75" value={form.score} onChange={(e) => setForm(p => ({ ...p, score: e.target.value }))} /></div>
              <div className="space-y-1.5"><Label>Out of</Label><Input type="number" placeholder="100" value={form.maxScore} onChange={(e) => setForm(p => ({ ...p, maxScore: e.target.value }))} /></div>
            </div>
            <div className="space-y-1.5"><Label>Remarks</Label><Input placeholder="Good effort" value={form.remarks} onChange={(e) => setForm(p => ({ ...p, remarks: e.target.value }))} /></div>
            <div className="flex justify-end gap-3 pt-2 border-t">
              <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button onClick={handleAdd}>Save Grade</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
