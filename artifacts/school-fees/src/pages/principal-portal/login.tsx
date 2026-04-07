import { useState } from "react";
import { useLocation } from "wouter";
import { useStaffLogin, getGetStaffMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { GraduationCap, Loader2, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PrincipalLoginPage() {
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
        onSuccess: (data) => {
          const role = (data as { staff?: { role?: string } })?.staff?.role ?? "";
          if (!["principal", "headteacher", "admin"].includes(role)) {
            toast({
              variant: "destructive",
              title: "Access denied",
              description: "This portal is for principals and school leadership only.",
            });
            return;
          }
          queryClient.invalidateQueries({ queryKey: getGetStaffMeQueryKey() });
          setLocation("/principal-portal");
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Login failed",
            description: (error as { error?: string })?.error || "Invalid credentials.",
          });
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md shadow-xl border-purple-100">
        <CardHeader className="space-y-2 text-center pb-6">
          <div className="mx-auto bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mb-2">
            <Shield className="h-8 w-8 text-purple-700" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-purple-900">Principal Portal</CardTitle>
          <CardDescription>School leadership access — principals &amp; headteachers</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="principal@school.edu"
                required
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
              className="w-full mt-4 font-semibold bg-purple-700 hover:bg-purple-800"
              size="lg"
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in...</>
              ) : (
                "Sign In to Principal Portal"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 border-t pt-4">
          <p className="text-xs text-muted-foreground text-center">
            Other portals:{" "}
            <a href="/login" className="text-purple-700 hover:underline">Admin</a>
            {" · "}
            <a href="/teacher-login" className="text-purple-700 hover:underline">Teacher</a>
            {" · "}
            <a href="/parent-portal/login" className="text-purple-700 hover:underline">Parent</a>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
