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
  getListStudentsQueryKey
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { Link } from "wouter";

const CLASSES = ["Form 1", "Form 2", "Form 3", "Form 4", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Class 7", "Class 8"];

const studentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  admissionNumber: z.string().min(2, "Admission number is required"),
  class: z.string().min(1, "Class is required"),
  parentPhone: z.string().min(10, "Valid phone number is required"),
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
    }
  });

  const createMutation = useCreateStudent();
  const updateMutation = useUpdateStudent();

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      admissionNumber: "",
      class: "",
      parentPhone: "",
    },
  });

  useEffect(() => {
    if (student && isEditing) {
      form.reset({
        name: student.name,
        admissionNumber: student.admissionNumber,
        class: student.class,
        parentPhone: student.parentPhone,
      });
    }
  }, [student, isEditing, form]);

  const onSubmit = async (data: StudentFormValues) => {
    try {
      if (isEditing && studentId) {
        await updateMutation.mutateAsync({ id: studentId, data });
        toast({ title: "Student updated successfully" });
        queryClient.invalidateQueries({ queryKey: getGetStudentQueryKey(studentId) });
      } else {
        await createMutation.mutateAsync({ data });
        toast({ title: "Student created successfully" });
      }
      queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey() });
      setLocation("/students");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.error || "Failed to save student",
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
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/students">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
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

      <Card>
        <CardHeader>
          <CardTitle>Student Information</CardTitle>
          <CardDescription>
            All fields are required.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="admissionNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Admission Number</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. ADM-2026" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="class"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Class/Grade</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a class" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {CLASSES.map(c => (
                            <SelectItem key={c} value={c}>{c}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="parentPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parent Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+254..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-end gap-4 border-t pt-6">
                <Link href="/students">
                  <Button variant="outline" type="button">Cancel</Button>
                </Link>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {isEditing ? "Update Student" : "Save Student"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}