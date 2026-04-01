import { Router, type IRouter } from "express";
import { db, paymentsTable, invoicesTable, studentsTable, feeStructuresTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  RecordPaymentBody,
  ListPaymentsQueryParams,
  DeletePaymentParams,
} from "@workspace/api-zod";
import { requireAuth } from "../lib/session.js";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/payments", async (req, res): Promise<void> => {
  const params = ListPaymentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [];
  if (params.data.studentId) {
    conditions.push(eq(paymentsTable.studentId, params.data.studentId));
  }
  if (params.data.invoiceId) {
    conditions.push(eq(paymentsTable.invoiceId, params.data.invoiceId));
  }

  const payments = conditions.length > 0
    ? await db.select().from(paymentsTable).where(and(...conditions)).orderBy(paymentsTable.createdAt)
    : await db.select().from(paymentsTable).orderBy(paymentsTable.createdAt);

  res.json(payments.map((p) => ({ ...p, amount: Number(p.amount) })));
});

router.post("/payments", async (req, res): Promise<void> => {
  const parsed = RecordPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [invoice] = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.id, parsed.data.invoiceId));

  if (!invoice) {
    res.status(400).json({ error: "Invoice not found" });
    return;
  }

  const [payment] = await db
    .insert(paymentsTable)
    .values({
      invoiceId: parsed.data.invoiceId,
      studentId: invoice.studentId,
      amount: String(parsed.data.amount),
      transactionId: parsed.data.transactionId,
      notes: parsed.data.notes ?? null,
    })
    .returning();

  const newAmountPaid = Number(invoice.amountPaid) + parsed.data.amount;
  const totalAmount = Number(invoice.amount);
  let newStatus = "pending";
  if (newAmountPaid >= totalAmount) {
    newStatus = "paid";
  } else if (newAmountPaid > 0) {
    newStatus = "partial";
  }

  await db
    .update(invoicesTable)
    .set({ amountPaid: String(newAmountPaid), status: newStatus })
    .where(eq(invoicesTable.id, invoice.id));

  res.status(201).json({ ...payment, amount: Number(payment.amount) });
});

router.delete("/payments/:id", async (req, res): Promise<void> => {
  const params = DeletePaymentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [payment] = await db
    .select()
    .from(paymentsTable)
    .where(eq(paymentsTable.id, params.data.id));

  if (!payment) {
    res.status(404).json({ error: "Payment not found" });
    return;
  }

  const [invoice] = await db
    .select()
    .from(invoicesTable)
    .where(eq(invoicesTable.id, payment.invoiceId));

  await db.delete(paymentsTable).where(eq(paymentsTable.id, params.data.id));

  if (invoice) {
    const newAmountPaid = Math.max(0, Number(invoice.amountPaid) - Number(payment.amount));
    const totalAmount = Number(invoice.amount);
    let newStatus = "pending";
    if (newAmountPaid >= totalAmount) newStatus = "paid";
    else if (newAmountPaid > 0) newStatus = "partial";
    await db
      .update(invoicesTable)
      .set({ amountPaid: String(newAmountPaid), status: newStatus })
      .where(eq(invoicesTable.id, invoice.id));
  }

  res.sendStatus(204);
});

export default router;
