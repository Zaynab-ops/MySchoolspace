import { Router, type IRouter } from "express";
import { db, mpesaTransactionsTable, invoicesTable, studentsTable, paymentsTable, schoolsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { initiateStkPush, type SchoolMpesaConfig } from "../lib/mpesa.js";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";
import { logActivity } from "../lib/activity.js";

const router: IRouter = Router();

// Initiate STK Push (admin only) — uses this school's own M-Pesa credentials
router.post("/mpesa/stk-push", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { invoiceId, phone, amount } = req.body;
  if (!invoiceId || !phone || !amount) {
    res.status(400).json({ error: "invoiceId, phone, and amount are required" });
    return;
  }

  // Load school's M-Pesa credentials from DB
  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId));
  if (!school) {
    res.status(404).json({ error: "School not found" });
    return;
  }

  const config: SchoolMpesaConfig = {
    shortcode: school.mpesaShortcode ?? "",
    consumerKey: school.mpesaConsumerKey ?? "",
    consumerSecret: school.mpesaConsumerSecret ?? "",
    passkey: school.mpesaPasskey ?? "",
    env: (school.mpesaEnv === "production" ? "production" : "sandbox") as "sandbox" | "production",
    callbackUrl: school.mpesaCallbackUrl ?? undefined,
  };

  const [invoice] = await db.select().from(invoicesTable)
    .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
    .where(and(eq(invoicesTable.id, invoiceId), eq(studentsTable.schoolId, schoolId)));
  if (!invoice) { res.status(404).json({ error: "Invoice not found" }); return; }

  const [txn] = await db.insert(mpesaTransactionsTable).values({
    schoolId, invoiceId, phone,
    amount: String(amount), status: "pending",
  }).returning();

  const result = await initiateStkPush(
    phone, amount,
    `INV-${invoiceId}`,
    `School fees payment`,
    config,
  );

  if (!result.success) {
    await db.update(mpesaTransactionsTable)
      .set({ status: "failed", resultDesc: result.error, updatedAt: new Date() })
      .where(eq(mpesaTransactionsTable.id, txn.id));
    res.status(400).json({ error: result.error });
    return;
  }

  await db.update(mpesaTransactionsTable).set({
    checkoutRequestId: result.checkoutRequestId ?? null,
    merchantRequestId: result.merchantRequestId ?? null,
    status: "pending",
    updatedAt: new Date(),
  }).where(eq(mpesaTransactionsTable.id, txn.id));

  await logAction(req, "STK_PUSH", "mpesa_transaction", txn.id, `Phone: ${phone}, Amount: ${amount}`);
  await logActivity(schoolId, "STK_PUSH", `M-Pesa STK push of KES ${amount} sent to ${phone}`);
  res.json({ transactionId: txn.id, checkoutRequestId: result.checkoutRequestId, message: "STK push sent. Please complete payment on your phone." });
});

// M-Pesa callback (no auth — called by Safaricom)
router.post("/mpesa/callback", async (req, res): Promise<void> => {
  const body = req.body as Record<string, unknown>;
  try {
    const stk = (body.Body as Record<string, unknown>)?.stkCallback as Record<string, unknown>;
    const checkoutRequestId = stk?.CheckoutRequestID as string;
    const resultCode = String(stk?.ResultCode ?? "");
    const resultDesc = stk?.ResultDesc as string;

    if (!checkoutRequestId) { res.json({ message: "ok" }); return; }

    const [txn] = await db.select().from(mpesaTransactionsTable)
      .where(eq(mpesaTransactionsTable.checkoutRequestId, checkoutRequestId));

    if (!txn) { res.json({ message: "ok" }); return; }

    if (resultCode === "0") {
      const items = (stk?.CallbackMetadata as Record<string, unknown>)?.Item as Array<Record<string, unknown>> ?? [];
      const getItem = (name: string) => items.find((i) => i.Name === name)?.Value;
      const mpesaReceipt = getItem("MpesaReceiptNumber") as string;
      const amount = Number(getItem("Amount"));

      await db.update(mpesaTransactionsTable).set({
        status: "completed", resultCode, resultDesc, mpesaReceiptNumber: mpesaReceipt, updatedAt: new Date(),
      }).where(eq(mpesaTransactionsTable.id, txn.id));

      // Auto-record payment on the invoice
      if (txn.invoiceId && amount > 0) {
        const [invoice] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, txn.invoiceId));
        if (invoice) {
          await db.insert(paymentsTable).values({
            invoiceId: txn.invoiceId, studentId: invoice.studentId,
            amount: String(amount), transactionId: mpesaReceipt || checkoutRequestId,
            notes: "M-Pesa STK Push",
          });
          const newPaid = Number(invoice.amountPaid) + amount;
          const newStatus = newPaid >= Number(invoice.amount) ? "paid" : newPaid > 0 ? "partial" : "pending";
          await db.update(invoicesTable).set({ amountPaid: String(newPaid), status: newStatus }).where(eq(invoicesTable.id, txn.invoiceId));
        }
      }
    } else {
      await db.update(mpesaTransactionsTable).set({
        status: "failed", resultCode, resultDesc, updatedAt: new Date(),
      }).where(eq(mpesaTransactionsTable.id, txn.id));
    }
  } catch { /* ignore */ }
  res.json({ message: "ok" });
});

// List M-Pesa transactions
router.get("/mpesa/transactions", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const conditions = [eq(mpesaTransactionsTable.schoolId, schoolId)];
  if (req.query.status) conditions.push(eq(mpesaTransactionsTable.status, req.query.status as string));
  if (req.query.invoiceId) conditions.push(eq(mpesaTransactionsTable.invoiceId, parseInt(req.query.invoiceId as string)));
  const txns = await db.select().from(mpesaTransactionsTable)
    .where(and(...conditions))
    .orderBy(mpesaTransactionsTable.createdAt);
  res.json(txns.map((t) => ({ ...t, amount: Number(t.amount) })));
});

export default router;
