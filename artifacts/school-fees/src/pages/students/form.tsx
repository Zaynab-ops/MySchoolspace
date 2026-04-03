import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  useCreateStudent,
  useUpdateStudent,
  useGetStudent,
  getGetStudentQueryKey,
  getListStudentsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { Link } from "wouter";

// Kenya CBC / CBE class structure
const CLASS_GROUPS = [
  {
    label: "Pre-Primary (PP)",
    classes: ["PP1", "PP2"],
  },
  {
    label: "CBC Primary — Grade 1–6",
    classes: ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"],
  },
  {
    label: "CBC Junior Secondary — Grade 7–9",
    classes: ["Grade 7", "Grade 8", "Grade 9"],
  },
  {
    label: "CBE Senior Secondary — Grade 10–12",
    classes: ["Grade 10", "Grade 11", "Grade 12"],
  },
];

const STREAMS = ["A", "B", "C", "D", "East", "West", "North", "South"];
const GENDERS = ["Male", "Female", "Other"];

const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  admissionNumber: z.string().min(2, "Admission number is required"),
  class: z.string().min(1, "Class is required"),
  stream: z.string().optional(),
  gender: z.string().optional(),
  dateOfBirth: z.string().optional(),
  admissionDate: z.string().optional(),
  parentPhone: z.string().min(10, "Valid phone number is required"),
  parentName: z.string().optional(),
  parentEmail: z.string().email("Invalid email").optional().or(z.literal("")),
});

type StudentFormValues = z.infer<typeof studentSchema>;

export default function StudentFormPage() {
  const params = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const isEditing = !!params.id && params.id !== "new";
  const studentId = isEditing ? parseInt(params.id as string) : undefined;

  const { data: student, isPending: isLoadingStudent } = useGetStudent(studentId || 0, {
    query: {
      enabled: isEditing && !!studentId,
      queryKey: studentId ? getGetStudentQueryKey(studentId) : ["none"],
    },
  });

  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "", admissionNumber: "", class: "", stream: "",
      gender: "", dateOfBirth: "", admissionDate: "",
      parentPhone: "", parentName: "", parentEmail: "",
    },
  });

  useEffect(() => {
    if (student && isEditing) {
      form.reset({
        name: student.name,
        admissionNumber: student.admissionNumber,
        class: student.class,
        stream: student.stream ?? "",
        gender: student.gender ?? "",
        dateOfBirth: student.dateOfBirth ?? "",
        admissionDate: student.admissionDate ?? "",
        parentPhone: student.parentPhone,
        parentName: student.parentName ?? "",
        parentEmail: student.parentEmail ?? "",
      });
    }
  }, [student, isEditing, form]);

  const onSubmit = async (data: StudentFormValues) => {
    const clean = {
      ...data,
      stream: (data.stream && data.stream !== "none") ? data.stream : undefined,
      gender: (data.gender && data.gender !== "unspecified") ? data.gender : undefined,
      dateOfBirth: data.dateOfBirth || undefined,
      admissionDate: data.admissionDate || undefined,
      parentName: data.parentName || undefined,
      parentEmail: data.parentEmail || undefined,
    };
    try {
      if (isEditing && studentId) {
        await updateMutation.mutateAsync({ id: studentId, data: clean });
        toast({ title: "Student updated successfully" });
        queryClient.invalidateQueries({ queryKey: getGetStudentQueryKey(studentId) });
      } else {
        await createMutation.mutateAsync({ data: clean });
        toast({ title: "Student created successfully" });
      }
      queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
      setLocation("/students");
    } catch (error: unknown) {
      toast({
        variant: "destructive",
        title: "Error",
        description: (error as { error?: string })?.error || "Failed to save student",
      });
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoadingStudent) {
    return (
      <div className="flex h-full items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/students">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isEditing ? "Edit Student" : "Add New Student"}
          </h1>
          <p className="text-muted-foreground">
            {isEditing ? "Update existing student details." : "Enter the details for the new admission."}
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Student identity and class details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField control={form.control} name="admissionNumber" render={({ field }) => (
                  <FormItem><FormLabel>Admission Number *</FormLabel><FormControl><Input placeholder="ADM-2026-001" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem><FormLabel>Full Name *</FormLabel><FormControl><Input placeholder="John Kamau" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="class" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Class / Grade *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select grade level" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {CLASS_GROUPS.map((group) => (
                          <SelectGroup key={group.label}>
                            <SelectLabel className="text-xs font-semibold text-muted-foreground px-2 py-1.5">
                              {group.label}
                            </SelectLabel>
                            {group.classes.map((c) => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
                          </SelectGroup>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="stream" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stream</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select stream" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="none">No Stream</SelectItem>
                        {STREAMS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="gender" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="unspecified">Prefer not to say</SelectItem>
                        {GENDERS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="dateOfBirth" render={({ field }) => (
                  <FormItem><FormLabel>Date of Birth</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="admissionDate" render={({ field }) => (
                  <FormItem><FormLabel>Admission Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Parent / Guardian Details</CardTitle>
              <CardDescription>Contact information for the student's parent or guardian</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField control={form.control} name="parentName" render={({ field }) => (
                  <FormItem><FormLabel>Parent / Guardian Name</FormLabel><FormControl><Input placeholder="Jane Kamau" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="parentPhone" render={({ field }) => (
                  <FormItem><FormLabel>Parent Phone *</FormLabel><FormControl><Input placeholder="+254..." {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="parentEmail" render={({ field }) => (
                  <FormItem className="sm:col-span-2"><FormLabel>Parent Email</FormLabel><FormControl><Input type="email" placeholder="parent@email.com" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Link href="/students">
              <Button variant="outline" type="button">Cancel</Button>
            </Link>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {isEditing ? "Update Student" : "Save Student"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
