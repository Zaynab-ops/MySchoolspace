import { useState } from "react";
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
import { Plus, Trash2, Star, BookOpen, CalendarDays } from "lucide-react";
import { Link } from "wouter";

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
  const [subjectForm, setSubjectForm] = useState({ name: "", code: "", class: "" });
  const [addYearOpen, setAddYearOpen] = useState(false);
  const [addSubjectOpen, setAddSubjectOpen] = useState(false);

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
      await createSubject.mutateAsync({ data: { name: subjectForm.name, code: subjectForm.code || undefined, class: subjectForm.class || undefined } });
      toast({ title: "Subject added" });
      setSubjectForm({ name: "", code: "", class: "" });
      setAddSubjectOpen(false);
      invalidateSubjects();
    } catch { toast({ variant: "destructive", title: "Failed to add subject" }); }
  };

  const handleDeleteSubject = async (id: number) => {
    if (!confirm("Delete this subject?")) return;
    try { await deleteSubject.mutateAsync({ id }); toast({ title: "Deleted" }); invalidateSubjects(); }
    catch { toast({ variant: "destructive", title: "Failed to delete" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Academics</h1>
          <p className="text-muted-foreground">Manage academic years, subjects, and grades</p>
        </div>
        <Link href="/grades"><Button variant="outline"><BookOpen className="mr-2 h-4 w-4" />Manage Grades</Button></Link>
      </div>

      <Tabs defaultValue="years">
        <TabsList>
          <TabsTrigger value="years"><CalendarDays className="mr-2 h-4 w-4" />Academic Years</TabsTrigger>
          <TabsTrigger value="subjects"><BookOpen className="mr-2 h-4 w-4" />Subjects</TabsTrigger>
        </TabsList>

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

        <TabsContent value="subjects" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => setAddSubjectOpen(true)}><Plus className="mr-2 h-4 w-4" />Add Subject</Button>
          </div>
          <Card>
            <CardContent className="pt-6">
              {subjectsPending ? <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
               : subjects && subjects.length > 0 ? (
                <Table>
                  <TableHeader><TableRow><TableHead>Subject Name</TableHead><TableHead>Code</TableHead><TableHead>Class</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {subjects.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell className="text-muted-foreground">{s.code ?? "—"}</TableCell>
                        <TableCell className="text-muted-foreground">{s.class ?? "All"}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteSubject(s.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : <div className="text-center py-10 text-muted-foreground">No subjects yet.</div>}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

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

      <Dialog open={addSubjectOpen} onOpenChange={setAddSubjectOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Add Subject</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Subject Name *</Label><Input placeholder="Mathematics" value={subjectForm.name} onChange={(e) => setSubjectForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Code</Label><Input placeholder="MATH" value={subjectForm.code} onChange={(e) => setSubjectForm(p => ({ ...p, code: e.target.value }))} /></div>
            <div className="space-y-1.5"><Label>Class (leave empty for all)</Label><Input placeholder="Form 1" value={subjectForm.class} onChange={(e) => setSubjectForm(p => ({ ...p, class: e.target.value }))} /></div>
            <div className="flex justify-end gap-3 pt-2 border-t">
              <Button variant="outline" onClick={() => setAddSubjectOpen(false)}>Cancel</Button>
              <Button onClick={handleAddSubject}>Add Subject</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
