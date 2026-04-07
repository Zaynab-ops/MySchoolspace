import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetTimetable,
  useCreateTimetableEntry,
  useDeleteTimetableEntry,
  getGetTimetableQueryKey,
  type TimetableEntry,
} from "@workspace/api-client-react";
import { useListStaff, useListSubjects } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Plus, Trash2, Loader2, Clock } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const CLASSES = [
  "Grade 1", "Grade 2", "Grade 3", "Grade 4",
  "Grade 5", "Grade 6", "Grade 7", "Grade 8",
];

export default function TimetablePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: entries, isPending } = useGetTimetable();
  const { data: staffList } = useListStaff();
  const { data: subjects } = useListSubjects();
  const createMutation = useCreateTimetableEntry();
  const deleteMutation = useDeleteTimetableEntry();

  const [open, setOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState("Grade 1");
  const [form, setForm] = useState({
    class: "Grade 1",
    dayOfWeek: "Monday",
    startTime: "07:30",
    endTime: "08:30",
    room: "",
    staffId: "",
    subjectId: "",
  });

  const resetForm = () => setForm({
    class: "Grade 1", dayOfWeek: "Monday", startTime: "07:30", endTime: "08:30",
    room: "", staffId: "", subjectId: "",
  });

  const handleCreate = () => {
    if (!form.class || !form.dayOfWeek || !form.startTime || !form.endTime) {
      toast({ title: "Please fill all required fields", variant: "destructive" });
      return;
    }
    createMutation.mutate(
      {
        class: form.class,
        dayOfWeek: form.dayOfWeek,
        startTime: form.startTime,
        endTime: form.endTime,
        room: form.room || null,
        staffId: form.staffId ? parseInt(form.staffId) : null,
        subjectId: form.subjectId ? parseInt(form.subjectId) : null,
      } as any,
      {
        onSuccess: () => {
          toast({ title: "Timetable entry added" });
          setOpen(false);
          resetForm();
          queryClient.invalidateQueries({ queryKey: getGetTimetableQueryKey() });
        },
        onError: () => toast({ title: "Failed to add entry", variant: "destructive" }),
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast({ title: "Entry removed" });
        queryClient.invalidateQueries({ queryKey: getGetTimetableQueryKey() });
      },
    });
  };

  const entriesForClass = (cls: string) =>
    (entries ?? []).filter((e) => e.class === cls);

  const teachers = (staffList ?? []).filter((s) => s.role === "teacher" || s.role === "principal");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" /> School Timetable
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage class schedules across all grades</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Add Period</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Timetable Period</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <Label>Class *</Label>
                <Select value={form.class} onValueChange={(v) => setForm((f) => ({ ...f, class: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CLASSES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Day *</Label>
                <Select value={form.dayOfWeek} onValueChange={(v) => setForm((f) => ({ ...f, dayOfWeek: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DAYS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Start Time *</Label>
                <Input type="time" value={form.startTime} onChange={(e) => setForm((f) => ({ ...f, startTime: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>End Time *</Label>
                <Input type="time" value={form.endTime} onChange={(e) => setForm((f) => ({ ...f, endTime: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select value={form.subjectId} onValueChange={(v) => setForm((f) => ({ ...f, subjectId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select subject..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— None —</SelectItem>
                    {(subjects ?? []).map((s) => (
                      <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Teacher</Label>
                <Select value={form.staffId} onValueChange={(v) => setForm((f) => ({ ...f, staffId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select teacher..." /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— None —</SelectItem>
                    {teachers.map((t) => (
                      <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 col-span-2">
                <Label>Room / Location</Label>
                <Input placeholder="e.g. Room 4A, Science Lab..." value={form.room} onChange={(e) => setForm((f) => ({ ...f, room: e.target.value }))} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate} disabled={createMutation.isPending}>
                {createMutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Adding...</> : "Add Period"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs value={selectedClass} onValueChange={setSelectedClass}>
        <TabsList className="flex-wrap h-auto gap-1 bg-white border border-slate-200 p-1">
          {CLASSES.map((c) => (
            <TabsTrigger key={c} value={c} className="text-xs">
              {c}
              {entriesForClass(c).length > 0 && (
                <span className="ml-1.5 bg-primary/10 text-primary text-xs rounded-full px-1.5 py-0.5 font-semibold">
                  {entriesForClass(c).length}
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {CLASSES.map((cls) => (
          <TabsContent key={cls} value={cls} className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" /> {cls} Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isPending ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
                  </div>
                ) : entriesForClass(cls).length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    No periods scheduled for {cls} yet.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Day</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Teacher</TableHead>
                        <TableHead>Room</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {DAYS.flatMap((day) =>
                        entriesForClass(cls)
                          .filter((e) => e.dayOfWeek === day)
                          .sort((a, b) => a.startTime.localeCompare(b.startTime))
                          .map((e) => (
                            <TableRow key={e.id}>
                              <TableCell className="font-medium text-sm">{e.dayOfWeek}</TableCell>
                              <TableCell className="text-muted-foreground text-sm font-mono">
                                {e.startTime} – {e.endTime}
                              </TableCell>
                              <TableCell className="font-medium text-sm">{e.subjectName ?? "—"}</TableCell>
                              <TableCell className="text-muted-foreground text-sm">{e.staffName ?? "—"}</TableCell>
                              <TableCell className="text-muted-foreground text-sm">{e.room ?? "—"}</TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={() => handleDelete(e.id)}
                                  disabled={deleteMutation.isPending}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
