import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  useListStudents, 
  useDeleteStudent,
  getListStudentsQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MoreHorizontal, Plus, Search, Edit, Trash2, FolderOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { formatDate } from "@/lib/format";

const CLASS_GROUPS = [
  { label: "Pre-Primary (PP)",             classes: ["PP1", "PP2"] },
  { label: "Primary — Grade 1–6",          classes: ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"] },
  { label: "Junior Secondary — Grade 7–9", classes: ["Grade 7", "Grade 8", "Grade 9"] },
  { label: "Senior Secondary — Grade 10–12", classes: ["Grade 10", "Grade 11", "Grade 12"] },
];

function systemBadge(cls: string) {
  if (cls === "PP1" || cls === "PP2") return { label: "Pre-Primary", cls: "bg-green-100 text-green-800 border-green-200" };
  const grade = parseInt(cls.replace(/\D/g, ""), 10);
  if (grade >= 10) return { label: "Senior Secondary", cls: "bg-violet-100 text-violet-800 border-violet-200" };
  if (grade >= 7)  return { label: "Junior Secondary", cls: "bg-blue-100 text-blue-800 border-blue-200" };
  return { label: "Primary", cls: "bg-sky-100 text-sky-800 border-sky-200" };
}

export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [studentToDelete, setStudentToDelete] = useState<number | null>(null);
  const [, setLocation] = useLocation();
  
  const { data: students, isPending } = useListStudents({ 
    search: search || undefined, 
    class: selectedClass === "all" ? undefined : (selectedClass || undefined) 
  });
  
  const deleteMutation = useDeleteStudent();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!studentToDelete) return;
    
    deleteMutation.mutate({ id: studentToDelete }, {
      onSuccess: () => {
        toast({ title: "Student deleted successfully" });
        queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
        setStudentToDelete(null);
      },
      onError: (err) => {
        toast({ 
          variant: "destructive", 
          title: "Failed to delete", 
          description: (err as { error?: string }).error || "An error occurred" 
        });
        setStudentToDelete(null);
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">Manage student records and admissions.</p>
        </div>
        <Link href="/students/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-card p-4 rounded-lg border shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or admission number..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Filter by class" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {CLASS_GROUPS.map(group => (
              <SelectGroup key={group.label}>
                <SelectLabel className="text-xs font-semibold text-muted-foreground">{group.label}</SelectLabel>
                {group.classes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Admission No.</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Parent Phone</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 rounded-md" /></TableCell>
                </TableRow>
              ))
            ) : students?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                  No students found.
                </TableCell>
              </TableRow>
            ) : (
              students?.map((student) => (
                <TableRow
                  key={student.id}
                  className="cursor-pointer hover:bg-muted/60 transition-colors"
                  onClick={() => setLocation(`/students/${student.id}`)}
                >
                  <TableCell className="font-medium text-sidebar-ring">{student.admissionNumber}</TableCell>
                  <TableCell className="font-semibold">{student.name}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span>{student.class}</span>
                      {(() => { const b = systemBadge(student.class); return <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${b.cls}`}>{b.label}</span>; })()}
                    </div>
                  </TableCell>
                  <TableCell>{student.parentPhone}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(student.createdAt)}</TableCell>
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <Link href={`/students/${student.id}/edit`}>
                          <DropdownMenuItem className="cursor-pointer">
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Details
                          </DropdownMenuItem>
                        </Link>
                        <Link href={`/students/${student.id}/documents`}>
                          <DropdownMenuItem className="cursor-pointer">
                            <FolderOpen className="mr-2 h-4 w-4" />
                            Documents
                          </DropdownMenuItem>
                        </Link>
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive cursor-pointer"
                          onClick={() => setStudentToDelete(student.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!studentToDelete} onOpenChange={(open) => !open && setStudentToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the student
              record and any associated data (depending on database constraints).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}