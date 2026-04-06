import { Link } from "wouter";
import {
  GraduationCap, Users, CreditCard, BookOpen, BarChart3, MessageSquare,
  ShieldCheck, ChevronRight, CheckCircle2, Smartphone, ClipboardList,
  Star, TrendingUp, Bell, FileText, DollarSign, UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Users,
    title: "Student Management",
    description: "Complete profiles with academic history, documents, and parent contacts — all in one place.",
  },
  {
    icon: CreditCard,
    title: "Fee Collection via M-Pesa",
    description: "STK Push directly to parents' phones. Payments reconcile automatically — no manual entry.",
  },
  {
    icon: BookOpen,
    title: "CBC Grading",
    description: "Full CBC support from PP1 to Grade 12. EE, ME, AE, BE across all grade bands.",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    description: "Live dashboards on fee collection rates, academic performance, and class breakdowns.",
  },
  {
    icon: MessageSquare,
    title: "Bulk SMS & WhatsApp",
    description: "Send fee reminders and results to every parent in your school in under 30 seconds.",
  },
  {
    icon: ShieldCheck,
    title: "Audit Logs",
    description: "Every action is logged. Stay compliant and trace any change with a full audit trail.",
  },
];

const highlights = [
  "Multi-school architecture — every school's data is fully isolated",
  "M-Pesa Daraja STK Push for instant, reconciled fee collection",
  "Report cards generated in seconds for any student or class",
  "Parent portal for real-time fee and grade visibility",
  "Staff management with roles and attendance records",
  "Secure, cloud-hosted — accessible from any device, anywhere",
];

const testimonials = [
  {
    quote: "We used to spend 3 days every term chasing fee payments. With MySchoolspace, parents pay via M-Pesa and it's done.",
    name: "Margaret Wangari",
    title: "Principal, Greenfield Primary School",
    initials: "MW",
    color: "bg-blue-700",
  },
  {
    quote: "The CBC report cards used to take us a week to prepare. Now I generate them in minutes for the entire school.",
    name: "David Ochieng",
    title: "Deputy Head, Sunrise Academy",
    initials: "DO",
    color: "bg-teal-700",
  },
  {
    quote: "Parents actually call to thank us now — they love getting M-Pesa receipts and seeing grades online.",
    name: "Grace Akinyi",
    title: "School Administrator, Lakeside Junior",
    initials: "GA",
    color: "bg-indigo-700",
  },
];

function DashboardMockup() {
  const barData = [65, 80, 55, 90, 72, 88];
  const barLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const maxBar = 90;

  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-200 bg-slate-100 select-none">
      {/* Window chrome */}
      <div className="h-8 bg-slate-200 flex items-center px-3 gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
        <div className="flex-1 mx-4 h-4 bg-white/60 rounded text-[9px] text-slate-400 flex items-center px-2">
          myschoolspace.com/dashboard
        </div>
      </div>

      {/* App shell */}
      <div className="flex h-[380px]">
        {/* Sidebar */}
        <div className="w-40 bg-[#0f172a] flex flex-col py-3 px-2 flex-shrink-0">
          <div className="flex items-center gap-1.5 px-2 mb-4">
            <div className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center flex-shrink-0">
              <GraduationCap className="h-3 w-3 text-white" />
            </div>
            <span className="text-[9px] font-bold text-white">MySchoolspace</span>
          </div>
          {[
            { icon: BarChart3, label: "Dashboard", active: true },
            { icon: Users, label: "Students", active: false },
            { icon: UserCheck, label: "Staff", active: false },
            { icon: BookOpen, label: "Grades", active: false },
            { icon: CreditCard, label: "Fee Structures", active: false },
            { icon: FileText, label: "Invoices", active: false },
            { icon: DollarSign, label: "Payments", active: false },
            { icon: MessageSquare, label: "SMS", active: false },
          ].map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-md mb-0.5 ${
                active ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon className="h-3 w-3 flex-shrink-0" />
              <span className="text-[9px] font-medium">{label}</span>
            </div>
          ))}
        </div>

        {/* Main content */}
        <div className="flex-1 bg-slate-50 overflow-hidden">
          {/* Top bar */}
          <div className="h-8 bg-white border-b border-slate-100 flex items-center justify-between px-3">
            <span className="text-[9px] font-semibold text-slate-700">Dashboard — 2026 Term 1</span>
            <div className="flex items-center gap-2">
              <Bell className="h-3 w-3 text-slate-400" />
              <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                <span className="text-[7px] text-white font-bold">AD</span>
              </div>
            </div>
          </div>

          <div className="p-3 space-y-3 overflow-hidden">
            {/* KPI cards */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Total Students", value: "342", sub: "+12 this term", color: "text-blue-600", bg: "bg-blue-50" },
                { label: "Fees Collected", value: "KES 1.2M", sub: "87% of target", color: "text-green-600", bg: "bg-green-50" },
                { label: "Outstanding", value: "KES 178K", sub: "42 invoices", color: "text-orange-600", bg: "bg-orange-50" },
                { label: "Active Staff", value: "28", sub: "All present today", color: "text-purple-600", bg: "bg-purple-50" },
              ].map(({ label, value, sub, color, bg }) => (
                <div key={label} className="bg-white rounded-lg p-2 border border-slate-100">
                  <div className={`text-[8px] font-medium ${color} mb-1`}>{label}</div>
                  <div className="text-[13px] font-extrabold text-slate-800">{value}</div>
                  <div className={`text-[7px] ${bg} ${color} rounded px-1 py-0.5 mt-1 inline-block font-medium`}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Chart + recent payments */}
            <div className="grid grid-cols-5 gap-2">
              {/* Bar chart */}
              <div className="col-span-3 bg-white rounded-lg p-3 border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-semibold text-slate-700">Fee Collection Trend</span>
                  <div className="flex items-center gap-1 text-[7px] text-green-600 font-medium">
                    <TrendingUp className="h-2.5 w-2.5" />
                    +14% vs last term
                  </div>
                </div>
                <div className="flex items-end gap-1.5 h-20">
                  {barData.map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                      <div
                        className="w-full rounded-t-sm bg-blue-500"
                        style={{ height: `${(val / maxBar) * 68}px` }}
                      />
                      <span className="text-[7px] text-slate-400">{barLabels[i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent payments */}
              <div className="col-span-2 bg-white rounded-lg p-2 border border-slate-100">
                <div className="text-[9px] font-semibold text-slate-700 mb-2">Recent Payments</div>
                <div className="space-y-1.5">
                  {[
                    { name: "J. Kamau", amount: "KES 15,000", status: "Paid", color: "bg-green-100 text-green-700" },
                    { name: "M. Wanjiku", amount: "KES 7,500", status: "Partial", color: "bg-yellow-100 text-yellow-700" },
                    { name: "D. Waweru", amount: "KES 15,000", status: "Paid", color: "bg-green-100 text-green-700" },
                    { name: "A. Omondi", amount: "KES 15,000", status: "Paid", color: "bg-green-100 text-green-700" },
                  ].map(({ name, amount, status, color }) => (
                    <div key={name} className="flex items-center justify-between">
                      <div>
                        <div className="text-[8px] font-medium text-slate-700">{name}</div>
                        <div className="text-[7px] text-slate-400">{amount}</div>
                      </div>
                      <span className={`text-[7px] font-semibold rounded-full px-1.5 py-0.5 ${color}`}>{status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Grade summary row */}
            <div className="bg-white rounded-lg p-2 border border-slate-100">
              <div className="text-[9px] font-semibold text-slate-700 mb-1.5">CBC Grade Distribution — Grade 4</div>
              <div className="flex gap-2">
                {[
                  { label: "Exceeds Expectation", short: "EE", pct: 32, color: "bg-green-500" },
                  { label: "Meets Expectation", short: "ME", pct: 45, color: "bg-blue-500" },
                  { label: "Approaches Expectation", short: "AE", pct: 18, color: "bg-yellow-500" },
                  { label: "Below Expectation", short: "BE", pct: 5, color: "bg-red-400" },
                ].map(({ short, pct, color, label }) => (
                  <div key={short} className="flex-1">
                    <div className="flex justify-between mb-0.5">
                      <span className="text-[7px] text-slate-500">{short}</span>
                      <span className="text-[7px] font-semibold text-slate-700">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-[6px] text-slate-400 mt-0.5 truncate">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">

      {/* ── Navigation ──────────────────────────────────────────────────────── */}
      <header className="border-b border-slate-100 bg-white/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-900 w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900 tracking-tight">MySchoolspace</span>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">Features</a>
            <a href="#testimonials" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">Reviews</a>
            <a href="#portals" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">Portals</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">
              Sign In
            </Link>
            <Link href="/register">
              <Button className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-5">
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800">
        {/* Dot pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-indigo-700/20 blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-0">
          {/* Social proof pill */}
          <div className="flex justify-center mb-6">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium backdrop-blur">
              <div className="flex -space-x-1">
                {["bg-green-400", "bg-blue-400", "bg-yellow-400"].map((c, i) => (
                  <div key={i} className={`w-4 h-4 rounded-full ${c} border border-blue-900`} />
                ))}
              </div>
              Trusted by <span className="text-white font-bold mx-1">200+</span> Kenyan schools
            </div>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight mb-5 text-center">
            Run your school
            <br />
            <span className="text-blue-300">smarter, not harder.</span>
          </h1>

          {/* Benefit subheadline */}
          <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto mb-8 leading-relaxed text-center">
            So you spend less time chasing fees and filling registers —
            and more time on what actually matters: <strong className="text-white">teaching.</strong>
          </p>

          {/* Single dominant CTA */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-6">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-10 h-13 text-base shadow-2xl"
              >
                Register Your School — It's Free
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login" className="text-blue-200 hover:text-white text-sm font-medium underline underline-offset-2 transition-colors">
              Already have an account? Sign in
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex justify-center gap-8 mb-10">
            {[
              { value: "200+", label: "Schools onboarded" },
              { value: "24 hrs", label: "Average setup time" },
              { value: "100%", label: "Cloud-based & secure" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-extrabold text-white">{value}</div>
                <div className="text-xs text-blue-300 mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Product mockup */}
          <div className="max-w-4xl mx-auto">
            <DashboardMockup />
          </div>
        </div>

        {/* Fade into next section */}
        <div className="h-16 bg-gradient-to-b from-transparent to-slate-50" />
      </section>

      {/* ── Features grid ───────────────────────────────────────────────────── */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
              Everything your school needs
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              From admission to graduation — one platform, zero paperwork.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-md hover:border-blue-100 transition-all group"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center mb-4 transition-colors">
                  <Icon className="h-5 w-5 text-blue-900" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why section ─────────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: visual card */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-950 to-blue-800 rounded-3xl p-8 text-white shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-bold">Greenfield Primary School</div>
                    <div className="text-blue-300 text-xs">Academic Year 2026 · Term 1</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { label: "Total Students", value: "342" },
                    { label: "Fees Collected", value: "KES 1.2M" },
                    { label: "Collection Rate", value: "87%" },
                    { label: "Active Staff", value: "28" },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-white/10 rounded-xl p-3">
                      <div className="text-xl font-bold">{value}</div>
                      <div className="text-blue-200 text-xs mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  {[
                    "John Kamau — Grade 4 · KES 15,000 ✓",
                    "Mary Wanjiku — Grade 4 · KES 7,500 (partial)",
                    "Diana Waweru — Grade 9 · KES 15,000 ✓",
                  ].map((s) => (
                    <div key={s} className="text-xs text-blue-100 bg-white/10 rounded-lg px-3 py-2">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-green-500 text-white text-xs font-bold rounded-xl px-4 py-2 shadow-lg flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5" />
                M-Pesa STK Push integrated
              </div>
            </div>

            {/* Right: checklist */}
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">
                Built for Kenyan schools,
                <br />
                <span className="text-blue-900">CBC-ready from day one.</span>
              </h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                Whether you run a nursery or a senior secondary — MySchoolspace adapts
                to your curriculum, your fee structures, and your workflows.
              </p>
              <ul className="space-y-3">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <span className="text-slate-600 text-sm leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────────── */}
      <section id="testimonials" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">What schools are saying</h2>
            <div className="flex justify-center gap-0.5 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-slate-500">Rated 4.9/5 by school administrators across Kenya</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(({ quote, name, title, initials, color }) => (
              <div key={name} className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col gap-4">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed flex-1">"{quote}"</p>
                <div className="flex items-center gap-3 pt-2 border-t border-slate-50">
                  <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center flex-shrink-0`}>
                    <span className="text-xs font-bold text-white">{initials}</span>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{name}</div>
                    <div className="text-xs text-slate-500">{title}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Three portals ───────────────────────────────────────────────────── */}
      <section id="portals" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900">One platform, three portals</h2>
            <p className="text-slate-500 mt-2">Different access levels for every stakeholder in your school</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: ClipboardList,
                role: "School Admin",
                color: "bg-blue-900",
                description: "Full access — students, staff, grades, fees, SMS, reports, and audit logs.",
                cta: "Admin Login",
                href: "/login",
              },
              {
                icon: BookOpen,
                role: "Teacher / Staff",
                color: "bg-indigo-700",
                description: "Enter grades, view class lists, submit reports, and track student progress.",
                cta: "Staff Login",
                href: "/login",
              },
              {
                icon: Users,
                role: "Parent",
                color: "bg-teal-700",
                description: "Check your child's fee balance, view report cards, and receive school updates.",
                cta: "Parent Portal",
                href: "/parent-login",
              },
            ].map(({ icon: Icon, role, color, description, cta, href }) => (
              <div
                key={role}
                className="bg-slate-50 rounded-2xl border border-slate-100 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow"
              >
                <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">{role}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
                </div>
                <Link href={href} className="mt-auto">
                  <Button variant="outline" className="w-full font-medium text-sm bg-white">
                    {cta}
                    <ChevronRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ───────────────────────────────────────────────────────── */}
      <section className="py-20 bg-blue-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium mb-6">
            Setup takes less than 24 hours
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to modernise your school?
          </h2>
          <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">
            Join 200+ schools across Kenya already saving hours every week on admin,
            fees, and parent communication.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 h-12">
                Register Your School — Free
              </Button>
            </Link>
            <Link href="/login" className="text-blue-200 hover:text-white text-sm font-medium underline underline-offset-2 transition-colors">
              Already have an account? Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-100 py-8 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="bg-blue-900 w-7 h-7 rounded-lg flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-slate-700 text-sm">MySchoolspace</span>
          </div>
          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} MySchoolspace. Built for Kenyan schools.
          </p>
          <div className="flex gap-5 text-xs text-slate-400">
            <a href="#features" className="hover:text-slate-700 transition-colors">Features</a>
            <a href="#testimonials" className="hover:text-slate-700 transition-colors">Reviews</a>
            <Link href="/login" className="hover:text-slate-700 transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-slate-700 transition-colors">Register</Link>
            <Link href="/parent-login" className="hover:text-slate-700 transition-colors">Parent Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
