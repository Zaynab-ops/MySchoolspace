import { createContext, useContext, useState, type ReactNode } from "react";

export type Lang = "en" | "so";

const translations = {
  en: {
    // ── Sidebar / Layout ──
    dashboard: "Dashboard",
    students: "Students",
    staff: "Staff",
    academics: "Subjects & Years",
    grades: "Grades",
    feeStructures: "Fee Structures",
    invoices: "Invoices",
    payments: "Payments",
    mobileMoney: "Mobile Money",
    sms: "SMS & Messaging",
    announcements: "Announcements",
    timetable: "Timetable",
    auditLogs: "Audit Logs",
    settings: "School Settings",
    ministryExport: "Ministry Export",
    logout: "Logout",
    // ── Login ──
    signIn: "Sign In",
    signingIn: "Signing in...",
    email: "Email Address",
    password: "Password",
    // ── Register ──
    registerSchool: "Register Your School",
    schoolName: "School Name",
    schoolType: "School Type",
    region: "Region",
    // ── General ──
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    search: "Search",
    export: "Export",
    download: "Download",
    loading: "Loading...",
    error: "Error",
    success: "Success",
    noData: "No data found",
    // ── Ministry ──
    emisReport: "EMIS Report",
    enrollment: "Enrollment",
    attendance: "Attendance",
    performance: "Academic Performance",
    totalStudents: "Total Students",
    totalMale: "Male",
    totalFemale: "Female",
    totalClasses: "Total Classes",
    class: "Class",
    male: "Male",
    female: "Female",
    attendanceRate: "Attendance Rate (%)",
    avgScore: "Avg Score",
    // ── Reconcile ──
    reconcileTitle: "Zaad / e-Dahab Reconciliation",
    reconcileSub: "Upload a Zaad or e-Dahab merchant statement CSV, or enter transactions manually.",
    uploadStatement: "Upload Statement",
    manualEntry: "Manual Entry",
    provider: "Provider",
    transactionRef: "Transaction Reference",
    senderName: "Sender Name",
    amount: "Amount ($)",
    date: "Date",
    selectInvoice: "Select student invoice...",
    recordPayment: "Record Payment",
    autoMatched: "Auto-Matched",
    unmatched: "Unmatched",
    alreadyRecorded: "Already recorded",
    applied: "Applied",
    // ── Landing: Nav ──
    features: "Features",
    howItWorks: "How it works",
    reviews: "Reviews",
    portals: "Portals",
    getStarted: "Get Started",
    switchToSomali: "Af Soomaali",
    switchToEnglish: "English",
    // ── Landing: Hero ──
    heroBuiltFor: "Built for Somaliland schools",
    heroZaadBadge: "Zaad & e-Dahab integrated",
    heroCurriculum: "2-8-4-4 curriculum ready",
    heroTitle1: "Run your school",
    heroTitle2: "smarter, not harder.",
    heroSub: "The first school management system built specifically for Somaliland's",
    heroSub2: "2-8-4-4 education system.",
    registerYourSchool: "Register Your School",
    alreadyHaveAccount: "Already have an account?",
    signInLink: "Sign in",
    stat1Value: "50+",
    stat1Label: "Schools onboarded",
    stat2Value: "24 hrs",
    stat2Label: "Average setup time",
    stat3Value: "4.9★",
    stat3Label: "Rated by administrators",
    // ── Landing: Hero floating cards ──
    zaadPaymentReceived: "Zaad Payment Received",
    invoiceAutoReconciled: "Invoice auto-reconciled ✓",
    ministryExportReady: "Ministry Export Ready",
    termAllGrades: "Term 1 · All grades",
    generatedIn3Sec: "Generated in 3 seconds",
    smsSent: "SMS Sent",
    parentsNotified: "287 parents notified",
    somaliEnglish: "Somali & English",
    // ── Landing: Features ──
    featuresTitle: "Everything your school needs",
    featuresSub: "From admission to graduation — one platform built for Somaliland, zero paperwork.",
    feat1Title: "Student Management",
    feat1Desc: "Complete student profiles with academic history, documents, and family contacts — all in one place, for every grade.",
    feat2Title: "Zaad & e-Dahab Fee Collection",
    feat2Desc: "Record and reconcile school fee payments made via Telesom Zaad and Somtel e-Dahab. No more manual ledgers or missed payments.",
    feat3Title: "2-8-4-4 Curriculum Ready",
    feat3Desc: "Fully aligned to Somaliland's national education system. Manage grades from Primary to Secondary with the correct grade bands.",
    feat4Title: "Reports & Analytics",
    feat4Desc: "Live dashboards on fee collection rates, academic performance, attendance, and class breakdowns — at a glance.",
    feat5Title: "Ministry Export",
    feat5Desc: "Generate attendance and grade reports formatted for Somaliland Ministry of Education submissions. One click, ready to submit.",
    feat6Title: "SMS & Bulk Alerts",
    feat6Desc: "Send fee reminders and results to every parent in your school in seconds — in English or Somali.",
    feat7Title: "Hijri Calendar Support",
    feat7Desc: "Track Islamic holidays, school events, and term dates alongside the Gregorian calendar — both displayed side by side.",
    feat8Title: "Audit Logs",
    feat8Desc: "Every action is logged. Stay compliant and trace any change with a full, tamper-proof audit trail.",
    // ── Landing: Why section ──
    whyTitle1: "Built for Somaliland schools,",
    whyTitle2: "2-8-4-4 ready from day one.",
    whySub: "Whether you run a primary school or an integrated primary/secondary — MySchoolspace adapts to Somaliland's curriculum, fee structures, and reporting requirements.",
    // Dashboard card labels in why section
    dashTotalStudents: "Total Students",
    dashFeesCollected: "Fees Collected",
    dashCollectionRate: "Collection Rate",
    dashActiveStaff: "Active Staff",
    // Highlights
    hi1: "Multi-school architecture — every school's data is fully isolated",
    hi2: "Zaad & e-Dahab merchant code reconciliation built in",
    hi3: "Report cards generated in seconds for any student or class",
    hi4: "Ministry of Education export with one click",
    hi5: "Staff management with roles and attendance records",
    hi6: "Hijri and Gregorian calendar support side by side",
    hi7: "Secure, cloud-hosted — accessible from any device, anywhere",
    // ── Landing: Testimonials ──
    testimonialsTitle: "What schools are saying",
    testimonialsSub: "Rated 4.9/5 by school administrators across Somaliland",
    // ── Landing: Portals ──
    portalsTitle: "One platform, three portals",
    portalsSub: "Different access levels for every role in your school",
    adminRole: "School Admin",
    adminDesc: "Full access — students, staff, grades, fees, SMS, reports, Ministry exports, and audit logs.",
    adminCta: "Admin Login",
    principalRole: "Principal / Headteacher",
    principalDesc: "School-wide overview — student counts, staff list, attendance, and academic performance at a glance.",
    principalCta: "Principal Login",
    teacherRole: "Teacher / Staff",
    teacherDesc: "Enter grades, view class lists, submit reports, manage assignments, and track student progress.",
    teacherCta: "Teacher Login",
    // ── Landing: CTA ──
    ctaBadge: "Setup takes less than 24 hours",
    ctaTitle: "Ready to modernise your school?",
    ctaSub: "Join schools across Somaliland already saving hours every week on admin, fees, and Ministry reporting.",
    // ── Landing: Footer ──
    footerTagline: "School management software built for Somaliland's 2-8-4-4 education system. Zaad & e-Dahab integrated.",
    footerProduct: "Product",
    footerPortals: "Portals",
    footerLegal: "Legal",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    footerDisclaimer: "MySchoolspace is a software provider. We do not process or hold school fees. Payments are handled by Telesom Zaad and Somtel e-Dahab.",
    allRightsReserved: "All rights reserved.",
  },
  so: {
    // ── Sidebar / Layout ──
    dashboard: "Xoghaynta",
    students: "Ardayda",
    staff: "Shaqaalaha",
    academics: "Maadooyinka & Sanadaha",
    grades: "Darajada",
    feeStructures: "Qaabeynta Kharashka",
    invoices: "Biilasha",
    payments: "Lacag-bixinta",
    mobileMoney: "Lacagta Gacanta",
    sms: "SMS & Farriimaaha",
    announcements: "Xayeysiisyada",
    timetable: "Jadwalka",
    auditLogs: "Diiwaanka Howlaha",
    settings: "Goobta Dugsiga",
    ministryExport: "Waaxda Waxbarashada",
    logout: "Ka Bax",
    // ── Login ──
    signIn: "Gal",
    signingIn: "Waa la galayaa...",
    email: "Emailka",
    password: "Sirta",
    // ── Register ──
    registerSchool: "Diiwaangelinta Dugsiga",
    schoolName: "Magaca Dugsiga",
    schoolType: "Nooca Dugsiga",
    region: "Gobolka",
    // ── General ──
    save: "Kaydi",
    cancel: "Jooji",
    delete: "Tirtir",
    edit: "Wax ka beddel",
    add: "Kudar",
    search: "Raadi",
    export: "Dhoofin",
    download: "Degso",
    loading: "Waa la soo rareyaa...",
    error: "Khalad",
    success: "Guul",
    noData: "Wax xog ah lama helin",
    // ── Ministry ──
    emisReport: "Warbixinta EMIS",
    enrollment: "Isdiiwaangelinta",
    attendance: "Xaadirnimada",
    performance: "Waxqabadka Tacliinta",
    totalStudents: "Wadarta Ardayda",
    totalMale: "Lab",
    totalFemale: "Dheddig",
    totalClasses: "Tirada Fasallada",
    class: "Fasalka",
    male: "Lab",
    female: "Dheddig",
    attendanceRate: "Boqolkiiba Xaadirnimada",
    avgScore: "Celcelis Dhibcaha",
    // ── Reconcile ──
    reconcileTitle: "Xisaabinta Zaad / e-Dahab",
    reconcileSub: "Soo geli bayaanka ganacsiga ee Zaad ama e-Dahab, ama geli macluumaadka si gaar ah.",
    uploadStatement: "Soo geli Bayaanka",
    manualEntry: "Gelin Gacan",
    provider: "Shirkadda",
    transactionRef: "Lambarka Macaamilka",
    senderName: "Magaca Diraha",
    amount: "Lacagta ($)",
    date: "Taariikhda",
    selectInvoice: "Dooro biilka ardayga...",
    recordPayment: "Diiwaan Lacag-bixinta",
    autoMatched: "Si Toos ah Loo Waafajiyay",
    unmatched: "Aan la Waafajin",
    alreadyRecorded: "Hormar la diiwaangeliyay",
    applied: "La dabaqay",
    // ── Landing: Nav ──
    features: "Astaamaha",
    howItWorks: "Sida u shaqeysa",
    reviews: "Aragtida",
    portals: "Xarumaha",
    getStarted: "Bilow",
    switchToSomali: "Af Soomaali",
    switchToEnglish: "English",
    // ── Landing: Hero ──
    heroBuiltFor: "Loogu talagalay dugsiyada Somaliland",
    heroZaadBadge: "Zaad & e-Dahab lagu dhex xiray",
    heroCurriculum: "Manhajka 2-8-4-4 diyaarsan",
    heroTitle1: "Dugsigaaga maamul",
    heroTitle2: "si casri ah, si sahlan.",
    heroSub: "Nidaamka maamulka dugsiga ee ugu horeeyey ee loogu talagalay nidaamka waxbarashada",
    heroSub2: "2-8-4-4 ee Somaliland.",
    registerYourSchool: "Diiwaangeli Dugsigaaga",
    alreadyHaveAccount: "Akoon ma leedahay?",
    signInLink: "Gal",
    stat1Value: "50+",
    stat1Label: "Dugsiyo la diiwaangeliyay",
    stat2Value: "24 saac",
    stat2Label: "Waqtiga dhisidda ah",
    stat3Value: "4.9★",
    stat3Label: "Maamulayaashu u qiimeeyay",
    // ── Landing: Hero floating cards ──
    zaadPaymentReceived: "Lacagta Zaad La Helay",
    invoiceAutoReconciled: "Biilku si toos ah u waafaqday ✓",
    ministryExportReady: "Warbixinta Waaxda Diyaarsan",
    termAllGrades: "Xilli 1 · Dhammaan fasallada",
    generatedIn3Sec: "3 ilbiriqsi gudahood la sameeyay",
    smsSent: "SMS La Diray",
    parentsNotified: "287 waalid waa la ogeysiiyay",
    somaliEnglish: "Soomaali & Ingiriisi",
    // ── Landing: Features ──
    featuresTitle: "Wax kasta oo dugsigaagu u baahdo",
    featuresSub: "Laga bilaabo qaadashada ilaa qalinjebinadda — hal goob loogu dhisay Somaliland, waran la'aan.",
    feat1Title: "Maamulka Ardayda",
    feat1Desc: "Buug-maamul buuxa oo ardayga ah oo ay ku jiraan taariikhda waxbarasho, dukumentiyada, iyo xiriirka qoyska — dhammaantood meel, fasalka kasta.",
    feat2Title: "Ururinta Kharashka Zaad & e-Dahab",
    feat2Desc: "Diiwaan geli oo u waafaji lacag-bixinta kharashka dugsiga ee loo sameeyay Telesom Zaad iyo Somtel e-Dahab. Buug-gacmeedka gacanta ah dhammow.",
    feat3Title: "Manhajka 2-8-4-4 Diyaarsan",
    feat3Desc: "Si buuxda u waafaqsan nidaamka waxbarashada qaranka Somaliland. Maamul darajooyinka laga bilaabo Hoose ilaa Sare fasallada saxda ah.",
    feat4Title: "Warbixinnada & Falanqaynta",
    feat4Desc: "Xashiiyo noolaanaya ee heerka ururinta kharashka, waxqabadka tacliinta, xaadirnimada, iyo qeybaha fasalka — hal fiiro.",
    feat5Title: "Dhoofinta Waaxda",
    feat5Desc: "Samee warbixinnada xaadirnimada iyo darajooyinka ee loogu talabixiyay Waaxda Waxbarashada Somaliland. Hal guji, diyaar loo gudbiyo.",
    feat6Title: "SMS & Digniin Buuxa",
    feat6Desc: "Warbixin samayn bixinta kharashka iyo natiijooyinka waalidiinta dugsiga oo dhan daqiiqado gudahood — Af Ingiriisi ama Af Soomaali.",
    feat7Title: "Taariikh Hijri Taageero",
    feat7Desc: "Raadi ciidaha Islaamiga, dhacdo dugsiyeed, iyo taariikhaha xilliyada marka la xiiseeyo taariikhda Gorogor — labadaba dhinacba muujisa.",
    feat8Title: "Diiwaanka Doodda",
    feat8Desc: "Ficil kasta waa la diiwaangeliyaa. La joogso oo raac isbeddelka kasta iyadoo la adeegsanayo raad-raac buuxa oo aan waxba isbedelin.",
    // ── Landing: Why section ──
    whyTitle1: "Loogu dhisay dugsiyada Somaliland,",
    whyTitle2: "2-8-4-4 diyaarsan maalinta koowaad.",
    whySub: "Haddaad waxeyso dugsi hoose ama midda la xiriirta — MySchoolspace waxa uu u qabanaayaa manhajka Somaliland, qaabeynta kharashka, iyo shuruudaha warbixinnada.",
    dashTotalStudents: "Wadarta Ardayda",
    dashFeesCollected: "Kharashka La Ururiyo",
    dashCollectionRate: "Heerka Ururinta",
    dashActiveStaff: "Shaqaalaha Firfircoon",
    // Highlights
    hi1: "Dhismo badan-dugsi — xogta dugsi kasta way kala soocantahay",
    hi2: "Xisaabinta Zaad & e-Dahab merchant code lagu dhex rakibay",
    hi3: "Kaadhiyada warbixinta daqiiqado gudahood waxaa lagu sameeyaa ardayga kasta ama fasalka",
    hi4: "Dhoofinta Waaxda Waxbarashada hal gujin",
    hi5: "Maamulka shaqaalaha oo leh doorarka iyo diiwaannada xaadirnimada",
    hi6: "Taariikh Hijri iyo Gorogor taageero wada jirta",
    hi7: "Ammaan, daruuraha lagu mariyay — laga heli karo aalad kasta, meel kasta",
    // ── Landing: Testimonials ──
    testimonialsTitle: "Waxa dugsiyadu yiraahdaan",
    testimonialsSub: "4.9/5 uu ku qiimeyay maamulayaasha dugsiyada Somaliland oo dhan",
    // ── Landing: Portals ──
    portalsTitle: "Hal goob, saddex xarun",
    portalsSub: "Heerarka gelitaan kala duwan doorka kasta oo dugsigaaga ku jira",
    adminRole: "Maamulaha Dugsiga",
    adminDesc: "Gelitaan buuxa — ardayda, shaqaalaha, darajooyinka, kharashka, SMS, warbixinnada, dhoofinnada Waaxda, iyo diiwaannada doodda.",
    adminCta: "Gelitaanka Maamulka",
    principalRole: "Madaxweyne / Agaasimaha",
    principalDesc: "Dulmar dugsiga oo dhan — tirooyin ardayda, liiska shaqaalaha, xaadirnimada, iyo waxqabadka tacliinta hal fiiro.",
    principalCta: "Gelitaanka Madaxweynaha",
    teacherRole: "Macalin / Shaqaale",
    teacherDesc: "Geli darajooyinka, arag liisaska fasalka, gudbi warbixinnada, maamul hawlaha, iyo raac horumarinta ardayga.",
    teacherCta: "Gelitaanka Macalinka",
    // ── Landing: CTA ──
    ctaBadge: "Dhismaha waxaa u baahan wax ka yar 24 saac",
    ctaTitle: "Diyaar ma u tahay casrigeynta dugsigaaga?",
    ctaSub: "Ku biir dugsiyada Somaliland oo hadda saacado ku dhimaya maamulka, kharashka, iyo warbixinta Waaxda usbuucba usbuuc.",
    // ── Landing: Footer ──
    footerTagline: "Software maamulka dugsiga ee loogu dhisay nidaamka waxbarashada 2-8-4-4 Somaliland. Zaad & e-Dahab lagu dhex xiray.",
    footerProduct: "Alaabta",
    footerPortals: "Xarumaha",
    footerLegal: "Sharciga",
    privacyPolicy: "Xeerka Asturnaanta",
    termsOfService: "Shuruudaha Adeegga",
    footerDisclaimer: "MySchoolspace waa bixiyaha software. Kharashka dugsiga ma sameeyno mana haysanno. Lacag-bixintu waxay u xilsaartahay Telesom Zaad iyo Somtel e-Dahab.",
    allRightsReserved: "Dhammaan xuquuqaha way dhawrantahay.",
  },
} as const;

export type TranslationKey = keyof typeof translations.en;

type LanguageContextType = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: (k) => translations.en[k],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try { return (localStorage.getItem("lang") as Lang) || "en"; } catch { return "en"; }
  });

  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("lang", l); } catch {}
  };

  const t = (key: TranslationKey): string => {
    return (translations[lang] as Record<string, string>)[key]
      ?? (translations.en as Record<string, string>)[key]
      ?? key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}
