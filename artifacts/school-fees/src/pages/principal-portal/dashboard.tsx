import {
  useGetPrincipalMe,
  useStaffLogout,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  getGetPrincipalMeQueryKey,
} from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Shield, LogOut, Users, BookOpen, Loader2, GraduationCap,
  Megaphone, Briefcase, UserCheck, UserX, BarChart3, Plus, Trash2,
  Building2, ClipboardList, Calendar, Star,
} from "lucide-react";

const ROLE_COLORS: Record<string, string> = {
  principal: "bg-purple-100 text-purple-800",
  headteacher: "bg-purple-100 text-purple-800",
  teacher: "bg-blue-100 text-blue-800",
  admin: "bg-slate-100 text-slate-700",
};

function AttendancePill({ status, count }: { status: string; count: number }) {
  const cfg: Record<string, string> = {
    present: "bg-emerald-100 text-emerald-700",
    absent: "bg-red-100 text-red-700",
    late: "bg-amber-100 text-amber-700",
    excused: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cfg[status] ?? "bg-slate-100 text-slate-600"}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}: {count}
    </span>
  );
}

export default function PrincipalDashboardPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useGetPrincipalMe();
  const logoutMutation = useStaffLogout();
  const createAnnouncementMutation = useCreateAnnouncement();
  const deleteAnnouncementMutation = useDeleteAnnouncement();

  const [annOpen, setAnnOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annAudience, setAnnAudience] = useState("all");

  const [staffSearch, setStaffSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  useEffect(() => {
    if (!isPending && isError) setLocation("/principal-login");
  }, [isPending, isError, setLocation]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => { queryClient.clear(); setLocation("/principal-login"); },
    });
  };

  const handleCreateAnnouncement = () => {
    if (!annTitle.trim() || !annBody.trim()) return;
    createAnnouncementMutation.mutate(
      {
        title: annTitle,
        body: annBody,
        authorName: data?.principal.name ?? "Principal",
        authorRole: "principal",
        targetAudience: annAudience,
      },
      {
        onSuccess: () => {
          toast({ title: "Announcement posted" });
          setAnnOpen(false);
          setAnnTitle("");
          setAnnBody("");
          queryClient.invalidateQueries({ queryKey: getGetPrincipalMeQueryKey() });
        },
        onError: () => toast({ title: "Failed to post announcement", variant: "destructive" }),
      }
    );
  };

  const handleDeleteAnnouncement = (id: number) => {
    deleteAnnouncementMutation.mutate(id, {
      onSuccess: () => {
        toast({ title: "Announcement deleted" });
        queryClient.invalidateQueries({ queryKey: getGetPrincipalMeQueryKey() });
      },
    });
  };

  if (isPending) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }
  if (!data) return null;

  const { principal, school, stats, staff, students, announcements, recentAssignments, academicYear } = data;

  const filteredStaff = staff.filter(
    (s) =>
      !staffSearch ||
      s.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
      s.role.toLowerCase().includes(staffSearch.toLowerCase()) ||
      (s.subject ?? "").toLowerCase().includes(staffSearch.toLowerCase())
  );

  const filteredStudents = students.filter(
    (s) =>
      !studentSearch ||
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.class.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.admissionNumber.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const todayPresent = stats.todayAttendance.find((a) => a.status === "present")?.count ?? 0;
  const todayAbsent = stats.todayAttendance.find((a) => a.status === "absent")?.count ?? 0;

  return (
    <div className="min-h-[100dvh] bg-slate-50">
      {/* Header */}
      <header className="bg-purple-900 text-white sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-1.5 rounded-lg">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-sm">Principal Portal</div>
              <div className="text-xs text-purple-300">{school?.name ?? "MySchoolspace"}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {academicYear && (
              <Badge className="bg-white/10 text-purple-100 border-white/20 hidden sm:flex">
                {academicYear.term.startsWith("Term") ? academicYear.term : `Term ${academicYear.term}`}, {academicYear.year}
              </Badge>
            )}
            <Button
              variant="outline" size="sm" onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="border-white/20 text-white hover:bg-white/10 hover:text-white"
            >
              {logoutMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <><LogOut className="mr-2 h-4 w-4" />Logout</>}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Welcome */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Welcome back, {principal.name.split(" ")[0]}</h1>
          <p className="text-sm text-slate-500 mt-1">Here's your school overview for today</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="border-purple-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <Users className="h-5 w-5 text-purple-700" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{stats.totalStudents}</div>
                  <div className="text-xs text-muted-foreground">Total Students</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-blue-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Briefcase className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{stats.teacherCount}</div>
                  <div className="text-xs text-muted-foreground">Teachers</div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-emerald-100">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center flex-shrink-0">
                  <UserCheck className="h-5 w-5 text-emerald-700" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-slate-800">{todayPresent}</div>
                  <div className="text-xs text-muted-foreground">Present Today</div>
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
                  <div className="text-2xl font-extrabold text-slate-800">{todayAbsent}</div>
                  <div className="text-xs text-muted-foreground">Absent Today</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Class breakdown */}
        {Object.keys(stats.classBreakdown).length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Building2 className="h-4 w-4 text-purple-600" /> Class Enrollment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {Object.entries(stats.classBreakdown)
                  .sort(([a], [b]) => a.localeCompare(b))
                  .map(([cls, count]) => (
                    <div key={cls} className="flex items-center gap-1.5 bg-purple-50 border border-purple-100 rounded-lg px-3 py-1.5">
                      <span className="text-xs font-semibold text-purple-800">{cls}</span>
                      <span className="text-xs text-purple-500">{count} pupils</span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="staff">
          <TabsList className="bg-white border border-slate-200">
            <TabsTrigger value="staff" className="gap-2"><Briefcase className="h-4 w-4" /> Staff</TabsTrigger>
            <TabsTrigger value="students" className="gap-2"><Users className="h-4 w-4" /> Students</TabsTrigger>
            <TabsTrigger value="announcements" className="gap-2"><Megaphone className="h-4 w-4" /> Announcements</TabsTrigger>
            <TabsTrigger value="assignments" className="gap-2"><ClipboardList className="h-4 w-4" /> Assignments</TabsTrigger>
          </TabsList>

          {/* Staff tab */}
          <TabsContent value="staff" className="mt-4">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                  <CardTitle className="text-base">All Staff · {staff.length} members</CardTitle>
                  <Input
                    placeholder="Search by name, role, subject..."
                    value={staffSearch}
                    onChange={(e) => setStaffSearch(e.target.value)}
                    className="w-full sm:w-72 h-9"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Subject(s)</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStaff.map((s, idx) => (
                      <TableRow key={s.id}>
                        <TableCell className="text-muted-foreground text-sm">{idx + 1}</TableCell>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${ROLE_COLORS[s.role] ?? "bg-slate-100 text-slate-700"}`}>
                            {s.role}
                          </span>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">{s.subject ?? "—"}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{s.email ?? "—"}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{s.phone ?? "—"}</TableCell>
                        <TableCell>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${s.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                            {s.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredStaff.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">No staff members found.</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Students tab */}
          <TabsContent value="students" className="mt-4">
            <Card>
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                  <CardTitle className="text-base">All Students · {students.length} enrolled</CardTitle>
                  <Input
                    placeholder="Search by name, class, admission no..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full sm:w-72 h-9"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>#</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Admission No.</TableHead>
                      <TableHead>Class</TableHead>
                      <TableHead>Stream</TableHead>
                      <TableHead>Gender</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((s, idx) => (
                      <TableRow key={s.id}>
                        <TableCell className="text-muted-foreground text-sm">{idx + 1}</TableCell>
                        <TableCell className="font-medium">{s.name}</TableCell>
                        <TableCell className="text-muted-foreground text-sm font-mono">{s.admissionNumber}</TableCell>
                        <TableCell className="font-semibold text-purple-800">{s.class}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{s.stream ?? "—"}</TableCell>
                        <TableCell className="text-muted-foreground text-sm capitalize">{s.gender ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {filteredStudents.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">No students found.</div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Announcements tab */}
          <TabsContent value="announcements" className="mt-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Megaphone className="h-4 w-4 text-purple-600" /> School Announcements
                  </CardTitle>
                  <Dialog open={annOpen} onOpenChange={setAnnOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" className="bg-purple-700 hover:bg-purple-800 gap-2">
                        <Plus className="h-4 w-4" /> New Announcement
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Post an Announcement</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-2">
                        <div className="space-y-2">
                          <Label>Title</Label>
                          <Input placeholder="Announcement title..." value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                          <Label>Message</Label>
                          <Textarea placeholder="Write your announcement here..." value={annBody} onChange={(e) => setAnnBody(e.target.value)} rows={4} />
                        </div>
                        <div className="space-y-2">
                          <Label>Audience</Label>
                          <Select value={annAudience} onValueChange={setAnnAudience}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">Everyone</SelectItem>
                              <SelectItem value="parents">Parents Only</SelectItem>
                              <SelectItem value="teachers">Teachers Only</SelectItem>
                              <SelectItem value="students">Students Only</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setAnnOpen(false)}>Cancel</Button>
                        <Button
                          className="bg-purple-700 hover:bg-purple-800"
                          onClick={handleCreateAnnouncement}
                          disabled={createAnnouncementMutation.isPending || !annTitle.trim() || !annBody.trim()}
                        >
                          {createAnnouncementMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {announcements.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No announcements yet.</div>
                ) : (
                  announcements.map((ann) => (
                    <div key={ann.id} className={`p-4 rounded-xl border ${ann.isPinned ? "border-purple-200 bg-purple-50" : "border-slate-100 bg-white"}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            {ann.isPinned === 1 && <Star className="h-3.5 w-3.5 text-purple-600 fill-purple-600 flex-shrink-0" />}
                            <span className="font-semibold text-sm text-slate-800">{ann.title}</span>
                            <Badge variant="outline" className="text-xs">{ann.targetAudience}</Badge>
                          </div>
                          <p className="text-sm text-slate-600 whitespace-pre-wrap">{ann.body}</p>
                          <p className="text-xs text-muted-foreground mt-2">
                            By {ann.authorName} · {new Date(ann.createdAt).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                        <Button
                          variant="ghost" size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50 flex-shrink-0"
                          onClick={() => handleDeleteAnnouncement(ann.id)}
                          disabled={deleteAnnouncementMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assignments tab */}
          <TabsContent value="assignments" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-purple-600" /> Recent Assignments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentAssignments.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">No assignments posted yet.</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Teacher</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentAssignments.map((a) => (
                        <TableRow key={a.id}>
                          <TableCell className="font-medium">{a.title}</TableCell>
                          <TableCell className="text-purple-800 font-semibold">{a.class}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{a.subjectName ?? "—"}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{a.staffName ?? "—"}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">{a.dueDate ?? "—"}</TableCell>
                          <TableCell>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize ${a.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                              {a.status}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
