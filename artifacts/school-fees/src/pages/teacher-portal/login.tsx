import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useStaffLogin } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GraduationCap, Loader2, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function TeacherLoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const loginMutation = useStaffLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(
      { data: { email, password } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries();
          setLocation("/teacher-portal");
        },
        onError: () => {
          toast({
            variant: "destructive",
            title: "Login failed",
            description: "Invalid email or password. Contact your school admin if you need an account set up.",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 p-4">
      <div className="w-full max-w-md space-y-4">
        {/* Header branding */}
        <div className="text-center mb-2">
          <div className="inline-flex items-center gap-2.5 mb-4">
            <div className="bg-indigo-700 w-10 h-10 rounded-xl flex items-center justify-center shadow-sm">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900">MySchoolspace</span>
          </div>
        </div>

        <Card className="shadow-lg border-indigo-100">
          <CardHeader className="text-center space-y-2 pb-5">
            <div className="mx-auto bg-indigo-100 w-14 h-14 rounded-2xl flex items-center justify-center mb-1">
              <BookOpen className="h-7 w-7 text-indigo-700" />
            </div>
            <CardTitle className="text-2xl font-bold">Teacher Portal</CardTitle>
            <CardDescription>Sign in to view your students and enter grades</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  placeholder="you@school.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-indigo-700 hover:bg-indigo-800 font-semibold"
                size="lg"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Signing in...</>
                  : "Sign In"}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col gap-2 border-t pt-4">
            <p className="text-sm text-muted-foreground text-center">
              No account yet? Ask your school admin to set one up for you.
            </p>
            <p className="text-sm text-muted-foreground text-center">
              Are you an admin? <Link href="/login" className="text-indigo-700 hover:underline font-medium">Admin login</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
