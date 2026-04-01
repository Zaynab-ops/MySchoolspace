import { Link, useLocation } from "wouter";
import { useGetMe, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { LayoutDashboard, Users, CreditCard, FileText, Send, LogOut, Loader2, GraduationCap, DollarSign, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location, setLocation] = useLocation();
  const { data: user, isPending, isError } = useGetMe();
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isPending && (isError || !user)) {
      setLocation("/login");
    }
  }, [isPending, isError, user, setLocation]);

  if (isPending) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !user) {
    return null;
  }

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/login");
      }
    });
  };

  const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/students", label: "Students", icon: Users },
    { href: "/fee-structures", label: "Fee Structures", icon: CreditCard },
    { href: "/invoices", label: "Invoices", icon: FileText },
    { href: "/payments", label: "Payments", icon: DollarSign },
    { href: "/sms", label: "SMS Reminders", icon: Send },
  ];

  const schoolName = (user as { schoolName?: string }).schoolName ?? "My School";

  return (
    <div className="min-h-[100dvh] flex bg-muted/20">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar border-r border-sidebar-border hidden md:flex flex-col text-sidebar-foreground fixed inset-y-0 z-10">
        <div className="h-16 flex items-center px-6 border-b border-sidebar-border gap-3 bg-sidebar/95 backdrop-blur">
          <div className="bg-primary/20 p-1.5 rounded-md">
            <GraduationCap className="h-5 w-5 text-primary" />
          </div>
          <div className="overflow-hidden">
            <span className="font-bold text-sm tracking-tight block truncate">{schoolName}</span>
            <span className="text-[10px] text-sidebar-foreground/50 uppercase tracking-widest">Fee Management</span>
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} className="block">
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={`w-full justify-start gap-3 transition-colors ${
                    isActive ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm" : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </Link>
            );
          })}
        </div>
        
        <div className="p-4 border-t border-sidebar-border bg-sidebar/50">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold uppercase flex-shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/60 truncate">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-2 mb-3 text-xs text-sidebar-foreground/50">
            <Building2 className="h-3 w-3 flex-shrink-0" />
            <span className="truncate">{schoolName}</span>
          </div>
          <Button 
            variant="outline" 
            className="w-full justify-start gap-3 border-sidebar-border hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={handleLogout}
            disabled={logoutMutation.isPending}
          >
            {logoutMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-[100dvh]">
        <header className="h-16 md:hidden flex items-center px-4 border-b bg-background sticky top-0 z-20">
          <div className="font-bold text-lg tracking-tight flex items-center gap-2">
             <GraduationCap className="h-5 w-5 text-primary" />
             {schoolName}
          </div>
        </header>
        <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
