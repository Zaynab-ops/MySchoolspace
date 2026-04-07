import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Layout from "@/components/layout";
import WelcomePage from "@/pages/welcome";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import DashboardPage from "@/pages/dashboard";
import StudentsPage from "@/pages/students/index";
import StudentFormPage from "@/pages/students/form";
import StudentProfilePage from "@/pages/students/profile";
import FeeStructuresPage from "@/pages/fee-structures/index";
import InvoicesPage from "@/pages/invoices/index";
import InvoiceDetailPage from "@/pages/invoices/detail";
import PaymentsPage from "@/pages/payments/index";
import SmsRemindersPage from "@/pages/sms/index";
import StaffPage from "@/pages/staff/index";
import AcademicsPage from "@/pages/academics/index";
import GradesPage from "@/pages/grades/index";
import ReportCardPage from "@/pages/grades/report-card";
import AuditLogsPage from "@/pages/audit-logs/index";
import ParentLoginPage from "@/pages/parent-portal/login";
import ParentDashboardPage from "@/pages/parent-portal/dashboard";
import StudentDocumentsPage from "@/pages/students/documents";
import MpesaReconcilePage from "@/pages/mpesa-reconcile/index";
import SettingsPage from "@/pages/settings";
import TeacherLoginPage from "@/pages/teacher-portal/login";
import TeacherDashboardPage from "@/pages/teacher-portal/dashboard";
import StaffSetupPage from "@/pages/staff/setup";
import PrivacyPolicyPage from "@/pages/privacy-policy";
import TermsPage from "@/pages/terms";
import PrincipalLoginPage from "@/pages/principal-portal/login";
import PrincipalDashboardPage from "@/pages/principal-portal/dashboard";
import AnnouncementsPage from "@/pages/announcements/index";
import TimetablePage from "@/pages/timetable/index";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if ((error as { status?: number })?.status === 401) return false;
        return failureCount < 1;
      },
      staleTime: 30000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* Parent portal — no admin Layout */}
      <Route path="/parent-login" component={ParentLoginPage} />
      <Route path="/parent-portal/login" component={ParentLoginPage} />
      <Route path="/parent-portal" component={ParentDashboardPage} />

      {/* Public welcome / landing page */}
      <Route path="/" component={WelcomePage} />

      {/* Admin protected routes */}
      <Route path="/dashboard">
        <Layout><DashboardPage /></Layout>
      </Route>
      <Route path="/students">
        <Layout><StudentsPage /></Layout>
      </Route>
      <Route path="/students/new">
        <Layout><StudentFormPage /></Layout>
      </Route>
      <Route path="/students/:id/edit">
        <Layout><StudentFormPage /></Layout>
      </Route>
      <Route path="/students/:studentId/documents">
        <Layout><StudentDocumentsPage /></Layout>
      </Route>
      <Route path="/students/:id">
        <Layout><StudentProfilePage /></Layout>
      </Route>
      <Route path="/staff">
        <Layout><StaffPage /></Layout>
      </Route>
      <Route path="/academics">
        <Layout><AcademicsPage /></Layout>
      </Route>
      <Route path="/grades">
        <Layout><GradesPage /></Layout>
      </Route>
      <Route path="/grades/report-card/:studentId">
        <Layout><ReportCardPage /></Layout>
      </Route>
      <Route path="/fee-structures">
        <Layout><FeeStructuresPage /></Layout>
      </Route>
      <Route path="/invoices">
        <Layout><InvoicesPage /></Layout>
      </Route>
      <Route path="/invoices/:id">
        <Layout><InvoiceDetailPage /></Layout>
      </Route>
      <Route path="/payments">
        <Layout><PaymentsPage /></Layout>
      </Route>
      <Route path="/sms">
        <Layout><SmsRemindersPage /></Layout>
      </Route>
      <Route path="/audit-logs">
        <Layout><AuditLogsPage /></Layout>
      </Route>
      <Route path="/mpesa-reconcile">
        <Layout><MpesaReconcilePage /></Layout>
      </Route>
      <Route path="/settings">
        <Layout><SettingsPage /></Layout>
      </Route>

      <Route path="/teacher-login" component={TeacherLoginPage} />
      <Route path="/teacher-portal" component={TeacherDashboardPage} />

      {/* Principal portal */}
      <Route path="/principal-login" component={PrincipalLoginPage} />
      <Route path="/principal-portal" component={PrincipalDashboardPage} />

      {/* Admin: Announcements & Timetable */}
      <Route path="/announcements">
        <Layout><AnnouncementsPage /></Layout>
      </Route>
      <Route path="/timetable">
        <Layout><TimetablePage /></Layout>
      </Route>

      {/* Staff account setup — public, no Layout */}
      <Route path="/staff/setup/:token" component={StaffSetupPage} />

      {/* Legal pages — public, no Layout */}
      <Route path="/privacy-policy" component={PrivacyPolicyPage} />
      <Route path="/terms" component={TermsPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
