import { useState, useMemo } from "react";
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
import { Plus, Trash2, FileText, Pencil, Search, ChevronRight, GraduationCap } from "lucide-react";
import { Link } from "wouter";

const GRADE_COLORS: Record<string, string> = {
  A: "bg-green-100 text-green-800 border-green-200",
  B: "bg-blue-100 text-blue-800 border-blue-200",
  C: "bg-yellow-100 text-yellow-800 border-yellow-200",
  D: "bg-orange-100 text-orange-800 border-orange-200",
  E: "bg-red-100 text-red-800 border-red-200",
};

type GradeEntry = {
  id: number;
  studentId: number;
  subjectId: number;
  academicYearId: number;
  score: number;
  maxScore: number;
  grade?: string | null;
  remarks?: string | null;
  studentName: string;
  subjectName: string;
  academicYear: string;
  term: string;
};

export default function GradesPage() {
  const { data: students, isPending: studentsPending } = useListStudents();
  const { data: subjects } = useListSubjects();
  const { data: years } = useListAcademicYears();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const upsertGrade = useUpsertGrade();
  const deleteGrade = useDeleteGrade();

  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [filterYear, setFilterYear] = useState<string>("");
  const [addOpen, setAddOpen] = useState(false);
  const [editGrade, setEditGrade] = useState<GradeEntry | null>(null);
  const [form, setForm] = useState({ subjectId: "", academicYearId: "", score: "", maxScore: "100", remarks: "" });
  const [editForm, setEditForm] = useState({ score: "", maxScore: "100", remarks: "" });

  const { data: grades, isPending: gradesPending } = useListGrades({
    studentId: selectedStudentId ?? undefined,
    academicYearId: filterYear ? parseInt(filterYear) : undefined,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListGradesQueryKey() });

  const selectedStudent = students?.find(s => s.id === selectedStudentId);

  const filteredStudents = useMemo(() =>
    (students ?? []).filter(s =>
      !studentSearch ||
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.admissionNumber.toLowerCase().includes(studentSearch.toLowerCase())
    ), [students, studentSearch]);

  const gradesByTerm = useMemo(() => {
    if (!grades) return [];
    const map = new Map<string, GradeEntry[]>();
    for (const g of grades as GradeEntry[]) {
      const key = `${g.academicYear} — ${g.term}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(g);
    }
    return Array.from(map.entries()).map(([term, entries]) => ({ term, entries }));
  }, [grades]);

  const handleAdd = async () => {
    if (!selectedStudentId || !form.subjectId || !form.academicYearId || !form.score) {
      toast({ variant: "destructive", title: "Fill all required fields" });
      return;
    }
    try {
      await upsertGrade.mutateAsync({ data: {
        studentId: selectedStudentId,
        subjectId: parseInt(form.subjectId),
        academicYearId: parseInt(form.academicYearId),
        score: parseFloat(form.score),
        maxScore: parseFloat(form.maxScore) || 100,
        remarks: form.remarks || undefined,
      }});
      toast({ title: "Grade saved" });
      setAddOpen(false);
      setForm({ subjectId: "", academicYearId: "", score: "", maxScore: "100", remarks: "" });
      invalidate();
    } catch { toast({ variant: "destructive", title: "Failed to save grade" }); }
  };

  const handleEdit = async () => {
    if (!editGrade || !editForm.score) return;
    try {
      await upsertGrade.mutateAsync({ data: {
        studentId: editGrade.studentId,
        subjectId: editGrade.subjectId,
        academicYearId: editGrade.academicYearId,
        score: parseFloat(editForm.score),
        maxScore: parseFloat(editForm.maxScore) || 100,
        remarks: editForm.remarks || undefined,
      }});
      toast({ title: "Grade updated" });
      setEditGrade(null);
      invalidate();
    } catch { toast({ variant: "destructive", title: "Failed to update" }); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this grade entry?")) return;
    try { await deleteGrade.mutateAsync({ id }); toast({ title: "Deleted" }); invalidate(); }
    catch { toast({ variant: "destructive", title: "Failed to delete" }); }
  };

  const openEdit = (g: GradeEntry) => {
    setEditGrade(g);
    setEditForm({ score: String(g.score), maxScore: String(g.maxScore), remarks: g.remarks ?? "" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Grades</h1>
          <p className="text-muted-foreground">Select a student to view and edit their grades</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-[600px]">
        {/* Student Roster */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Students</CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-9 h-8 text-sm"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0 flex-1 overflow-auto">
            {studentsPending ? (
              <div className="p-4 space-y-2">{[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground text-sm">No students found</div>
            ) : (
              <div className="divide-y">
                {filteredStudents.map(s => (
                  <button
                    key={s.id}
                    className={`w-full text-left px-4 py-3 hover:bg-muted/60 transition-colors flex items-center justify-between group ${selectedStudentId === s.id ? "bg-primary/10 border-l-2 border-primary" : ""}`}
                    onClick={() => setSelectedStudentId(s.id)}
                  >
                    <div>
                      <div className={`text-sm font-medium ${selectedStudentId === s.id ? "text-primary" : ""}`}>{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.class} · {s.admissionNumber}</div>
                    </div>
                    <ChevronRight className={`h-4 w-4 text-muted-foreground flex-shrink-0 ${selectedStudentId === s.id ? "text-primary" : "opacity-0 group-hover:opacity-100"} transition-opacity`} />
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Grade Detail Panel */}
        <div className="lg:col-span-3">
          {!selectedStudentId ? (
            <Card className="h-full flex items-center justify-center min-h-[400px]">
              <div className="text-center text-muted-foreground">
                <GraduationCap className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="font-medium">Select a student</p>
                <p className="text-sm mt-1">Click any student on the left to view their grades</p>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{selectedStudent?.name}</h2>
                  <p className="text-sm text-muted-foreground">{selectedStudent?.class} · {selectedStudent?.admissionNumber}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <Select value={filterYear || "all"} onValueChange={(v) => setFilterYear(v === "all" ? "" : v)}>
                    <SelectTrigger className="w-44 h-9 text-sm"><SelectValue placeholder="All Terms" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Terms</SelectItem>
                      {years?.map(y => <SelectItem key={y.id} value={String(y.id)}>{y.year} {y.term}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Link href={`/grades/report-card/${selectedStudentId}`}>
                    <Button variant="outline" size="sm" className="h-9"><FileText className="mr-2 h-4 w-4" />Report Card</Button>
                  </Link>
                  <Button size="sm" className="h-9" onClick={() => { setForm({ subjectId: "", academicYearId: "", score: "", maxScore: "100", remarks: "" }); setAddOpen(true); }}>
                    <Plus className="mr-2 h-4 w-4" />Add Grade
                  </Button>
                </div>
              </div>

              {gradesPending ? (
                <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full rounded-lg" />)}</div>
              ) : gradesByTerm.length === 0 ? (
                <Card>
                  <CardContent className="py-16 text-center text-muted-foreground">
                    <GraduationCap className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p>No grades recorded for this student yet.</p>
                    <Button className="mt-4" onClick={() => { setForm({ subjectId: "", academicYearId: "", score: "", maxScore: "100", remarks: "" }); setAddOpen(true); }}>
                      <Plus className="mr-2 h-4 w-4" />Add First Grade
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                gradesByTerm.map(({ term, entries }) => {
                  const totalScore = entries.reduce((s, g) => s + g.score, 0);
                  const totalMax = entries.reduce((s, g) => s + g.maxScore, 0);
                  const pct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;
                  return (
                    <Card key={term}>
                      <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-semibold">{term}</CardTitle>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-muted-foreground">{totalScore}/{totalMax}</span>
                          <span className="font-bold">{pct}%</span>
                          <span className={`px-2 py-0.5 rounded border text-xs font-bold ${GRADE_COLORS[entries[0]?.grade ?? "E"] ?? ""}`}>
                            {pct >= 80 ? "A" : pct >= 70 ? "B" : pct >= 60 ? "C" : pct >= 50 ? "D" : "E"}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="p-0">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Subject</TableHead>
                              <TableHead className="text-center">Score</TableHead>
                              <TableHead className="text-center">Out of</TableHead>
                              <TableHead className="text-center">%</TableHead>
                              <TableHead className="text-center">Grade</TableHead>
                              <TableHead>Remarks</TableHead>
                              <TableHead className="text-right w-20">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {entries.map(g => {
                              const subPct = Math.round((g.score / g.maxScore) * 100);
                              return (
                                <TableRow key={g.id}>
                                  <TableCell className="font-medium">{g.subjectName}</TableCell>
                                  <TableCell className="text-center font-semibold">{g.score}</TableCell>
                                  <TableCell className="text-center text-muted-foreground">{g.maxScore}</TableCell>
                                  <TableCell className="text-center">{subPct}%</TableCell>
                                  <TableCell className="text-center">
                                    <span className={`px-2 py-0.5 rounded border text-xs font-bold ${GRADE_COLORS[g.grade ?? "E"] ?? ""}`}>{g.grade}</span>
                                  </TableCell>
                                  <TableCell className="text-muted-foreground text-sm max-w-[150px] truncate">{g.remarks ?? "—"}</TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex justify-end gap-1">
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(g)}>
                                        <Pencil className="h-3.5 w-3.5" />
                                      </Button>
                                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(g.id)}>
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Grade Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Grade — {selectedStudent?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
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
              <div className="space-y-1.5">
                <Label>Score *</Label>
                <Input type="number" placeholder="75" value={form.score} onChange={(e) => setForm(p => ({ ...p, score: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Out of</Label>
                <Input type="number" placeholder="100" value={form.maxScore} onChange={(e) => setForm(p => ({ ...p, maxScore: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Remarks (optional)</Label>
              <Input placeholder="Good effort, needs improvement in..." value={form.remarks} onChange={(e) => setForm(p => ({ ...p, remarks: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t">
              <Button variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button onClick={handleAdd} disabled={upsertGrade.isPending}>Save Grade</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Grade Dialog */}
      <Dialog open={!!editGrade} onOpenChange={(open) => !open && setEditGrade(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit Grade</DialogTitle>
          </DialogHeader>
          {editGrade && (
            <div className="space-y-3">
              <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1">
                <div className="font-semibold">{editGrade.subjectName}</div>
                <div className="text-muted-foreground">{editGrade.academicYear} — {editGrade.term}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Score *</Label>
                  <Input type="number" value={editForm.score} onChange={(e) => setEditForm(p => ({ ...p, score: e.target.value }))} />
                </div>
                <div className="space-y-1.5">
                  <Label>Out of</Label>
                  <Input type="number" value={editForm.maxScore} onChange={(e) => setEditForm(p => ({ ...p, maxScore: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Remarks</Label>
                <Input placeholder="Teacher's remarks..." value={editForm.remarks} onChange={(e) => setEditForm(p => ({ ...p, remarks: e.target.value }))} />
              </div>
              {editForm.score && (
                <div className="text-sm text-center text-muted-foreground">
                  Score: <span className="font-bold">{Math.round((parseFloat(editForm.score) / parseFloat(editForm.maxScore || "100")) * 100)}%</span>
                  {" → "}Grade: <span className={`px-2 py-0.5 rounded border text-xs font-bold ${(() => {
                    const p = (parseFloat(editForm.score) / parseFloat(editForm.maxScore || "100")) * 100;
                    const g = p >= 80 ? "A" : p >= 70 ? "B" : p >= 60 ? "C" : p >= 50 ? "D" : "E";
                    return GRADE_COLORS[g];
                  })()}`}>
                    {(() => { const p = (parseFloat(editForm.score) / parseFloat(editForm.maxScore || "100")) * 100; return p >= 80 ? "A" : p >= 70 ? "B" : p >= 60 ? "C" : p >= 50 ? "D" : "E"; })()}
                  </span>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-2 border-t">
                <Button variant="outline" onClick={() => setEditGrade(null)}>Cancel</Button>
                <Button onClick={handleEdit} disabled={upsertGrade.isPending}>Update Grade</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
