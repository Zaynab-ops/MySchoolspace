import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegisterSchool, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GraduationCap, Loader2, Building2, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function RegisterPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const registerMutation = useRegisterSchool();
  
  const [form, setForm] = useState({
    schoolName: "",
    schoolAddress: "",
    schoolPhone: "",
    schoolEmail: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    confirmPassword: "",
  });

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (form.adminPassword !== form.confirmPassword) {
      toast({ variant: "destructive", title: "Passwords do not match" });
      return;
    }
    if (form.adminPassword.length < 6) {
      toast({ variant: "destructive", title: "Password must be at least 6 characters" });
      return;
    }

    registerMutation.mutate(
      {
        data: {
          schoolName: form.schoolName,
          schoolAddress: form.schoolAddress || undefined,
          schoolPhone: form.schoolPhone || undefined,
          schoolEmail: form.schoolEmail || undefined,
          adminName: form.adminName,
          adminEmail: form.adminEmail,
          adminPassword: form.adminPassword,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          toast({ title: "School registered!", description: "Welcome to SchoolFee Admin." });
          setLocation("/");
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Registration failed",
            description: (error as { error?: string })?.error || "Something went wrong. Please try again.",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-xl shadow-lg border-primary/10">
        <CardHeader className="space-y-2 text-center pb-4">
          <div className="mx-auto bg-primary/10 w-14 h-14 rounded-full flex items-center justify-center mb-1">
            <GraduationCap className="h-7 w-7 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">Register Your School</CardTitle>
          <CardDescription>
            Set up your school and administrator account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* School Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                <Building2 className="h-4 w-4" />
                School Information
              </div>
              <div className="grid gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="schoolName">School Name <span className="text-destructive">*</span></Label>
                  <Input
                    id="schoolName"
                    placeholder="e.g. Sunshine Primary School"
                    required
                    value={form.schoolName}
                    onChange={update("schoolName")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="schoolAddress">Address</Label>
                  <Input
                    id="schoolAddress"
                    placeholder="e.g. 123 School Road, Nairobi"
                    value={form.schoolAddress}
                    onChange={update("schoolAddress")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="schoolPhone">Phone</Label>
                    <Input
                      id="schoolPhone"
                      placeholder="+254700000000"
                      value={form.schoolPhone}
                      onChange={update("schoolPhone")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="schoolEmail">School Email</Label>
                    <Input
                      id="schoolEmail"
                      type="email"
                      placeholder="info@school.edu"
                      value={form.schoolEmail}
                      onChange={update("schoolEmail")}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Account */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                <User className="h-4 w-4" />
                Administrator Account
              </div>
              <div className="grid gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="adminName">Your Full Name <span className="text-destructive">*</span></Label>
                  <Input
                    id="adminName"
                    placeholder="e.g. John Kamau"
                    required
                    value={form.adminName}
                    onChange={update("adminName")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adminEmail">Admin Email <span className="text-destructive">*</span></Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    placeholder="admin@school.edu"
                    required
                    value={form.adminEmail}
                    onChange={update("adminEmail")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="adminPassword">Password <span className="text-destructive">*</span></Label>
                    <Input
                      id="adminPassword"
                      type="password"
                      required
                      minLength={6}
                      value={form.adminPassword}
                      onChange={update("adminPassword")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="confirmPassword">Confirm Password <span className="text-destructive">*</span></Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      required
                      value={form.confirmPassword}
                      onChange={update("confirmPassword")}
                    />
                  </div>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full font-semibold"
              size="lg"
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Registering...</>
              ) : (
                "Register School"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 border-t pt-4">
          <p className="text-sm text-muted-foreground text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
