import { Link } from "wouter";
import {
  GraduationCap, Users, CreditCard, BookOpen, BarChart3, MessageSquare,
  ShieldCheck, ChevronRight, CheckCircle2, Smartphone, ClipboardList,
  Star, TrendingUp, Bell, FileText, DollarSign, UserCheck, Zap, ArrowRight,
  Mail, MapPin, Calendar, Download, Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

function DashboardMockup() {
  const { t } = useLang();
  const barData = [65, 80, 55, 90, 72, 88];
  const barLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const maxBar = 90;

  return (
    <div className="w-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-slate-100 select-none">
      <div className="h-8 bg-[#1e2330] flex items-center px-3 gap-1.5">
        <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
        <div className="flex-1 mx-4 h-4 bg-white/10 rounded text-[9px] text-slate-400 flex items-center px-2">
          app.myschoolspace.so
        </div>
      </div>

      <div className="flex h-[340px]">
        <div className="w-36 bg-[#0f172a] flex flex-col py-3 px-2 flex-shrink-0">
          <div className="flex items-center gap-1.5 px-2 mb-5">
            <div className="w-5 h-5 rounded bg-blue-500 flex items-center justify-center flex-shrink-0">
              <GraduationCap className="h-3 w-3 text-white" />
            </div>
            <span className="text-[9px] font-bold text-white">MySchoolspace</span>
          </div>
          {[
            { icon: BarChart3, label: t("dashboard"), active: true },
            { icon: Users, label: t("students"), active: false },
            { icon: UserCheck, label: t("staff"), active: false },
            { icon: BookOpen, label: t("grades"), active: false },
            { icon: CreditCard, label: t("feeStructures"), active: false },
            { icon: FileText, label: t("invoices"), active: false },
            { icon: DollarSign, label: t("payments"), active: false },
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

        <div className="flex-1 bg-[#f8fafc] overflow-hidden">
          <div className="h-8 bg-white border-b border-slate-100 flex items-center justify-between px-3">
            <span className="text-[9px] font-semibold text-slate-700">{t("dashboard")} — 2026 Term 1</span>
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
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: t("dashTotalStudents"), value: "287", sub: "+8 this term", icon: Users, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
                { label: t("dashFeesCollected"), value: "$42,500", sub: "84% of target", icon: TrendingUp, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
                { label: "Outstanding", value: "$8,100", sub: "31 invoices", icon: FileText, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-100" },
                { label: t("dashActiveStaff"), value: "22", sub: "All present", icon: UserCheck, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-100" },
              ].map(({ label, value, sub, icon: Icon, color, bg, border }) => (
                <div key={label} className={`bg-white rounded-xl p-2 border ${border}`}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-[7px] font-medium text-slate-500">{label}</div>
                    <div className={`w-4 h-4 rounded ${bg} flex items-center justify-center`}>
                      <Icon className={`h-2.5 w-2.5 ${color}`} />
                    </div>
                  </div>
                  <div className="text-[13px] font-extrabold text-slate-800">{value}</div>
                  <div className={`text-[6.5px] ${color} mt-0.5 font-medium`}>{sub}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-5 gap-2">
              <div className="col-span-3 bg-white rounded-xl p-3 border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-semibold text-slate-700">{t("dashFeesCollected")}</span>
                  <div className="flex items-center gap-1 text-[7px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded-full">
                    <TrendingUp className="h-2 w-2" />+11%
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

              <div className="col-span-2 bg-white rounded-xl p-2 border border-slate-100">
                <div className="text-[9px] font-semibold text-slate-700 mb-2">Zaad</div>
                <div className="space-y-1.5">
                  {[
                    { name: "A. Warsame", amount: "$150", status: "Paid" },
                    { name: "F. Cilmi", amount: "$80", status: "Partial" },
                    { name: "M. Xirsi", amount: "$150", status: "Paid" },
                    { name: "I. Cabdi", amount: "$120", status: "Paid" },
                  ].map(({ name, amount, status }) => (
                    <div key={name} className="flex items-center justify-between">
                      <div>
                        <div className="text-[7.5px] font-medium text-slate-700">{name}</div>
                        <div className="text-[6.5px] text-slate-400">{amount}</div>
                      </div>
                      <span className={`text-[6px] font-bold rounded-full px-1.5 py-0.5 ${
                        status === "Paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                      }`}>{status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl p-2 border border-slate-100">
              <div className="text-[8px] font-semibold text-slate-700 mb-1.5">{t("grades")} — Grade 5</div>
              <div className="flex gap-2">
                {[
                  { short: "A", pct: 28, color: "bg-emerald-500", label: "Excellent" },
                  { short: "B", pct: 42, color: "bg-blue-500", label: "Good" },
                  { short: "C", pct: 22, color: "bg-yellow-400", label: "Average" },
                  { short: "D", pct: 8, color: "bg-red-400", label: "Below Avg" },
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
  const { lang, setLang, t } = useLang();

  const features = [
    { icon: Users, title: t("feat1Title"), description: t("feat1Desc") },
    { icon: CreditCard, title: t("feat2Title"), description: t("feat2Desc") },
    { icon: BookOpen, title: t("feat3Title"), description: t("feat3Desc") },
    { icon: BarChart3, title: t("feat4Title"), description: t("feat4Desc") },
    { icon: Download, title: t("feat5Title"), description: t("feat5Desc") },
    { icon: MessageSquare, title: t("feat6Title"), description: t("feat6Desc") },
    { icon: Calendar, title: t("feat7Title"), description: t("feat7Desc") },
    { icon: ShieldCheck, title: t("feat8Title"), description: t("feat8Desc") },
  ];

  const highlights = [
    t("hi1"), t("hi2"), t("hi3"), t("hi4"), t("hi5"), t("hi6"), t("hi7"),
  ];

  const testimonials = [
    {
      quote: lang === "so"
        ? "Waxaan ku jirnay 3 maalmood sidii aan lacagta iskuugaarsiino. MySchoolspace, waalidiintu way ku bixiyaan Zaad oo dhamaaday."
        : "We used to spend 3 days chasing fee payments every term. With MySchoolspace, parents pay via Zaad and it's done instantly.",
      name: "Khadija Maxamed",
      title: "Principal, Rays of Light Academy, Hargeisa",
      initials: "KM",
      color: "bg-blue-700",
    },
    {
      quote: lang === "so"
        ? "Warbixinnada ardayda ayaan ku samayn jirnay hal usbuuc. Hadda dhowr daqiiqo ayay qaadataa."
        : "Student report cards used to take us a full week to prepare. Now it takes a few minutes for the entire school.",
      name: "Abdirahman Cumar",
      title: lang === "so" ? "Agaasime Ku-Xigeenka, Dugsi Dhexe Burco" : "Deputy Head, Burao Central School",
      initials: "AC",
      color: "bg-teal-700",
    },
    {
      quote: lang === "so"
        ? "Dhoofinta Waaxda oo keliya ayaa naga badbaadisay laba maalmood oo qoraalka ka buuxa caddadka kasta. Tan waa mustaqbalka."
        : "The Ministry export alone saved us two full days of paperwork at the end of every term. This is the future.",
      name: "Saado Xirsi",
      title: lang === "so" ? "Maamulaha Dugsiga, Dugsi Hoose Berbera" : "School Administrator, Berbera Primary School",
      initials: "SX",
      color: "bg-indigo-700",
    },
  ];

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
            <a href="#features" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">{t("features")}</a>
            <a href="#testimonials" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">{t("reviews")}</a>
            <a href="#portals" className="text-sm text-slate-500 hover:text-slate-900 font-medium transition-colors">{t("portals")}</a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setLang(lang === "en" ? "so" : "en")}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 border border-slate-200 rounded-lg px-2.5 py-1.5 hover:bg-slate-50 transition-colors"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang === "en" ? t("switchToSomali") : t("switchToEnglish")}
            </button>
            <Link href="/login" className="text-sm text-slate-600 hover:text-slate-900 font-medium transition-colors">
              {t("signIn")}
            </Link>
            <Link href="/register">
              <Button className="bg-blue-900 hover:bg-blue-800 text-white font-semibold px-5 rounded-xl shadow-sm">
                {t("getStarted")}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #0c1445 0%, #0f2060 40%, #1a3a7a 70%, #1e4d8c 100%)" }}>
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="absolute top-0 right-0 w-[700px] h-[500px] rounded-full opacity-20 blur-3xl pointer-events-none" style={{ background: "radial-gradient(circle, #3b82f6 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 w-[500px] h-[400px] rounded-full opacity-15 blur-3xl pointer-events-none" style={{ background: "radial-gradient(circle, #6366f1 0%, transparent 70%)" }} />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-0">
          <div className="flex justify-center gap-3 mb-8 flex-wrap">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium backdrop-blur-sm">
              <span>🇸🇴</span>
              {t("heroBuiltFor")}
            </div>
            <div className="inline-flex items-center gap-2 bg-green-500/20 border border-green-400/30 rounded-full px-4 py-1.5 text-sm text-green-200 font-medium backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5 text-green-400" />
              {t("heroZaadBadge")}
            </div>
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm text-blue-100 font-medium backdrop-blur-sm">
              <BookOpen className="h-3.5 w-3.5 text-blue-300" />
              {t("heroCurriculum")}
            </div>
          </div>

          <div className="text-center mb-6">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight mb-5">
              {t("heroTitle1")}
              <br />
              <span style={{ background: "linear-gradient(90deg, #60a5fa, #a78bfa, #34d399)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {t("heroTitle2")}
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-blue-200 max-w-2xl mx-auto leading-relaxed">
              {t("heroSub")}{" "}
              <span className="text-white font-semibold">{t("heroSub2")}</span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center items-center mb-10">
            <Link href="/register">
              <Button
                size="lg"
                className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 h-12 text-base rounded-xl shadow-2xl shadow-blue-900/40 group"
              >
                {t("registerYourSchool")}
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Button>
            </Link>
            <Link href="/login" className="text-blue-300 hover:text-white text-sm font-medium transition-colors">
              {t("alreadyHaveAccount")} <span className="underline underline-offset-2">{t("signInLink")}</span>
            </Link>
          </div>

          <div className="flex justify-center mb-12">
            <div className="inline-flex items-center gap-0 bg-white/5 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-sm">
              {[
                { value: t("stat1Value"), label: t("stat1Label") },
                { value: t("stat2Value"), label: t("stat2Label") },
                { value: t("stat3Value"), label: t("stat3Label") },
              ].map(({ value, label }, i) => (
                <div key={label} className={`px-7 py-4 text-center ${i < 2 ? "border-r border-white/10" : ""}`}>
                  <div className="text-2xl font-extrabold text-white">{value}</div>
                  <div className="text-xs text-blue-300 mt-0.5 whitespace-nowrap">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative max-w-4xl mx-auto">
            <div className="absolute -left-4 top-12 z-10 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 w-52 hidden lg:block">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                  <Smartphone className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-800">{t("zaadPaymentReceived")}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">Asad Warsame · Grade 5</div>
                  <div className="text-[13px] font-extrabold text-green-600 mt-1">$150.00</div>
                  <div className="text-[8px] text-slate-400 mt-0.5">{t("invoiceAutoReconciled")}</div>
                </div>
              </div>
            </div>

            <div className="absolute -right-4 top-8 z-10 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 w-48 hidden lg:block">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-500 flex items-center justify-center flex-shrink-0">
                  <Download className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-800">{t("ministryExportReady")}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{t("termAllGrades")}</div>
                  <div className="text-[9px] text-indigo-600 font-semibold mt-1">{t("generatedIn3Sec")}</div>
                </div>
              </div>
            </div>

            <div className="absolute -left-2 bottom-16 z-10 bg-white rounded-2xl shadow-2xl border border-slate-100 p-3 w-44 hidden lg:block">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-[10px] font-bold text-slate-800">{t("smsSent")}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">{t("parentsNotified")}</div>
                  <div className="text-[9px] text-blue-600 font-semibold mt-1">{t("somaliEnglish")}</div>
                </div>
              </div>
            </div>

            <div className="relative z-0">
              <DashboardMockup />
            </div>
          </div>
        </div>

        <div className="h-20 bg-gradient-to-b from-transparent to-slate-50 mt-[-1px]" />
      </section>

      {/* ── Features grid ── */}
      <section id="features" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
              {t("featuresTitle")}
            </h2>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              {t("featuresSub")}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-950 to-blue-800 rounded-3xl p-8 text-white shadow-2xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <GraduationCap className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-bold">Rays of Light Academy</div>
                    <div className="text-blue-300 text-xs">{lang === "so" ? "Sanadka Waxbarashada 2026 · Xilli 1 · Hargeysa" : "Academic Year 2026 · Term 1 · Hargeisa"}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { label: t("dashTotalStudents"), value: "287" },
                    { label: t("dashFeesCollected"), value: "$42,500" },
                    { label: t("dashCollectionRate"), value: "84%" },
                    { label: t("dashActiveStaff"), value: "22" },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-white/10 rounded-xl p-3">
                      <div className="text-xl font-bold">{value}</div>
                      <div className="text-blue-200 text-xs mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  {[
                    "Asad Warsame — Grade 5 · $150 ✓ Zaad",
                    "Faadumo Cilmi — Grade 5 · $80 (partial)",
                    "Mustafe Xirsi — Grade 8 · $150 ✓ e-Dahab",
                  ].map((s) => (
                    <div key={s} className="text-xs text-blue-100 bg-white/10 rounded-lg px-3 py-2">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -bottom-4 -right-4 bg-green-500 text-white text-xs font-bold rounded-xl px-4 py-2 shadow-lg flex items-center gap-2">
                <Smartphone className="h-3.5 w-3.5" />
                {t("heroZaadBadge")}
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">
                {t("whyTitle1")}
                <br />
                <span className="text-blue-900">{t("whyTitle2")}</span>
              </h2>
              <p className="text-slate-500 mb-8 leading-relaxed">
                {t("whySub")}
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

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">{t("testimonialsTitle")}</h2>
            <div className="flex justify-center gap-0.5 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-slate-500">{t("testimonialsSub")}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map(({ quote, name, title, initials, color }) => (
              <div key={name} className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col gap-4">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed font-medium">"{quote}"</p>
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

      {/* ── Portals ── */}
      <section id="portals" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900">{t("portalsTitle")}</h2>
            <p className="text-slate-500 mt-2">{t("portalsSub")}</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: ClipboardList,
                role: t("adminRole"),
                color: "bg-blue-900",
                description: t("adminDesc"),
                cta: t("adminCta"),
                href: "/login",
              },
              {
                icon: ShieldCheck,
                role: t("principalRole"),
                color: "bg-purple-700",
                description: t("principalDesc"),
                cta: t("principalCta"),
                href: "/principal-login",
              },
              {
                icon: BookOpen,
                role: t("teacherRole"),
                color: "bg-indigo-700",
                description: t("teacherDesc"),
                cta: t("teacherCta"),
                href: "/teacher-login",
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
            {t("ctaBadge")}
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            {t("ctaTitle")}
          </h2>
          <p className="text-blue-200 text-lg mb-8 max-w-xl mx-auto">
            {t("ctaSub")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-900 hover:bg-blue-50 font-bold px-8 h-12 rounded-xl shadow-2xl">
                {t("registerYourSchool")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login" className="text-blue-200 hover:text-white text-sm font-medium underline underline-offset-2 transition-colors">
              {t("alreadyHaveAccount")} {t("signInLink")}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-blue-900 w-8 h-8 rounded-lg flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-white" />
              </div>
              <span className="font-bold text-slate-800">MySchoolspace</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              {t("footerTagline")}
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Mail className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                <a href="mailto:hello@myschoolspace.so" className="hover:text-blue-700 transition-colors">
                  hello@myschoolspace.so
                </a>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                <span>{lang === "so" ? "Hargeysa, Somaliland" : "Hargeisa, Somaliland"}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">{t("footerProduct")}</h4>
            <ul className="space-y-2">
              {[
                { label: t("features"), href: "#features" },
                { label: t("reviews"), href: "#testimonials" },
                { label: t("registerYourSchool"), href: "/register" },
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

          <div>
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">{t("footerPortals")}</h4>
            <ul className="space-y-2">
              {[
                { label: t("adminCta"), href: "/login" },
                { label: t("principalCta"), href: "/principal-login" },
                { label: t("teacherCta"), href: "/teacher-login" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-slate-500 hover:text-slate-900 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-slate-700 uppercase tracking-wider mb-3">{t("footerLegal")}</h4>
            <ul className="space-y-2">
              {[
                { label: t("privacyPolicy"), href: "/privacy-policy" },
                { label: t("termsOfService"), href: "/terms" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-slate-500 hover:text-slate-900 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 bg-slate-50 rounded-xl p-3 border border-slate-100">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t("footerDisclaimer")}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 py-4">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-slate-400">
              &copy; {new Date().getFullYear()} MySchoolspace. {t("allRightsReserved")}
            </p>
            <div className="flex gap-4 text-xs text-slate-400">
              <Link href="/privacy-policy" className="hover:text-slate-700 transition-colors">{t("privacyPolicy")}</Link>
              <Link href="/terms" className="hover:text-slate-700 transition-colors">{t("termsOfService")}</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
