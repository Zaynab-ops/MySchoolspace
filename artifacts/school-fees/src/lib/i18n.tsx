import { createContext, useContext, useState, useEffect, type ReactNode } from "react";

export type Lang = "en" | "so";

const translations = {
  en: {
    // Nav / layout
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
    // Login
    signIn: "Sign In",
    email: "Email Address",
    password: "Password",
    signingIn: "Signing in...",
    // Register
    registerSchool: "Register Your School",
    schoolName: "School Name",
    schoolType: "School Type",
    region: "Region",
    // General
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
    // Landing
    heroTitle: "Run your school smarter, not harder.",
    heroSub: "The first school management system built specifically for Somaliland's 2-8-4-4 education system.",
    getStarted: "Get Started",
    features: "Features",
    howItWorks: "How it works",
    reviews: "Reviews",
    portals: "Portals",
    // Ministry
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
    // Reconcile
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
  },
  so: {
    // Nav / layout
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
    // Login
    signIn: "Gal",
    email: "Emailka",
    password: "Sirta",
    signingIn: "Waa la galayaa...",
    // Register
    registerSchool: "Diiwaangelinta Dugsiga",
    schoolName: "Magaca Dugsiga",
    schoolType: "Nooca Dugsiga",
    region: "Gobolka",
    // General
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
    // Landing
    heroTitle: "Dugsigaaga si casri ah u maamul.",
    heroSub: "Nidaamka maamulka dugsiga ee ugu horeeyey ee loogu talagalay nidaamka 2-8-4-4 ee Somaliland.",
    getStarted: "Bilow",
    features: "Astaamaha",
    howItWorks: "Sida u shaqeysa",
    reviews: "Aragtida",
    portals: "Xarumaha",
    // Ministry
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
    // Reconcile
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
    autoMatched: "La Waafajiyay",
    unmatched: "Aan la Waafajin",
    alreadyRecorded: "Hormar la diiwaangeliyay",
    applied: "La dabaqay",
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
    return (translations[lang] as Record<string, string>)[key] ?? (translations.en as Record<string, string>)[key] ?? key;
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
