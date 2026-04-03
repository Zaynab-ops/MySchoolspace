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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, FileText, Pencil, Search, ChevronRight, GraduationCap } from "lucide-react";
import { Link } from "wouter";

type GradingSystem = "cbc" | "cbe";

const CBE_CLASSES = new Set(["Grade 10", "Grade 11", "Grade 12"]);
function defaultSystemForClass(cls?: string | null): GradingSystem {
  if (!cls) return "cbe";
  return CBE_CLASSES.has(cls) ? "cbe" : "cbc";
}

// CBC — Competency Based Curriculum (Grade 1–9)
const CBC_META: Record<string, { desc: string; cls: string; level: number }> = {
  EE: { desc: "Exceeding Expectation",    cls: "bg-green-100 text-green-800 border-green-300",  level: 4 },
  ME: { desc: "Meeting Expectation",       cls: "bg-blue-100 text-blue-800 border-blue-300",    level: 3 },
  AE: { desc: "Approaching Expectation",  cls: "bg-yellow-100 text-yellow-800 border-yellow-300", level: 2 },
  BE: { desc: "Below Expectation",         cls: "bg-red-100 text-red-800 border-red-300",        level: 1 },
};

// CBE — Competency Based Education (Senior Secondary, Grade 10–12)
const CBE_META: Record<string, { label: string; pts: number; cls: string }> = {
  A: { label: "Distinction", pts: 5, cls: "bg-green-100 text-green-800 border-green-300" },
  B: { label: "Merit",       pts: 4, cls: "bg-blue-100 text-blue-800 border-blue-300" },
  C: { label: "Credit",      pts: 3, cls: "bg-yellow-100 text-yellow-800 border-yellow-300" },
  D: { label: "Pass",        pts: 2, cls: "bg-orange-100 text-orange-800 border-orange-300" },
  E: { label: "Fail",        pts: 1, cls: "bg-red-100 text-red-800 border-red-300" },
};

function computeLocalGrade(score: number, maxScore: number, system: GradingSystem): string {
  const pct = (score / maxScore) * 100;
  if (system === "cbc") {
    if (pct >= 76) return "EE";
    if (pct >= 51) return "ME";
    if (pct >= 26) return "AE";
    return "BE";
  }
  // CBE
  if (pct >= 75) return "A";
  if (pct >= 60) return "B";
  if (pct >= 45) return "C";
  if (pct >= 30) return "D";
  return "E";
}

function GradeBadge({ grade, system }: { grade: string; system: GradingSystem }) {
  if (system === "cbc") {
    const m = CBC_META[grade] ?? { desc: grade, cls: "bg-gray-100 text-gray-800 border-gray-300" };
    return <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-bold ${m.cls}`}>{grade}</span>;
  }
  const m = CBE_META[grade] ?? { label: grade, pts: 0, cls: "bg-gray-100 text-gray-800 border-gray-300" };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-xs font-bold ${m.cls}`} title={`${m.label} — ${m.pts} pts`}>
      {grade}
    </span>
  );
}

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

function detectSystem(grades: GradeEntry[]): GradingSystem {
  const cbcSet = new Set(["EE", "ME", "AE", "BE"]);
  return grades.some(g => cbcSet.has(g.grade ?? "")) ? "cbc" : "cbe";
}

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
  const [addSystem, setAddSystem] = useState<GradingSystem>("cbe");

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
        gradingSystem: addSystem,
      } as Parameters<typeof upsertGrade.mutateAsync>[0]["data"] & { gradingSystem: string }});
      toast({ title: "Grade saved" });
      setAddOpen(false);
      setForm({ subjectId: "", academicYearId: "", score: "", maxScore: "100", remarks: "" });
      invalidate();
    } catch { toast({ variant: "destructive", title: "Failed to save grade" }); }
  };

  const handleEdit = async () => {
    if (!editGrade || !editForm.score) return;
    const sys = detectSystem([editGrade]);
    try {
      await upsertGrade.mutateAsync({ data: {
        studentId: editGrade.studentId,
        subjectId: editGrade.subjectId,
        academicYearId: editGrade.academicYearId,
        score: parseFloat(editForm.score),
        maxScore: parseFloat(editForm.maxScore) || 100,
        remarks: editForm.remarks || undefined,
        gradingSystem: sys,
      } as Parameters<typeof upsertGrade.mutateAsync>[0]["data"] & { gradingSystem: string }});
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

  const cbcOverall = (entries: GradeEntry[]) => {
    const sum = entries.reduce((acc, g) => acc + (CBC_META[g.grade ?? "BE"]?.level ?? 0), 0);
    const avg = entries.length > 0 ? sum / entries.length : 0;
    if (avg >= 3.5) return "EE"; if (avg >= 2.5) return "ME"; if (avg >= 1.5) return "AE"; return "BE";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Grades</h1>
          <p className="text-muted-foreground">Select a student to view and manage their grades</p>
        </div>
        <div className="flex flex-col gap-1 text-xs text-muted-foreground border rounded-lg p-3 bg-muted/30 min-w-[260px]">
          <div className="font-semibold text-foreground mb-1">Kenyan Grading Systems</div>
          <div className="flex items-center gap-2">
            <span className="font-medium w-28">CBC (Gr 1–9):</span>
            <div className="flex gap-1">
              {Object.entries(CBC_META).map(([k, v]) => (
                <span key={k} className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${v.cls}`}>{k}</span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium w-28">CBE (Gr 10–12):</span>
            <div className="flex gap-1">
              {Object.entries(CBE_META).map(([k, v]) => (
                <span key={k} className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${v.cls}`} title={v.label}>{k}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-[600px]">
        {/* Student Roster */}
        <Card className="lg:col-span-1 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Students</CardTitle>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search..." className="pl-9 h-8 text-sm" value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} />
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
                    onClick={() => { setSelectedStudentId(s.id); setAddSystem(defaultSystemForClass(s.class)); }}
                  >
                    <div>
                      <div className={`text-sm font-medium ${selectedStudentId === s.id ? "text-primary" : ""}`}>{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.class} · {s.admissionNumber}</div>
                    </div>
                    <ChevronRight className={`h-4 w-4 flex-shrink-0 ${selectedStudentId === s.id ? "text-primary" : "text-muted-foreground opacity-0 group-hover:opacity-100"} transition-opacity`} />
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
                  const sys = detectSystem(entries);
                  const totalScore = entries.reduce((s, g) => s + g.score, 0);
                  const totalMax = entries.reduce((s, g) => s + g.maxScore, 0);
                  const pct = totalMax > 0 ? Math.round((totalScore / totalMax) * 100) : 0;
                  const overall = sys === "cbc"
                    ? cbcOverall(entries)
                    : computeLocalGrade(totalScore, totalMax || 1, "cbe");
                  const meanPts = sys === "cbe" && entries.length > 0
                    ? Math.round((entries.reduce((acc, g) => acc + (CBE_META[g.grade ?? "E"]?.pts ?? 0), 0) / entries.length) * 10) / 10
                    : null;

                  return (
                    <Card key={term}>
                      <CardHeader className="py-3 px-4 flex flex-row items-center justify-between">
                        <div>
                          <CardTitle className="text-sm font-semibold">{term}</CardTitle>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {sys === "cbc" ? "CBC — Competency Based Curriculum (Grade 1–9)" : "CBE — Competency Based Education (Grade 10–12)"}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {sys === "cbe" && (
                            <span className="text-sm text-muted-foreground">{totalScore}/{totalMax} ({pct}%)</span>
                          )}
                          {meanPts !== null && (
                            <span className="text-xs text-muted-foreground border rounded px-2 py-0.5">Mean: {meanPts} pts</span>
                          )}
                          <GradeBadge grade={overall} system={sys} />
                          {sys === "cbc" && (
                            <span className="text-xs text-muted-foreground">{CBC_META[overall]?.desc}</span>
                          )}
                          {sys === "cbe" && (
                            <span className="text-xs text-muted-foreground">{CBE_META[overall]?.label}</span>
                          )}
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
                              <TableHead>{sys === "cbc" ? "Performance Level" : "Competency"}</TableHead>
                              {sys === "cbe" && <TableHead className="text-center">Pts</TableHead>}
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
                                    <GradeBadge grade={g.grade ?? "E"} system={sys} />
                                  </TableCell>
                                  <TableCell className="text-sm text-muted-foreground">
                                    {sys === "cbc"
                                      ? (CBC_META[g.grade ?? "BE"]?.desc ?? "—")
                                      : (CBE_META[g.grade ?? "E"]?.label ?? "—")}
                                  </TableCell>
                                  {sys === "cbe" && (
                                    <TableCell className="text-center text-sm font-medium">
                                      {CBE_META[g.grade ?? "E"]?.pts ?? "—"}
                                    </TableCell>
                                  )}
                                  <TableCell className="text-muted-foreground text-sm max-w-[130px] truncate">{g.remarks ?? "—"}</TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex justify-end gap-1">
                                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(g)}><Pencil className="h-3.5 w-3.5" /></Button>
                                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(g.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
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
              <Label>Grading System *</Label>
              <Select value={addSystem} onValueChange={(v) => setAddSystem(v as GradingSystem)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="cbe">CBE — Competency Based Education (Grade 10–12)</SelectItem>
                  <SelectItem value="cbc">CBC — Competency Based Curriculum (Grade 1–9)</SelectItem>
                </SelectContent>
              </Select>
              <div className="text-xs text-muted-foreground bg-muted/40 rounded p-2 leading-relaxed">
                {addSystem === "cbc" ? (
                  <>
                    <span className="font-semibold">CBC Performance Levels:</span><br />
                    EE ≥76% · ME 51–75% · AE 26–50% · BE ≤25%
                  </>
                ) : (
                  <>
                    <span className="font-semibold">CBE Competency Grades:</span><br />
                    A ≥75% (Distinction) · B 60–74% (Merit) · C 45–59% (Credit) · D 30–44% (Pass) · E &lt;30% (Fail)
                  </>
                )}
              </div>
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
              <div className="space-y-1.5">
                <Label>Score *</Label>
                <Input type="number" placeholder="75" value={form.score} onChange={(e) => setForm(p => ({ ...p, score: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>Out of</Label>
                <Input type="number" placeholder="100" value={form.maxScore} onChange={(e) => setForm(p => ({ ...p, maxScore: e.target.value }))} />
              </div>
            </div>
            {form.score && parseFloat(form.score) > 0 && (
              <div className="flex items-center gap-2 p-2 bg-muted/50 rounded text-sm">
                <span className="text-muted-foreground">Preview:</span>
                <span className="font-semibold">{Math.round((parseFloat(form.score) / parseFloat(form.maxScore || "100")) * 100)}%</span>
                <span className="text-muted-foreground">→</span>
                <GradeBadge grade={computeLocalGrade(parseFloat(form.score), parseFloat(form.maxScore || "100"), addSystem)} system={addSystem} />
                <span className="text-xs text-muted-foreground">
                  {addSystem === "cbc"
                    ? CBC_META[computeLocalGrade(parseFloat(form.score), parseFloat(form.maxScore || "100"), "cbc")]?.desc
                    : CBE_META[computeLocalGrade(parseFloat(form.score), parseFloat(form.maxScore || "100"), "cbe")]?.label}
                </span>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Remarks (optional)</Label>
              <Input placeholder="Teacher's remarks..." value={form.remarks} onChange={(e) => setForm(p => ({ ...p, remarks: e.target.value }))} />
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
          <DialogHeader><DialogTitle>Edit Grade</DialogTitle></DialogHeader>
          {editGrade && (() => {
            const sys = detectSystem([editGrade]);
            const previewGrade = editForm.score && parseFloat(editForm.score) > 0
              ? computeLocalGrade(parseFloat(editForm.score), parseFloat(editForm.maxScore || "100"), sys)
              : null;
            return (
              <div className="space-y-3">
                <div className="bg-muted/50 rounded-lg p-3 text-sm space-y-1.5">
                  <div className="font-semibold">{editGrade.subjectName}</div>
                  <div className="text-muted-foreground">{editGrade.academicYear} — {editGrade.term}</div>
                  <Badge variant="outline" className="text-xs">{sys === "cbc" ? "CBC (Grade 1–9)" : "CBE (Grade 10–12)"}</Badge>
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
                {previewGrade && (
                  <div className="flex items-center gap-2 p-2 bg-muted/50 rounded text-sm">
                    <span className="text-muted-foreground">{Math.round((parseFloat(editForm.score) / parseFloat(editForm.maxScore || "100")) * 100)}% →</span>
                    <GradeBadge grade={previewGrade} system={sys} />
                    <span className="text-xs text-muted-foreground">
                      {sys === "cbc" ? CBC_META[previewGrade]?.desc : `${CBE_META[previewGrade]?.label} (${CBE_META[previewGrade]?.pts} pts)`}
                    </span>
                  </div>
                )}
                <div className="flex justify-end gap-3 pt-2 border-t">
                  <Button variant="outline" onClick={() => setEditGrade(null)}>Cancel</Button>
                  <Button onClick={handleEdit} disabled={upsertGrade.isPending}>Update Grade</Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
