import { Router, type IRouter } from "express";
import {
  db, invoicesTable, paymentsTable, studentsTable, feeStructuresTable, staffTable,
  gradesTable, academicYearsTable, subjectsTable, activityLogTable, schoolsTable,
  mpesaTransactionsTable,
} from "@workspace/db";
import { eq, sum, count, and, gte, lte, desc, lt, ne } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logActivity } from "../lib/activity.js";
import { initiateStkPush, type SchoolMpesaConfig } from "../lib/mpesa.js";

const router: IRouter = Router();

// ────────────────────────────────────────────────────────────
// Helper: resolve term date range from academicYearId
// ────────────────────────────────────────────────────────────
async function getTermDateRange(schoolId: number, academicYearId?: number) {
  if (academicYearId) {
    const [ay] = await db.select().from(academicYearsTable)
      .where(and(eq(academicYearsTable.id, academicYearId), eq(academicYearsTable.schoolId, schoolId)));
    return ay ? { start: ay.startDate ?? undefined, end: ay.endDate ?? undefined, ay } : { start: undefined, end: undefined, ay: null };
  }
  // Default: current academic year
  const [ay] = await db.select().from(academicYearsTable)
    .where(and(eq(academicYearsTable.schoolId, schoolId), eq(academicYearsTable.isCurrent, 1)))
    .limit(1);
  if (!ay) {
    // Fall back to most recent
    const [latest] = await db.select().from(academicYearsTable)
      .where(eq(academicYearsTable.schoolId, schoolId))
      .orderBy(desc(academicYearsTable.createdAt)).limit(1);
    return latest ? { start: latest.startDate ?? undefined, end: latest.endDate ?? undefined, ay: latest } : { start: undefined, end: undefined, ay: null };
  }
  return { start: ay.startDate ?? undefined, end: ay.endDate ?? undefined, ay };
}

// ────────────────────────────────────────────────────────────
// GET /dashboard/summary?academicYearId=X
// ────────────────────────────────────────────────────────────
router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const academicYearId = req.query.academicYearId ? parseInt(req.query.academicYearId as string) : undefined;
  const { start, end, ay } = await getTermDateRange(schoolId, academicYearId);

  const [studentCount] = await db.select({ count: count() }).from(studentsTable).where(eq(studentsTable.schoolId, schoolId));
  const [staffCount] = await db.select({ count: count() }).from(staffTable).where(and(eq(staffTable.schoolId, schoolId), eq(staffTable.status, "active")));

  // Build invoice conditions
  const invConditions = [eq(studentsTable.schoolId, schoolId)];
  if (start) invConditions.push(gte(invoicesTable.createdAt, start));
  if (end) invConditions.push(lte(invoicesTable.createdAt, end));

  const invoiceStats = await db
    .select({ status: invoicesTable.status, cnt: count(), totalAmount: sum(invoicesTable.amount), totalPaid: sum(invoicesTable.amountPaid) })
    .from(invoicesTable)
    .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
    .where(and(...invConditions))
    .groupBy(invoicesTable.status);

  let totalFeesCollected = 0, totalFeesExpected = 0, invoicesPaid = 0, invoicesPartial = 0, invoicesPending = 0;
  for (const row of invoiceStats) {
    totalFeesExpected += Number(row.totalAmount ?? 0);
    totalFeesCollected += Number(row.totalPaid ?? 0);
    if (row.status === "paid") invoicesPaid = Number(row.cnt);
    else if (row.status === "partial") invoicesPartial = Number(row.cnt);
    else if (row.status === "pending") invoicesPending = Number(row.cnt);
  }

  const collectionRate = totalFeesExpected > 0 ? Math.round((totalFeesCollected / totalFeesExpected) * 100) : 0;

  res.json({
    totalStudents: Number(studentCount.count),
    totalStaff: Number(staffCount.count),
    totalFeesCollected,
    totalFeesExpected,
    totalPendingBalance: totalFeesExpected - totalFeesCollected,
    collectionRate,
    invoicesPaid,
    invoicesPartial,
    invoicesPending,
    totalInvoices: invoicesPaid + invoicesPartial + invoicesPending,
    currentTerm: ay ? `${ay.term} ${ay.year}` : null,
    academicYearId: ay?.id ?? null,
  });
});

// ────────────────────────────────────────────────────────────
// GET /dashboard/recent-payments (kept for other pages)
// ────────────────────────────────────────────────────────────
router.get("/dashboard/recent-payments", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const recent = await db.select({
    id: paymentsTable.id, invoiceId: paymentsTable.invoiceId,
    studentId: paymentsTable.studentId, amount: paymentsTable.amount,
    transactionId: paymentsTable.transactionId, notes: paymentsTable.notes,
    createdAt: paymentsTable.createdAt, studentName: studentsTable.name,
    admissionNumber: studentsTable.admissionNumber, class: studentsTable.class,
    feeStructureName: feeStructuresTable.name,
  })
  .from(paymentsTable)
  .innerJoin(studentsTable, and(eq(paymentsTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)))
  .innerJoin(invoicesTable, eq(paymentsTable.invoiceId, invoicesTable.id))
  .innerJoin(feeStructuresTable, eq(invoicesTable.feeStructureId, feeStructuresTable.id))
  .orderBy(paymentsTable.createdAt)
  .limit(10);
  res.json(recent.map((r) => ({ ...r, amount: Number(r.amount) })));
});

// ────────────────────────────────────────────────────────────
// GET /dashboard/class-breakdown (kept for other pages)
// ────────────────────────────────────────────────────────────
router.get("/dashboard/class-breakdown", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const students = await db.select().from(studentsTable).where(eq(studentsTable.schoolId, schoolId));
  const invoices = await db.select({ inv: invoicesTable, class: studentsTable.class })
    .from(invoicesTable)
    .innerJoin(studentsTable, and(eq(invoicesTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)));

  const classMap = new Map<string, { studentCount: number; totalExpected: number; totalCollected: number }>();
  for (const s of students) {
    if (!classMap.has(s.class)) classMap.set(s.class, { studentCount: 0, totalExpected: 0, totalCollected: 0 });
    classMap.get(s.class)!.studentCount++;
  }
  for (const row of invoices) {
    const cls = row.class;
    if (cls && classMap.has(cls)) {
      classMap.get(cls)!.totalExpected += Number(row.inv.amount);
      classMap.get(cls)!.totalCollected += Number(row.inv.amountPaid);
    }
  }
  const result = Array.from(classMap.entries()).map(([cls, data]) => ({
    class: cls, studentCount: data.studentCount, totalExpected: data.totalExpected,
    totalCollected: data.totalCollected, pendingBalance: data.totalExpected - data.totalCollected,
  })).sort((a, b) => a.class.localeCompare(b.class));
  res.json(result);
});

// ────────────────────────────────────────────────────────────
// GET /dashboard/fee-trends (kept for other pages)
// ────────────────────────────────────────────────────────────
router.get("/dashboard/fee-trends", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const months: { month: string; collected: number; expected: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
    const monthLabel = d.toLocaleString("default", { month: "short", year: "numeric" });

    const [collected] = await db.select({ total: sum(paymentsTable.amount) })
      .from(paymentsTable)
      .innerJoin(studentsTable, and(eq(paymentsTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)))
      .where(and(gte(paymentsTable.createdAt, start), lte(paymentsTable.createdAt, end)));

    const [expected] = await db.select({ total: sum(invoicesTable.amount) })
      .from(invoicesTable)
      .innerJoin(studentsTable, and(eq(invoicesTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)))
      .where(and(gte(invoicesTable.createdAt, start), lte(invoicesTable.createdAt, end)));

    months.push({ month: monthLabel, collected: Number(collected?.total ?? 0), expected: Number(expected?.total ?? 0) });
  }
  res.json(months);
});

// ────────────────────────────────────────────────────────────
// GET /dashboard/grade-performance (kept)
// ────────────────────────────────────────────────────────────
router.get("/dashboard/grade-performance", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const [latestYear] = await db.select().from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(desc(academicYearsTable.createdAt)).limit(1);

  if (!latestYear) { res.json([]); return; }

  const gradeRows = await db.select({ grade: gradesTable.grade, studentClass: studentsTable.class })
    .from(gradesTable)
    .innerJoin(studentsTable, and(eq(gradesTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)))
    .where(eq(gradesTable.academicYearId, latestYear.id));

  const classMap = new Map<string, { EE: number; ME: number; AE: number; BE: number }>();
  for (const row of gradeRows) {
    const cls = row.studentClass;
    const g = row.grade ?? "";
    if (!classMap.has(cls)) classMap.set(cls, { EE: 0, ME: 0, AE: 0, BE: 0 });
    const entry = classMap.get(cls)!;
    if (g === "EE") entry.EE++;
    else if (g === "ME") entry.ME++;
    else if (g === "AE") entry.AE++;
    else if (g === "BE") entry.BE++;
  }

  const result = Array.from(classMap.entries()).map(([cls, counts]) => {
    const total = counts.EE + counts.ME + counts.AE + counts.BE;
    return {
      class: cls, EE: counts.EE, ME: counts.ME, AE: counts.AE, BE: counts.BE, total,
      eePercent: total > 0 ? Math.round((counts.EE / total) * 100) : 0,
      mePercent: total > 0 ? Math.round((counts.ME / total) * 100) : 0,
      aePercent: total > 0 ? Math.round((counts.AE / total) * 100) : 0,
      bePercent: total > 0 ? Math.round((counts.BE / total) * 100) : 0,
    };
  }).sort((a, b) => a.class.localeCompare(b.class));
  res.json(result);
});

// ────────────────────────────────────────────────────────────
// GET /dashboard/class-performance?class=X (kept)
// ────────────────────────────────────────────────────────────
router.get("/dashboard/class-performance", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const targetClass = req.query.class as string | undefined;
  if (!targetClass) { res.status(400).json({ error: "class query param is required" }); return; }

  const [latestYear] = await db.select().from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(desc(academicYearsTable.createdAt)).limit(1);

  const students = await db.select().from(studentsTable)
    .where(and(eq(studentsTable.schoolId, schoolId), eq(studentsTable.class, targetClass)));

  if (students.length === 0) { res.json([]); return; }

  const gradeRows = latestYear
    ? await db.select({
        studentId: gradesTable.studentId, grade: gradesTable.grade,
        score: gradesTable.score, maxScore: gradesTable.maxScore,
        subjectId: gradesTable.subjectId, subjectName: subjectsTable.name,
      })
      .from(gradesTable)
      .leftJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
      .where(and(eq(gradesTable.schoolId, schoolId), eq(gradesTable.academicYearId, latestYear.id)))
    : [];

  const GRADE_POINTS: Record<string, number> = { EE: 4, ME: 3, AE: 2, BE: 1, A: 5, B: 4, C: 3, D: 2, E: 1 };

  const result = students.map((s) => {
    const sGrades = gradeRows.filter((g) => g.studentId === s.id);
    const points = sGrades.map((g) => GRADE_POINTS[g.grade ?? "BE"] ?? 0);
    const avg = points.length > 0 ? points.reduce((a, b) => a + b, 0) / points.length : 0;
    let overall = "BE";
    if (avg >= 3.5) overall = "EE";
    else if (avg >= 2.5) overall = "ME";
    else if (avg >= 1.5) overall = "AE";
    return {
      studentId: s.id, studentName: s.name, admissionNumber: s.admissionNumber,
      overall, gradePoints: Math.round(avg * 100) / 100, subjectCount: sGrades.length,
      hasGrades: sGrades.length > 0,
      subjects: sGrades.map((g) => ({
        subjectName: g.subjectName ?? "Unknown", grade: g.grade ?? "BE",
        score: Number(g.score), maxScore: Number(g.maxScore),
      })),
    };
  }).sort((a, b) => b.gradePoints - a.gradePoints || a.studentName.localeCompare(b.studentName));

  res.json(result);
});

// ────────────────────────────────────────────────────────────
// NEW: GET /dashboard/unpaid-students?academicYearId=X
// ────────────────────────────────────────────────────────────
router.get("/dashboard/unpaid-students", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const academicYearId = req.query.academicYearId ? parseInt(req.query.academicYearId as string) : undefined;
  const { start, end } = await getTermDateRange(schoolId, academicYearId);

  const conditions = [
    eq(studentsTable.schoolId, schoolId),
    ne(invoicesTable.status, "paid"),
    lt(invoicesTable.amountPaid, invoicesTable.amount),
  ];
  if (start) conditions.push(gte(invoicesTable.createdAt, start));
  if (end) conditions.push(lte(invoicesTable.createdAt, end));

  const rows = await db.select({
    studentId: studentsTable.id,
    studentName: studentsTable.name,
    admissionNumber: studentsTable.admissionNumber,
    class: studentsTable.class,
    parentPhone: studentsTable.parentPhone,
    invoiceId: invoicesTable.id,
    invoiceAmount: invoicesTable.amount,
    invoiceAmountPaid: invoicesTable.amountPaid,
    invoiceStatus: invoicesTable.status,
    feeStructureName: feeStructuresTable.name,
  })
  .from(invoicesTable)
  .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
  .innerJoin(feeStructuresTable, eq(invoicesTable.feeStructureId, feeStructuresTable.id))
  .where(and(...conditions))
  .orderBy(studentsTable.name);

  // Aggregate per student
  const studentMap = new Map<number, {
    studentId: number; studentName: string; admissionNumber: string;
    class: string; parentPhone: string; balance: number; invoiceId: number;
  }>();

  for (const row of rows) {
    const balance = Number(row.invoiceAmount) - Number(row.invoiceAmountPaid);
    if (studentMap.has(row.studentId)) {
      studentMap.get(row.studentId)!.balance += balance;
    } else {
      studentMap.set(row.studentId, {
        studentId: row.studentId, studentName: row.studentName,
        admissionNumber: row.admissionNumber, class: row.class,
        parentPhone: row.parentPhone, balance, invoiceId: row.invoiceId,
      });
    }
  }

  res.json(Array.from(studentMap.values()).sort((a, b) => b.balance - a.balance));
});

// ────────────────────────────────────────────────────────────
// NEW: GET /dashboard/activity-feed
// ────────────────────────────────────────────────────────────
router.get("/dashboard/activity-feed", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const entries = await db.select().from(activityLogTable)
    .where(eq(activityLogTable.schoolId, schoolId))
    .orderBy(desc(activityLogTable.createdAt))
    .limit(10);
  res.json(entries);
});

// ────────────────────────────────────────────────────────────
// NEW: POST /dashboard/send-all-reminders
// ────────────────────────────────────────────────────────────
router.post("/dashboard/send-all-reminders", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const academicYearId = req.body.academicYearId ? parseInt(req.body.academicYearId) : undefined;
  const { start, end } = await getTermDateRange(schoolId, academicYearId);

  // Get school M-Pesa config
  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId));
  if (!school?.mpesaShortcode || !school?.mpesaConsumerKey || !school?.mpesaConsumerSecret || !school?.mpesaPasskey) {
    res.status(400).json({ error: "M-Pesa is not configured for this school. Please add your M-Pesa credentials in Settings." });
    return;
  }

  const mpesaConfig: SchoolMpesaConfig = {
    shortcode: school.mpesaShortcode,
    consumerKey: school.mpesaConsumerKey,
    consumerSecret: school.mpesaConsumerSecret,
    passkey: school.mpesaPasskey,
    env: (school.mpesaEnv === "production" ? "production" : "sandbox") as "sandbox" | "production",
    callbackUrl: school.mpesaCallbackUrl ?? undefined,
  };

  // Find all unpaid invoices
  const conditions = [eq(studentsTable.schoolId, schoolId), ne(invoicesTable.status, "paid")];
  if (start) conditions.push(gte(invoicesTable.createdAt, start));
  if (end) conditions.push(lte(invoicesTable.createdAt, end));

  const unpaid = await db.select({
    studentId: studentsTable.id, studentName: studentsTable.name,
    parentPhone: studentsTable.parentPhone, balance: invoicesTable.amount,
    amountPaid: invoicesTable.amountPaid,
  })
  .from(invoicesTable)
  .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
  .where(and(...conditions));

  // Dedupe by phone to avoid sending multiple pushes to same parent
  const seen = new Set<string>();
  let sent = 0, failed = 0;
  for (const row of unpaid) {
    const phone = row.parentPhone?.replace(/^0/, "254").replace(/^\+/, "");
    const balance = Math.round(Number(row.balance) - Number(row.amountPaid));
    if (!phone || balance <= 0 || seen.has(phone)) continue;
    seen.add(phone);
    try {
      await initiateStkPush(mpesaConfig, { phone, amount: balance, accountReference: `FEES`, transactionDesc: "Fee payment reminder" });
      sent++;
    } catch {
      failed++;
    }
  }

  await logActivity(schoolId, "STK_PUSH", `Bulk reminders sent to ${sent} parents`);
  res.json({ sent, failed, total: seen.size, message: `Reminders sent to ${sent} parents.` });
});

// ────────────────────────────────────────────────────────────
// NEW: GET /dashboard/academic-years — list for term selector
// ────────────────────────────────────────────────────────────
router.get("/dashboard/academic-years", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const years = await db.select().from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(desc(academicYearsTable.createdAt));
  res.json(years);
});

// ────────────────────────────────────────────────────────────
// NEW: GET /dashboard/term-report?academicYearId=X — CSV download
// ────────────────────────────────────────────────────────────
router.get("/dashboard/term-report", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const academicYearId = req.query.academicYearId ? parseInt(req.query.academicYearId as string) : undefined;
  const { start, end, ay } = await getTermDateRange(schoolId, academicYearId);

  const conditions = [eq(studentsTable.schoolId, schoolId)];
  if (start) conditions.push(gte(invoicesTable.createdAt, start));
  if (end) conditions.push(lte(invoicesTable.createdAt, end));

  const rows = await db.select({
    studentName: studentsTable.name, admissionNumber: studentsTable.admissionNumber,
    class: studentsTable.class, parentPhone: studentsTable.parentPhone,
    feeStructureName: feeStructuresTable.name, invoiceAmount: invoicesTable.amount,
    invoiceAmountPaid: invoicesTable.amountPaid, invoiceStatus: invoicesTable.status,
  })
  .from(invoicesTable)
  .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
  .innerJoin(feeStructuresTable, eq(invoicesTable.feeStructureId, feeStructuresTable.id))
  .where(and(...conditions))
  .orderBy(studentsTable.class, studentsTable.name);

  const termLabel = ay ? `${ay.term} ${ay.year}` : "All Terms";
  const csvLines = [
    `MySchoolspace — Fee Collection Report: ${termLabel}`,
    `Generated: ${new Date().toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" })}`,
    "",
    "Student Name,Admission No,Class,Parent Phone,Fee Structure,Billed (KES),Paid (KES),Balance (KES),Status",
    ...rows.map((r) => {
      const billed = Number(r.invoiceAmount);
      const paid = Number(r.invoiceAmountPaid);
      return `"${r.studentName}","${r.admissionNumber}","${r.class}","${r.parentPhone}","${r.feeStructureName}",${billed},${paid},${billed - paid},"${r.invoiceStatus}"`;
    }),
    "",
    `Total rows: ${rows.length}`,
    `Total billed: KES ${rows.reduce((s, r) => s + Number(r.invoiceAmount), 0).toLocaleString()}`,
    `Total paid: KES ${rows.reduce((s, r) => s + Number(r.invoiceAmountPaid), 0).toLocaleString()}`,
  ];

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="fee-report-${termLabel.replace(/\s+/g, "-")}.csv"`);
  res.send(csvLines.join("\n"));
});

// ────────────────────────────────────────────────────────────
// NEW: POST /dashboard/send-student-reminder — STK push to one student's parent
// ────────────────────────────────────────────────────────────
router.post("/dashboard/send-student-reminder", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { studentId, amount } = req.body;
  if (!studentId || !amount) { res.status(400).json({ error: "studentId and amount are required" }); return; }

  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId));
  if (!school?.mpesaShortcode || !school?.mpesaConsumerKey || !school?.mpesaConsumerSecret || !school?.mpesaPasskey) {
    res.status(400).json({ error: "M-Pesa is not configured for this school." });
    return;
  }

  const [student] = await db.select().from(studentsTable)
    .where(and(eq(studentsTable.id, studentId), eq(studentsTable.schoolId, schoolId)));
  if (!student) { res.status(404).json({ error: "Student not found" }); return; }

  const mpesaConfig: SchoolMpesaConfig = {
    shortcode: school.mpesaShortcode, consumerKey: school.mpesaConsumerKey,
    consumerSecret: school.mpesaConsumerSecret, passkey: school.mpesaPasskey,
    env: (school.mpesaEnv === "production" ? "production" : "sandbox") as "sandbox" | "production",
    callbackUrl: school.mpesaCallbackUrl ?? undefined,
  };

  const phone = student.parentPhone.replace(/^0/, "254").replace(/^\+/, "");
  const result = await initiateStkPush(mpesaConfig, { phone, amount: Math.round(amount), accountReference: "FEES", transactionDesc: "Fee payment reminder" });

  if (!result.success) { res.status(500).json({ error: result.error ?? "STK push failed" }); return; }

  await logActivity(schoolId, "STK_PUSH", `Fee reminder sent to parent of ${student.name} — KES ${amount}`);
  res.json({ success: true, message: `Reminder sent to ${student.parentPhone}` });
});

export default router;
