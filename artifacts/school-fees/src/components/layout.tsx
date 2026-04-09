import { Link, useLocation } from "wouter";
import { useGetMe, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, CreditCard, FileText, Send, LogOut, Loader2,
  GraduationCap, DollarSign, Building2, UserCheck, BookOpen, ShieldCheck,
  ChevronLeft, ChevronRight, Menu, RefreshCw, Settings, Megaphone, Calendar,
  Download, Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location, setLocation] = useLocation();
  const { data: user, isPending, isError } = useGetMe();
  const logoutMutation = useLogout();
  const queryClient = useQueryClient();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLang();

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

  if (isError || !user) return null;

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        setLocation("/login");
      },
    });
  };

  const schoolName = (user as { schoolName?: string }).schoolName ?? "My School";
  const sidebarW = collapsed ? "w-16" : "w-64";

  const NAV_GROUPS = [
    {
      label: "Overview",
      items: [
        { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
      ],
    },
    {
      label: "People",
      items: [
        { href: "/students", label: t("students"), icon: Users },
        { href: "/staff", label: t("staff"), icon: UserCheck },
      ],
    },
    {
      label: "Academics",
      items: [
        { href: "/academics", label: t("academics"), icon: BookOpen },
        { href: "/grades", label: t("grades"), icon: GraduationCap },
      ],
    },
    {
      label: "Finance",
      items: [
        { href: "/fee-structures", label: t("feeStructures"), icon: CreditCard },
        { href: "/invoices", label: t("invoices"), icon: FileText },
        { href: "/payments", label: t("payments"), icon: DollarSign },
        { href: "/mpesa-reconcile", label: t("mobileMoney"), icon: RefreshCw },
      ],
    },
    {
      label: "Communication",
      items: [
        { href: "/sms", label: t("sms"), icon: Send },
        { href: "/announcements", label: t("announcements"), icon: Megaphone },
      ],
    },
    {
      label: "Schedule",
      items: [
        { href: "/timetable", label: t("timetable"), icon: Calendar },
      ],
    },
    {
      label: "Ministry",
      items: [
        { href: "/ministry-export", label: t("ministryExport"), icon: Download },
      ],
    },
    {
      label: "Admin",
      items: [
        { href: "/audit-logs", label: t("auditLogs"), icon: ShieldCheck },
        { href: "/settings", label: t("settings"), icon: Settings },
      ],
    },
  ];

  const NavContent = () => (
    <>
      <div className="h-16 flex items-center px-4 border-b border-sidebar-border bg-sidebar/95 backdrop-blur gap-3 flex-shrink-0">
        <div className="bg-primary/20 p-1.5 rounded-md flex-shrink-0">
          <GraduationCap className="h-5 w-5 text-primary" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden flex-1">
            <span className="font-bold text-sm tracking-tight block truncate">{schoolName}</span>
            <span className="text-[10px] text-sidebar-foreground/50 uppercase tracking-widest">MySchoolspace</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="hidden md:flex ml-auto h-7 w-7 text-sidebar-foreground/60 hover:text-sidebar-foreground"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className={`w-full ${collapsed ? "justify-center px-0" : "justify-start gap-3"} transition-colors ${
                        isActive
                          ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm"
                          : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                      }`}
                      title={collapsed ? item.label : undefined}
                    >
                      <item.icon className="h-4 w-4 flex-shrink-0" />
                      {!collapsed && item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-sidebar-border bg-sidebar/50 space-y-2">
        {/* Language toggle */}
        <Button
          variant="ghost"
          size="sm"
          className={`w-full ${collapsed ? "justify-center px-0" : "justify-start gap-2"} text-sidebar-foreground/60 hover:text-sidebar-foreground text-xs`}
          onClick={() => setLang(lang === "en" ? "so" : "en")}
          title={collapsed ? (lang === "en" ? "Switch to Somali" : "Switch to English") : undefined}
        >
          <Languages className="h-4 w-4 flex-shrink-0" />
          {!collapsed && (lang === "en" ? "🇸🇴 Af Soomaali" : "🇬🇧 English")}
        </Button>

        {!collapsed && (
          <div className="flex items-center gap-3 px-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold uppercase flex-shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/60 truncate flex items-center gap-1">
                <Building2 className="h-3 w-3" />{schoolName}
              </p>
            </div>
          </div>
        )}
        <Button
          variant="outline"
          className={`w-full ${collapsed ? "justify-center px-0" : "justify-start gap-3"} border-sidebar-border hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`}
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          title={collapsed ? t("logout") : undefined}
        >
          {logoutMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
          {!collapsed && t("logout")}
        </Button>
      </div>
    </>
  );

  return (
    <div className="min-h-[100dvh] flex bg-muted/20">
      {/* Desktop Sidebar */}
      <aside className={`${sidebarW} bg-sidebar border-r border-sidebar-border hidden md:flex flex-col text-sidebar-foreground fixed inset-y-0 z-10 transition-all duration-200`}>
        <NavContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-sidebar flex flex-col text-sidebar-foreground border-r border-sidebar-border">
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${collapsed ? "md:ml-16" : "md:ml-64"} flex flex-col min-h-[100dvh] transition-all duration-200`}>
        <header className="h-16 md:hidden flex items-center px-4 border-b bg-background sticky top-0 z-20 gap-3">
          <Button variant="ghost" size="icon" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </Button>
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
