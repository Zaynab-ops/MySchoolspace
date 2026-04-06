import { Router, type IRouter } from "express";
import { db, paymentsTable, invoicesTable, studentsTable, feeStructuresTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { logActivity } from "../lib/activity.js";
import {
  RecordPaymentBody,
  ListPaymentsQueryParams,
  DeletePaymentParams,
} from "@workspace/api-zod";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();


router.get("/payments", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = ListPaymentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [eq(studentsTable.schoolId, schoolId)];
  if (params.data.studentId) {
    conditions.push(eq(paymentsTable.studentId, params.data.studentId));
  }
  if (params.data.invoiceId) {
    conditions.push(eq(paymentsTable.invoiceId, params.data.invoiceId));
  }

  const payments = await db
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
    .innerJoin(studentsTable, eq(paymentsTable.studentId, studentsTable.id))
    .innerJoin(invoicesTable, eq(paymentsTable.invoiceId, invoicesTable.id))
    .innerJoin(feeStructuresTable, eq(invoicesTable.feeStructureId, feeStructuresTable.id))
    .where(and(...conditions))
    .orderBy(paymentsTable.createdAt);

  res.json(payments.map((p) => ({ ...p, amount: Number(p.amount) })));
});

router.post("/payments", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const parsed = RecordPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [invoice] = await db
    .select()
    .from(invoicesTable)
    .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
    .where(and(eq(invoicesTable.id, parsed.data.invoiceId), eq(studentsTable.schoolId, schoolId)));

  if (!invoice) {
    res.status(400).json({ error: "Invoice not found" });
    return;
  }

  const inv = invoice.invoices;

  const [payment] = await db
    .insert(paymentsTable)
    .values({
      invoiceId: parsed.data.invoiceId,
      studentId: inv.studentId,
      amount: String(parsed.data.amount),
      transactionId: parsed.data.transactionId,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  const newAmountPaid = Number(inv.amountPaid) + parsed.data.amount;
  const totalAmount = Number(inv.amount);
  let newStatus = "pending";
  if (newAmountPaid >= totalAmount) {
    newStatus = "paid";
  } else if (newAmountPaid > 0) {
    newStatus = "partial";
  }

  await db
    .update(invoicesTable)
    .set({ amountPaid: String(newAmountPaid), status: newStatus })
    .where(eq(invoicesTable.id, inv.id));

  // Log activity
  const [stn] = await db.select({ name: studentsTable.name }).from(studentsTable).where(eq(studentsTable.id, inv.studentId));
  if (schoolId) {
    await logActivity(schoolId, "PAYMENT_RECEIVED", `Fee payment of KES ${parsed.data.amount.toLocaleString()} received for ${stn?.name ?? "student"}`);
  }

  res.status(201).json({ ...payment, amount: Number(payment.amount) });
});

router.delete("/payments/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = DeletePaymentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [joined] = await db
    .select({ payment: paymentsTable, invoice: invoicesTable })
    .from(paymentsTable)
    .innerJoin(invoicesTable, eq(paymentsTable.invoiceId, invoicesTable.id))
    .innerJoin(studentsTable, eq(paymentsTable.studentId, studentsTable.id))
    .where(and(eq(paymentsTable.id, params.data.id), eq(studentsTable.schoolId, schoolId)));

  if (!joined) {
    res.status(404).json({ error: "Payment not found" });
    return;
  }

  const { payment, invoice } = joined;

  await db.delete(paymentsTable).where(eq(paymentsTable.id, params.data.id));

  const newAmountPaid = Math.max(0, Number(invoice.amountPaid) - Number(payment.amount));
  const totalAmount = Number(invoice.amount);
  let newStatus = "pending";
  if (newAmountPaid >= totalAmount) newStatus = "paid";
  else if (newAmountPaid > 0) newStatus = "partial";
  await db
    .update(invoicesTable)
    .set({ amountPaid: String(newAmountPaid), status: newStatus })
    .where(eq(invoicesTable.id, invoice.id));

  res.sendStatus(204);
});

export default router;
