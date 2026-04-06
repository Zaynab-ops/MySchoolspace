import { Link } from "wouter";
import {
  GraduationCap,
  Users,
  CreditCard,
  BookOpen,
  BarChart3,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  CheckCircle2,
  Globe,
  Smartphone,
  ClipboardList,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Users,
    title: "Student Management",
    description:
      "Maintain complete student profiles with academic history, documents, and parent contacts.",
  },
  {
    icon: CreditCard,
    title: "Fee & Payments",
    description:
      "Track invoices, collect fees via M-Pesa, and reconcile transactions automatically.",
  },
  {
    icon: BookOpen,
    title: "CBC Grading",
    description:
      "Full CBC support from PP1 to Grade 12 — EE, ME, AE, BE across all grade bands.",
  },
  {
    icon: BarChart3,
    title: "Reports & Analytics",
    description:
      "Real-time dashboards on fee collection, academic performance, and class breakdowns.",
  },
  {
    icon: MessageSquare,
    title: "Bulk SMS Alerts",
    description:
      "Send fee reminders, results, and notices to parents via SMS or WhatsApp in one click.",
  },
  {
    icon: ShieldCheck,
    title: "Audit Logs",
    description:
      "Every action is logged. Stay compliant and trace any change with a full audit trail.",
  },
];

const highlights = [
  "Multi-school architecture — every school's data is fully isolated",
  "M-Pesa Daraja STK Push integration for seamless fee collection",
  "Report cards generated instantly for any student or class",
  "Parent portal for real-time fee and grade visibility",
  "Staff management with roles and records",
  "Secure, cloud-hosted — accessible from any device",
];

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
            <span className="font-bold text-lg text-slate-900 tracking-tight">
              MySchoolspace
            </span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-slate-600 hover:text-slate-900 font-medium">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-5">
                Get Started
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* ── Hero ────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800">
        {/* Decorative grid */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Decorative blobs */}
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-blue-700/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full bg-indigo-600/20 blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-24 sm:py-32 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium mb-8 backdrop-blur">
            <Globe className="h-3.5 w-3.5" />
            Kenya's school management platform
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight mb-6">
            Run your school
            <br />
            <span className="text-blue-300">smarter, not harder.</span>
          </h1>

          <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto mb-10 leading-relaxed">
            MySchoolspace handles student records, CBC grading, fee collection via
            M-Pesa, parent communication, and reporting — all in one secure platform
            built for Kenyan schools.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 h-12 text-base shadow-xl"
              >
                Register Your School
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 text-white hover:bg-white/10 font-semibold px-8 h-12 text-base bg-transparent"
              >
                Sign In to Portal
              </Button>
            </Link>
          </div>

          {/* Stats row */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto">
            {[
              { value: "PP1–Gr 12", label: "All CBC grades" },
              { value: "M-Pesa", label: "Integrated payments" },
              { value: "100%", label: "Cloud-based" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <div className="text-2xl font-extrabold text-white">{value}</div>
                <div className="text-xs text-blue-300 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features grid ───────────────────────────────────────────────────── */}
      <section className="py-20 bg-slate-50">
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

      {/* ── Highlights / Why section ─────────────────────────────────────────── */}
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
                    <div className="font-bold">Demo Primary School</div>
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
                  {["John Kamau — Grade 4 · Paid ✓", "Mary Wanjiku — Grade 4 · Partial", "Diana Waweru — Grade 9 · Paid ✓"].map(
                    (s) => (
                      <div key={s} className="text-xs text-blue-100 bg-white/10 rounded-lg px-3 py-2">
                        {s}
                      </div>
                    )
                  )}
                </div>
              </div>
              {/* floating badge */}
              <div className="absolute -bottom-4 -right-4 bg-green-500 text-white text-xs font-bold rounded-xl px-4 py-2 shadow-lg flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5" />
                M-Pesa integrated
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
                Whether you run a primary school or a senior secondary — MySchoolspace
                adapts to your curriculum, your fee structures, and your workflows.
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

      {/* ── Who is it for ───────────────────────────────────────────────────── */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900">One platform, three portals</h2>
            <p className="text-slate-500 mt-2">Different access levels for every stakeholder</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: ClipboardList,
                role: "School Admin",
                color: "bg-blue-900",
                description:
                  "Full access — students, staff, grades, fees, SMS, reports, and audit logs.",
                cta: "Admin Login",
                href: "/login",
              },
              {
                icon: BookOpen,
                role: "Teacher / Staff",
                color: "bg-indigo-700",
                description:
                  "Enter grades, view class lists, submit reports, and track student progress.",
                cta: "Staff Login",
                href: "/login",
              },
              {
                icon: Users,
                role: "Parent",
                color: "bg-teal-700",
                description:
                  "Check your child's fee balance, view report cards, and receive school updates.",
                cta: "Parent Portal",
                href: "/parent-login",
              },
            ].map(({ icon: Icon, role, color, description, cta, href }) => (
              <div
                key={role}
                className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow"
              >
                <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">{role}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
                </div>
                <Link href={href} className="mt-auto">
                  <Button variant="outline" className="w-full font-medium text-sm">
                    {cta}
                    <ChevronRight className="ml-1 h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ──────────────────────────────────────────────────────── */}
      <section className="py-20 bg-blue-900">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to modernise your school?
          </h2>
          <p className="text-blue-200 text-lg mb-8">
            Join schools across Kenya already using MySchoolspace to save time,
            reduce paperwork, and get paid faster.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 h-12"
              >
                Register Your School — Free
              </Button>
            </Link>
            <Link href="/login">
              <Button
                size="lg"
                variant="outline"
                className="border-white/40 text-white hover:bg-white/10 font-semibold px-8 h-12 bg-transparent"
              >
                I already have an account
              </Button>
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
          <div className="flex gap-4 text-xs text-slate-400">
            <Link href="/login" className="hover:text-slate-700 transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-slate-700 transition-colors">Register</Link>
            <Link href="/parent-login" className="hover:text-slate-700 transition-colors">Parent Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
