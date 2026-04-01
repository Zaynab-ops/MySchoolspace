import { Router, type IRouter } from "express";
import { db, invoicesTable, paymentsTable, studentsTable, feeStructuresTable } from "@workspace/db";
import { eq, sum, count, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/dashboard/summary", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);

  const [studentCount] = await db
    .select({ count: count() })
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId));

  const invoiceStats = await db
    .select({
      status: invoicesTable.status,
      cnt: count(),
      totalAmount: sum(invoicesTable.amount),
      totalPaid: sum(invoicesTable.amountPaid),
    })
    .from(invoicesTable)
    .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
    .where(eq(studentsTable.schoolId, schoolId))
    .groupBy(invoicesTable.status);

  let totalFeesCollected = 0;
  let totalFeesExpected = 0;
  let invoicesPaid = 0;
  let invoicesPartial = 0;
  let invoicesPending = 0;

  for (const row of invoiceStats) {
    totalFeesExpected += Number(row.totalAmount ?? 0);
    totalFeesCollected += Number(row.totalPaid ?? 0);
    if (row.status === "paid") invoicesPaid = Number(row.cnt);
    else if (row.status === "partial") invoicesPartial = Number(row.cnt);
    else if (row.status === "pending") invoicesPending = Number(row.cnt);
  }

  res.json({
    totalStudents: Number(studentCount.count),
    totalFeesCollected,
    totalFeesExpected,
    totalPendingBalance: totalFeesExpected - totalFeesCollected,
    invoicesPaid,
    invoicesPartial,
    invoicesPending,
    totalInvoices: invoicesPaid + invoicesPartial + invoicesPending,
  });
});

router.get("/dashboard/recent-payments", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);

  const recent = await db
    .select({
      id: paymentsTable.id,
      invoiceId: paymentsTable.invoiceId,
      studentId: paymentsTable.studentId,
      amount: paymentsTable.amount,
      transactionId: paymentsTable.transactionId,
      notes: paymentsTable.notes,
      createdAt: paymentsTable.createdAt,
      studentName: studentsTable.name,
      admissionNumber: studentsTable.admissionNumber,
      class: studentsTable.class,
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

router.get("/dashboard/class-breakdown", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);

  const students = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId));

  const invoices = await db
    .select({ inv: invoicesTable, studentId: studentsTable.id, class: studentsTable.class })
    .from(invoicesTable)
    .innerJoin(studentsTable, and(eq(invoicesTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)));

  const classMap = new Map<string, { studentCount: number; totalExpected: number; totalCollected: number }>();

  for (const s of students) {
    if (!classMap.has(s.class)) {
      classMap.set(s.class, { studentCount: 0, totalExpected: 0, totalCollected: 0 });
    }
    classMap.get(s.class)!.studentCount++;
  }

  for (const row of invoices) {
    const cls = row.class;
    if (cls && classMap.has(cls)) {
      const entry = classMap.get(cls)!;
      entry.totalExpected += Number(row.inv.amount);
      entry.totalCollected += Number(row.inv.amountPaid);
    }
  }

  const result = Array.from(classMap.entries())
    .map(([cls, data]) => ({
      class: cls,
      studentCount: data.studentCount,
      totalExpected: data.totalExpected,
      totalCollected: data.totalCollected,
      pendingBalance: data.totalExpected - data.totalCollected,
    }))
    .sort((a, b) => a.class.localeCompare(b.class));

  res.json(result);
});

export default router;
