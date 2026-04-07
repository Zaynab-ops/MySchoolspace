import { Link } from "wouter";
import {
  GraduationCap, Users, CreditCard, BookOpen, BarChart3, MessageSquare,
  ShieldCheck, ChevronRight, CheckCircle2, Smartphone, ClipboardList,
  Star, TrendingUp, Bell, FileText, DollarSign, UserCheck, Zap, ArrowRight,
  Mail, MapPin, PhoneCall, CheckCheck,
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
    description: "STK Push prompts parents to pay directly from their phone. Money goes straight to your school's M-Pesa account — we just record the confirmation.",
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
  "M-Pesa STK Push for instant, reconciled fee collection",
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
    <div className="w-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-slate-100 select-none">
      {/* Window chrome */}
      <div className="h-8 bg-[#1e2330] flex items-center px-3 gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
        <div className="flex-1 mx-4 h-4 bg-white/10 rounded text-[9px] text-slate-400 flex items-center px-2">
          app.myschoolspace.co.ke
        </div>
      </div>

      {/* App shell */}
      <div className="flex h-[340px]">
        {/* Sidebar */}
        <div className="w-36 bg-[#0f172a] flex flex-col py-3 px-2 flex-shrink-0">
          <div className="flex items-center gap-1.5 px-2 mb-5">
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
                active ? "bg-blue-600 text-white" : "text-slate-400"
              }`}
            >
              <Icon className="h-3 w-3 flex-shrink-0" />
              <span className="text-[9px] font-medium">{label}</span>
            </div>
          ))}
        </div>

        {/* Main content */}
        <div className="flex-1 bg-[#f8fafc] overflow-hidden">
          <div className="h-8 bg-white border-b border-slate-100 flex items-center justify-between px-3">
            <span className="text-[9px] font-semibold text-slate-700">Dashboard — 2026 Term 1</span>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-green-50 border border-green-200 rounded-full px-2 py-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span className="text-[7px] text-green-700 font-semibold">Live</span>
              </div>
              <Bell className="h-3 w-3 text-slate-400" />
              <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                <span className="text-[7px] text-white font-bold">AD</span>
              </div>
            </div>
          </div>

          <div className="p-3 space-y-2.5 overflow-hidden">
            {/* KPI cards */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "Total Students", value: "342", sub: "+12 this term", icon: Users, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
                { label: "Fees Collected", value: "KES 1.2M", sub: "87% of target", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
                { label: "Outstanding", value: "KES 178K", sub: "42 invoices", icon: FileText, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100" },
                { label: "Active Staff", value: "28", sub: "All present", icon: UserCheck, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-100" },
              ].map(({ label, value, sub, icon: Icon, color, bg, border }) => (
                <div key={label} className={`bg-white rounded-xl p-2 border ${border}`}>
                  <div className="flex items-center justify-between mb-1">
                    <div className={`text-[7px] font-medium text-slate-500`}>{label}</div>
                    <div className={`w-4 h-4 rounded ${bg} flex items-center justify-center`}>
                      <Icon className={`h-2.5 w-2.5 ${color}`} />
                    </div>
                  </div>
                  <div className="text-[13px] font-extrabold text-slate-800">{value}</div>
                  <div className={`text-[6.5px] ${color} mt-0.5 font-medium`}>{sub}</div>
                </div>
              ))}
            </div>

            {/* Chart + recent payments */}
            <div className="grid grid-cols-5 gap-2">
              {/* Bar chart */}
              <div className="col-span-3 bg-white rounded-xl p-3 border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-semibold text-slate-700">Fee Collection Trend</span>
                  <div className="flex items-center gap-1 text-[7px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded-full">
                    <TrendingUp className="h-2 w-2" />+14% vs last term
                  </div>
                </div>
                <div className="flex items-end gap-1 h-16">
                  {barData.map((val, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-0.5">
                      <div
                        className={`w-full rounded-t-sm ${i === 3 ? "bg-blue-600" : "bg-blue-200"}`}
                        style={{ height: `${(val / maxBar) * 52}px` }}
                      />
                      <span className="text-[6px] text-slate-400">{barLabels[i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent payments */}
              <div className="col-span-2 bg-white rounded-xl p-2 border border-slate-100">
                <div className="text-[9px] font-semibold text-slate-700 mb-2">M-Pesa Payments</div>
                <div className="space-y-1.5">
                  {[
                    { name: "J. Kamau", amount: "15,000", status: "Paid" },
                    { name: "M. Wanjiku", amount: "7,500", status: "Partial" },
                    { name: "D. Waweru", amount: "15,000", status: "Paid" },
                    { name: "A. Omondi", amount: "12,000", status: "Paid" },
                  ].map(({ name, amount, status }) => (
                    <div key={name} className="flex items-center justify-between">
                      <div>
                        <div className="text-[7.5px] font-medium text-slate-700">{name}</div>
                        <div className="text-[6.5px] text-slate-400">KES {amount}</div>
                      </div>
                      <span className={`text-[6px] font-bold rounded-full px-1.5 py-0.5 ${
                        status === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                      }`}>{status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Grade bar */}
            <div className="bg-white rounded-xl p-2 border border-slate-100">
              <div className="text-[8px] font-semibold text-slate-700 mb-1.5">Grade Distribution — Grade 4</div>
              <div className="flex gap-2">
                {[
                  { short: "EE", pct: 32, color: "bg-emerald-500", label: "Exceeds Expectation" },
                  { short: "ME", pct: 45, color: "bg-blue-500", label: "Meets Expectation" },
                  { short: "AE", pct: 18, color: "bg-yellow-400", label: "Approaches" },
                  { short: "BE", pct: 5, color: "bg-red-400", label: "Below" },
                ].map(({ short, pct, color, label }) => (
                  <div key={short} className="flex-1">
                    <div className="flex justify-between mb-0.5">
                      <span className="text-[6.5px] font-semibold text-slate-500">{short}</span>
                      <span className="text-[6.5px] font-bold text-slate-700">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${color} rounded-full`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="text-[5.5px] text-slate-400 mt-0.5 truncate">{label}</div>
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

      {/* ── Navigation ── */}
      <header className="border-b border-slate-100 bg-white/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-900 w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900 tracking-tight">MySchoolspace</span>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">How it works</a>
            <a href="#testimonials" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">Reviews</a>
            <a href="#portals" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">Portals</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 font-medium transition-colors">
              Sign In
            </Link>
            <Link href="/register">
              <Button className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-5 rounded-xl shadow-sm">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0c1445 0%, #0f2060 40%, #1a3a7a 70%, #1e4d8c 100%)" }}>
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Glow blobs */}
        <div className="absolute top-0 right-0 w-[700px] h-[500px] rounded-full opacity-20 blur-3xl pointer-events-none" style={{ background: "radial-gradient(circle, #3b82f6 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[400px] rounded-full opacity-15 blur-3xl pointer-events-none" style={{ background: "radial-gradient(circle, #6366f1 0%, transparent 70%)" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] rounded-full opacity-10 blur-3xl pointer-events-none" style={{ background: "radial-gradient(ellipse, #22d3ee 0%, transparent 70%)" }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-0">

          {/* Badge row */}
          <div className="flex justify-center gap-3 mb-8 flex-wrap">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium backdrop-blur-sm">
              <span>🇰🇪</span>
              Built for Kenyan schools
            </div>
            <div className="inline-flex items-center gap-2 bg-green-500/20 border border-green-400/30 rounded-full px-4 py-1.5 text-sm text-green-200 font-medium backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5 text-green-400" />
              M-Pesa integrated
            </div>
          </div>

          {/* Headline */}
          <div className="text-center mb-6">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight mb-5">
              Run your school
              <br />
              <span style={{ background: "linear-gradient(90deg, #60a5fa, #a78bfa, #34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                smarter, not harder.
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-blue-200 max-w-2xl mx-auto leading-relaxed">
              Less time chasing fees and filling registers.
              More time on what actually matters: <span className="text-white font-semibold">teaching.</span>
            </p>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-10">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 h-12 text-base rounded-xl shadow-2xl shadow-blue-900/40 group"
              >
                Register Your School
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
            <Link href="/login" className="text-blue-300 hover:text-white text-sm font-medium transition-colors">
              Already have an account? <span className="underline underline-offset-2">Sign in</span>
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex items-center gap-0 bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm">
              {[
                { value: "200+", label: "Schools onboarded" },
                { value: "24 hrs", label: "Average setup time" },
                { value: "4.9★", label: "Rated by administrators" },
              ].map(({ value, label }, i) => (
                <div key={label} className={`px-7 py-4 text-center ${i < 2 ? "border-r border-white/10" : ""}`}>
                  <div className="text-2xl font-extrabold text-white">{value}</div>
                  <div className="text-xs text-blue-300 mt-0.5 whitespace-nowrap">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Mockup with floating notification cards */}
          <div className="relative max-w-4xl mx-auto">

            {/* Floating card — top left */}
            <div className="absolute -left-4 top-12 z-10 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 w-52 hidden lg:block">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                  <Smartphone className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-800">M-Pesa Received</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">James Kamau · Grade 4</div>
                  <div className="text-[13px] font-extrabold text-green-600 mt-1">KES 15,000</div>
                  <div className="text-[8px] text-slate-400 mt-0.5">Invoice auto-reconciled ✓</div>
                </div>
              </div>
            </div>

            {/* Floating card — top right */}
            <div className="absolute -right-4 top-8 z-10 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 w-48 hidden lg:block">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-500 flex items-center justify-center flex-shrink-0">
                  <FileText className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-800">Report Card Ready</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">Grade 6 · 38 students</div>
                  <div className="text-[9px] text-indigo-600 font-semibold mt-1">Generated in 4 seconds</div>
                </div>
              </div>
            </div>

            {/* Floating card — bottom left */}
            <div className="absolute -left-2 bottom-16 z-10 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 w-44 hidden lg:block">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-800">SMS Sent</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">342 parents notified</div>
                  <div className="text-[9px] text-blue-600 font-semibold mt-1">0.3 seconds flat</div>
                </div>
              </div>
            </div>

            {/* The mockup itself */}
            <div className="relative z-0">
              <DashboardMockup />
            </div>
          </div>
        </div>

        {/* Fade into next section */}
        <div className="h-20 bg-gradient-to-b from-transparent to-slate-50 mt-[-1px]" />
      </section>

      {/* ── Features grid ── */}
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

      {/* ── Why section ── */}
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

      {/* ── How STK Push works ── */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">How M-Pesa fee collection works</h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto">
              We are a <strong className="text-slate-700">software provider</strong>, not a payment processor.
              Money moves directly between parents and your school — we just make it effortless.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-6 items-start">
            {[
              {
                step: "1",
                icon: FileText,
                color: "bg-blue-100 text-blue-700",
                title: "School raises invoice",
                desc: "The admin creates a fee invoice for a student or sends a bulk reminder to all parents in a class.",
              },
              {
                step: "2",
                icon: Smartphone,
                color: "bg-green-100 text-green-700",
                title: "Parent receives STK Push",
                desc: "Safaricom sends a payment prompt directly to the parent's phone. They enter their M-Pesa PIN to confirm.",
              },
              {
                step: "3",
                icon: PhoneCall,
                color: "bg-indigo-100 text-indigo-700",
                title: "Safaricom processes it",
                desc: "Safaricom handles the entire transaction. Funds go directly to your school's registered M-Pesa Till or Paybill — we never touch the money.",
              },
              {
                step: "4",
                icon: CheckCheck,
                color: "bg-emerald-100 text-emerald-700",
                title: "Invoice auto-reconciled",
                desc: "MySchoolspace receives the payment confirmation and instantly marks the invoice paid. No manual entry needed.",
              },
            ].map(({ step, icon: Icon, color, title, desc }) => (
              <div key={step} className="relative">
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Step {step}</span>
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
                </div>
                {step !== "4" && (
                  <div className="hidden md:flex absolute top-10 -right-3 z-10 w-6 h-6 bg-white border border-slate-200 rounded-full items-center justify-center shadow-sm">
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-10 bg-blue-50 border border-blue-100 rounded-2xl px-6 py-4 flex items-start gap-3 max-w-3xl mx-auto">
            <ShieldCheck className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-800 leading-relaxed">
              <strong>Important:</strong> MySchoolspace does not hold, process, or intermediate any school fees.
              All payments are processed by Safaricom's M-Pesa platform and deposited directly into your school's account.
              We simply facilitate the request and record the confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-20 bg-white">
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

      {/* ── Three portals ── */}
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
                cta: "Teacher Login",
                href: "/teacher-login",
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

      {/* ── Final CTA ── */}
      <section className="py-20" style={{ background: "linear-gradient(135deg, #0c1445 0%, #0f2060 50%, #1a3a7a 100%)" }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium mb-6">
            <Zap className="h-3.5 w-3.5 text-yellow-400" />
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
              <Button size="lg" className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 h-12 rounded-xl shadow-2xl">
                Register Your School
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login" className="text-blue-200 hover:text-white text-sm font-medium underline underline-offset-2 transition-colors">
              Already have an account? Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-100 bg-white">
        {/* Main footer */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-blue-900 w-8 h-8 rounded-lg flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-slate-800">MySchoolspace</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              School management software built for Kenyan schools. CBC-ready, M-Pesa integrated.
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Mail className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                <a href="mailto:hello@myschoolspace.co.ke" className="hover:text-blue-700 transition-colors">
                  hello@myschoolspace.co.ke
                </a>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                <span>Nairobi, Kenya</span>
              </div>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Product</h4>
            <ul className="space-y-2">
              {[
                { label: "Features", href: "#features" },
                { label: "How STK Push works", href: "#how-it-works" },
                { label: "Reviews", href: "#testimonials" },
                { label: "Register Your School", href: "/register" },
              ].map(({ label, href }) => (
                <li key={label}>
                  {href.startsWith("#") ? (
                    <a href={href} className="text-sm text-slate-500 hover:text-slate-900 transition-colors">{label}</a>
                  ) : (
                    <Link href={href} className="text-sm text-slate-500 hover:text-slate-900 transition-colors">{label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Portals</h4>
            <ul className="space-y-2">
              {[
                { label: "Admin Login", href: "/login" },
                { label: "Teacher Login", href: "/teacher-login" },
                { label: "Parent Portal", href: "/parent-login" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-slate-500 hover:text-slate-900 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">Legal</h4>
            <ul className="space-y-2">
              {[
                { label: "Privacy Policy", href: "/privacy-policy" },
                { label: "Terms of Service", href: "/terms" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-slate-500 hover:text-slate-900 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                MySchoolspace is a software provider. We do not process or hold school fees. Payments are handled by Safaricom M-Pesa.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-100 py-4">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-slate-400">
              &copy; {new Date().getFullYear()} MySchoolspace. All rights reserved.
            </p>
            <div className="flex gap-4 text-xs text-slate-400">
              <Link href="/privacy-policy" className="hover:text-slate-700 transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-slate-700 transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
