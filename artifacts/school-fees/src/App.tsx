import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Layout from "@/components/layout";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import DashboardPage from "@/pages/dashboard";
import StudentsPage from "@/pages/students/index";
import StudentFormPage from "@/pages/students/form";
import FeeStructuresPage from "@/pages/fee-structures/index";
import InvoicesPage from "@/pages/invoices/index";
import InvoiceDetailPage from "@/pages/invoices/detail";
import PaymentsPage from "@/pages/payments/index";
import SmsRemindersPage from "@/pages/sms/index";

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
      
      {/* Protected Routes wrapped in Layout */}
      <Route path="/">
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
