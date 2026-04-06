import { Router, type IRouter } from "express";
import { db, invoicesTable, paymentsTable, studentsTable, feeStructuresTable, staffTable, gradesTable, academicYearsTable, subjectsTable } from "@workspace/db";
import { eq, sum, count, and, gte, lte, desc } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);

  const [studentCount] = await db.select({ count: count() }).from(studentsTable).where(eq(studentsTable.schoolId, schoolId));
  const [staffCount] = await db.select({ count: count() }).from(staffTable).where(and(eq(staffTable.schoolId, schoolId), eq(staffTable.status, "active")));

  const invoiceStats = await db
    .select({ status: invoicesTable.status, cnt: count(), totalAmount: sum(invoicesTable.amount), totalPaid: sum(invoicesTable.amountPaid) })
    .from(invoicesTable)
    .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
    .where(eq(studentsTable.schoolId, schoolId))
    .groupBy(invoicesTable.status);

  let totalFeesCollected = 0, totalFeesExpected = 0, invoicesPaid = 0, invoicesPartial = 0, invoicesPending = 0;
  for (const row of invoiceStats) {
    totalFeesExpected += Number(row.totalAmount ?? 0);
    totalFeesCollected += Number(row.totalPaid ?? 0);
    if (row.status === "paid") invoicesPaid = Number(row.cnt);
    else if (row.status === "partial") invoicesPartial = Number(row.cnt);
    else if (row.status === "pending") invoicesPending = Number(row.cnt);
  }

  res.json({
    totalStudents: Number(studentCount.count),
    totalStaff: Number(staffCount.count),
    totalFeesCollected, totalFeesExpected,
    totalPendingBalance: totalFeesExpected - totalFeesCollected,
    invoicesPaid, invoicesPartial, invoicesPending,
    totalInvoices: invoicesPaid + invoicesPartial + invoicesPending,
  });
});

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

router.get("/dashboard/fee-trends", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  // Last 6 months of payment trends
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

router.get("/dashboard/grade-performance", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);

  // Find the most recent academic year for this school
  const [latestYear] = await db
    .select()
    .from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(desc(academicYearsTable.createdAt))
    .limit(1);

  if (!latestYear) {
    res.json([]);
    return;
  }

  // Get all grades for the latest academic year, joined with student class
  const gradeRows = await db
    .select({
      grade: gradesTable.grade,
      studentClass: studentsTable.class,
    })
    .from(gradesTable)
    .innerJoin(studentsTable, and(
      eq(gradesTable.studentId, studentsTable.id),
      eq(studentsTable.schoolId, schoolId)
    ))
    .where(eq(gradesTable.academicYearId, latestYear.id));

  // Aggregate EE/ME/AE/BE counts per class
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

  const result = Array.from(classMap.entries())
    .map(([cls, counts]) => {
      const total = counts.EE + counts.ME + counts.AE + counts.BE;
      return {
        class: cls,
        EE: counts.EE,
        ME: counts.ME,
        AE: counts.AE,
        BE: counts.BE,
        total,
        eePercent: total > 0 ? Math.round((counts.EE / total) * 100) : 0,
        mePercent: total > 0 ? Math.round((counts.ME / total) * 100) : 0,
        aePercent: total > 0 ? Math.round((counts.AE / total) * 100) : 0,
        bePercent: total > 0 ? Math.round((counts.BE / total) * 100) : 0,
      };
    })
    .sort((a, b) => a.class.localeCompare(b.class));

  res.json(result);
});

router.get("/dashboard/class-performance", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const targetClass = req.query.class as string | undefined;
  if (!targetClass) { res.status(400).json({ error: "class query param is required" }); return; }

  const [latestYear] = await db
    .select()
    .from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(desc(academicYearsTable.createdAt))
    .limit(1);

  // All students in that class
  const students = await db
    .select()
    .from(studentsTable)
    .where(and(eq(studentsTable.schoolId, schoolId), eq(studentsTable.class, targetClass)));

  if (students.length === 0) { res.json([]); return; }

  // All grades for those students in the latest academic year
  const gradeRows = latestYear
    ? await db
        .select({
          studentId: gradesTable.studentId,
          grade: gradesTable.grade,
          score: gradesTable.score,
          maxScore: gradesTable.maxScore,
          subjectId: gradesTable.subjectId,
          subjectName: subjectsTable.name,
        })
        .from(gradesTable)
        .leftJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
        .where(
          and(
            eq(gradesTable.schoolId, schoolId),
            eq(gradesTable.academicYearId, latestYear.id)
          )
        )
    : [];

  const GRADE_POINTS: Record<string, number> = { EE: 4, ME: 3, AE: 2, BE: 1, A: 5, B: 4, C: 3, D: 2, E: 1 };

  const result = students.map((s) => {
    const sGrades = gradeRows.filter((g) => g.studentId === s.id);
    const points = sGrades.map((g) => GRADE_POINTS[g.grade ?? "BE"] ?? 0);
    const avg = points.length > 0 ? points.reduce((a, b) => a + b, 0) / points.length : 0;
    let overall = "BE";
    if (avg >= 4.5) overall = "EE";
    else if (avg >= 3.5) overall = "EE";
    else if (avg >= 2.5) overall = "ME";
    else if (avg >= 1.5) overall = "AE";

    return {
      studentId: s.id,
      studentName: s.name,
      admissionNumber: s.admissionNumber,
      overall,
      gradePoints: Math.round(avg * 100) / 100,
      subjectCount: sGrades.length,
      hasGrades: sGrades.length > 0,
      subjects: sGrades.map((g) => ({
        subjectName: g.subjectName ?? "Unknown",
        grade: g.grade ?? "BE",
        score: Number(g.score),
        maxScore: Number(g.maxScore),
      })),
    };
  }).sort((a, b) => b.gradePoints - a.gradePoints || a.studentName.localeCompare(b.studentName));

  res.json(result);
});

export default router;
