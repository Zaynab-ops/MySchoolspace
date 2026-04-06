import { useState, useMemo } from "react";
import {
  useListAcademicYears, useCreateAcademicYear, useUpdateAcademicYear, useDeleteAcademicYear,
  useListSubjects, useCreateSubject, useDeleteSubject,
  getListAcademicYearsQueryKey, getListSubjectsQueryKey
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Star, BookOpen, CalendarDays, Layers } from "lucide-react";
import { Link } from "wouter";

const GRADE_BANDS = [
  { label: "Lower Primary",    desc: "Grade 1–3",  color: "bg-green-100 text-green-800 border-green-200" },
  { label: "Upper Primary",    desc: "Grade 4–6",  color: "bg-blue-100 text-blue-800 border-blue-200" },
  { label: "Junior Secondary", desc: "Grade 7–9",  color: "bg-purple-100 text-purple-800 border-purple-200" },
  { label: "Senior Secondary", desc: "Grade 10–12", color: "bg-orange-100 text-orange-800 border-orange-200" },
];

function bandColor(band: string | null) {
  return GRADE_BANDS.find(b => b.label === band)?.color ?? "bg-gray-100 text-gray-700 border-gray-200";
}

function categoryBadge(cat: string | null) {
  if (cat === "core") return <Badge className="bg-blue-500 text-white text-[10px] h-5">Core</Badge>;
  if (cat === "optional") return <Badge variant="outline" className="text-[10px] h-5 text-muted-foreground">Optional</Badge>;
  return null;
}

export default function AcademicsPage() {
  const { data: years, isPending: yearsPending } = useListAcademicYears();
  const { data: subjects, isPending: subjectsPending } = useListSubjects();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createYear = useCreateAcademicYear();
  const updateYear = useUpdateAcademicYear();
  const deleteYear = useDeleteAcademicYear();
  const createSubject = useCreateSubject();
  const deleteSubject = useDeleteSubject();

  const [yearForm, setYearForm] = useState({ year: new Date().getFullYear().toString(), term: "Term 1", isCurrent: 0 });
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "", class: "", category: "core" });
  const [addYearOpen, setAddYearOpen] = useState(false);
  const [addSubjectOpen, setAddSubjectOpen] = useState(false);
  const [bandFilter, setBandFilter] = useState<string>("all");

  const invalidateYears = () => queryClient.invalidateQueries({ queryKey: getListAcademicYearsQueryKey() });
  const invalidateSubjects = () => queryClient.invalidateQueries({ queryKey: getListSubjectsQueryKey() });

  const handleAddYear = async () => {
    try {
      await createYear.mutateAsync({ data: { year: yearForm.year, term: yearForm.term, isCurrent: yearForm.isCurrent } });
      toast({ title: "Academic year added" });
      setAddYearOpen(false);
      invalidateYears();
    } catch { toast({ variant: "destructive", title: "Failed to add academic year" }); }
  };

  const handleSetCurrent = async (id: number) => {
    try {
      await updateYear.mutateAsync({ id, data: { isCurrent: 1 } });
      toast({ title: "Current academic year set" });
      invalidateYears();
    } catch { toast({ variant: "destructive", title: "Failed to update" }); }
  };

  const handleDeleteYear = async (id: number) => {
    if (!confirm("Delete this academic year?")) return;
    try { await deleteYear.mutateAsync({ id }); toast({ title: "Deleted" }); invalidateYears(); }
    catch { toast({ variant: "destructive", title: "Failed to delete" }); }
  };

  const handleAddSubject = async () => {
    if (!subjectForm.name) return;
    try {
      await createSubject.mutateAsync({ data: {
        name: subjectForm.name,
        code: subjectForm.code || undefined,
        class: subjectForm.class || undefined,
        category: subjectForm.category || undefined,
      }});
      toast({ title: "Subject added" });
      setSubjectForm({ name: "", code: "", class: "", category: "core" });
      setAddSubjectOpen(false);
      invalidateSubjects();
    } catch { toast({ variant: "destructive", title: "Failed to add subject" }); }
  };

  const handleDeleteSubject = async (id: number) => {
    if (!confirm("Delete this subject?")) return;
    try { await deleteSubject.mutateAsync({ id }); toast({ title: "Deleted" }); invalidateSubjects(); }
    catch { toast({ variant: "destructive", title: "Failed to delete" }); }
  };

  // Group subjects by grade band
  const subjectsByBand = useMemo(() => {
    if (!subjects) return [];
    const bands = ["Lower Primary", "Upper Primary", "Junior Secondary", "Senior Secondary", null];
    return bands.map(band => ({
      band,
      label: band ?? "All Levels",
      desc: GRADE_BANDS.find(b => b.label === band)?.desc,
      color: bandColor(band),
      core: subjects.filter(s => s.class === band && s.category === "core"),
      optional: subjects.filter(s => s.class === band && s.category === "optional"),
      other: subjects.filter(s => s.class === band && !s.category),
    })).filter(g => g.core.length + g.optional.length + g.other.length > 0);
  }, [subjects]);

  const filteredBands = bandFilter === "all"
    ? subjectsByBand
    : subjectsByBand.filter(b => (b.band ?? "All Levels") === bandFilter);

  const totalSubjects = subjects?.length ?? 0;
  const coreCount = subjects?.filter(s => s.category === "core").length ?? 0;
  const optionalCount = subjects?.filter(s => s.category === "optional").length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academics</h1>
          <p className="text-muted-foreground">Manage academic years, subjects, and grades</p>
        </div>
        <Link href="/grades"><Button variant="outline"><BookOpen className="mr-2 h-4 w-4" />Manage Grades</Button></Link>
      </div>

      <Tabs defaultValue="subjects">
        <TabsList>
          <TabsTrigger value="subjects"><BookOpen className="mr-2 h-4 w-4" />Subjects</TabsTrigger>
          <TabsTrigger value="years"><CalendarDays className="mr-2 h-4 w-4" />Academic Years</TabsTrigger>
        </TabsList>

        <TabsContent value="subjects" className="mt-4 space-y-4">
          {/* Stats + controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground border rounded-lg px-3 py-1.5 bg-muted/30">
                <Layers className="h-4 w-4" />
                <span><strong>{totalSubjects}</strong> subjects · <strong>{coreCount}</strong> core · <strong>{optionalCount}</strong> optional</span>
              </div>
              <Select value={bandFilter} onValueChange={setBandFilter}>
                <SelectTrigger className="h-8 w-44 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Grade Bands</SelectItem>
                  {GRADE_BANDS.map(b => <SelectItem key={b.label} value={b.label}>{b.label}</SelectItem>)}
                  <SelectItem value="All Levels">All Levels</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => setAddSubjectOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Subject</Button>
          </div>

          {/* Subject structure info banner */}
          <div className="text-xs text-muted-foreground bg-muted/40 border rounded-lg p-3 space-y-1">
            <div className="font-semibold text-foreground">Kenya Subject Structure</div>
            <div className="flex flex-wrap gap-x-4 gap-y-0.5">
              <span><strong>Lower Primary (Gr 1–3):</strong> activity-based learning areas</span>
              <span><strong>Upper Primary (Gr 4–6):</strong> core subjects + creative/PHE</span>
              <span><strong>Junior Secondary (Gr 7–9):</strong> core subjects + optional specialisations</span>
            </div>
            <div className="text-[10px] mt-0.5">Performance levels: EE — Exceeds · ME — Meets · AE — Approaches · BE — Below</div>
          </div>

          {/* Grade band sections */}
          {subjectsPending ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-40 w-full" />)}</div>
          ) : filteredBands.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">No subjects found.</CardContent></Card>
          ) : (
            filteredBands.map(({ band, label, desc, color, core, optional, other }) => (
              <Card key={band ?? "all"}>
                <CardHeader className="py-3 px-4 flex flex-row items-center gap-3 border-b">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded border ${color}`}>{label}</span>
                  {desc && <span className="text-xs text-muted-foreground">{desc}</span>}
                  <span className="text-xs text-muted-foreground ml-auto">
                    {core.length + optional.length + other.length} subjects
                  </span>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right w-16">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[...core, ...optional, ...other].map(s => (
                        <TableRow key={s.id}>
                          <TableCell className="font-medium">{s.name}</TableCell>
                          <TableCell className="text-muted-foreground font-mono text-xs">{s.code ?? "—"}</TableCell>
                          <TableCell>{categoryBadge(s.category ?? null)}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDeleteSubject(s.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="years" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setAddYearOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Academic Year</Button>
          </div>
          <Card>
            <CardContent className="pt-6">
              {yearsPending ? <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
               : years && years.length > 0 ? (
                <Table>
                  <TableHeader><TableRow><TableHead>Year</TableHead><TableHead>Term</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {years.map((y) => (
                      <TableRow key={y.id}>
                        <TableCell className="font-medium">{y.year}</TableCell>
                        <TableCell>{y.term}</TableCell>
                        <TableCell>{y.isCurrent === 1 ? <Badge className="bg-green-500">Current</Badge> : <Badge variant="outline">Inactive</Badge>}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {y.isCurrent !== 1 && (
                              <Button variant="outline" size="sm" onClick={() => handleSetCurrent(y.id)}>
                                <Star className="mr-1 h-3 w-3" />Set Current
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteYear(y.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : <div className="text-center py-10 text-muted-foreground">No academic years yet.</div>}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Academic Year Dialog */}
      <Dialog open={addYearOpen} onOpenChange={setAddYearOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Academic Year</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Year</Label><Input value={yearForm.year} onChange={(e) => setYearForm(p => ({ ...p, year: e.target.value }))} placeholder="2026" /></div>
            <div className="space-y-1.5">
              <Label>Term</Label>
              <Select value={yearForm.term} onValueChange={(v) => setYearForm(p => ({ ...p, term: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="Term 1">Term 1</SelectItem><SelectItem value="Term 2">Term 2</SelectItem><SelectItem value="Term 3">Term 3</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isCurrent" checked={yearForm.isCurrent === 1} onChange={(e) => setYearForm(p => ({ ...p, isCurrent: e.target.checked ? 1 : 0 }))} className="h-4 w-4" />
              <Label htmlFor="isCurrent">Set as current academic year</Label>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t">
              <Button variant="outline" onClick={() => setAddYearOpen(false)}>Cancel</Button>
              <Button onClick={handleAddYear}>Add Year</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Subject Dialog */}
      <Dialog open={addSubjectOpen} onOpenChange={setAddSubjectOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Subject</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Subject Name *</Label>
              <Input placeholder="e.g. Mathematics" value={subjectForm.name} onChange={(e) => setSubjectForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Subject Code</Label>
              <Input placeholder="e.g. MATH" value={subjectForm.code} onChange={(e) => setSubjectForm(p => ({ ...p, code: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Grade Band</Label>
              <Select value={subjectForm.class || "__all__"} onValueChange={(v) => setSubjectForm(p => ({ ...p, class: v === "__all__" ? "" : v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All Levels (not grade-specific)</SelectItem>
                  {GRADE_BANDS.map(b => <SelectItem key={b.label} value={b.label}>{b.label} ({b.desc})</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={subjectForm.category} onValueChange={(v) => setSubjectForm(p => ({ ...p, category: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="core">Core Subject</SelectItem>
                  <SelectItem value="optional">Optional Subject</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t">
              <Button variant="outline" onClick={() => setAddSubjectOpen(false)}>Cancel</Button>
              <Button onClick={handleAddSubject} disabled={createSubject.isPending}>Add Subject</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
