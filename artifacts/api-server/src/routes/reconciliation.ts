import { Router } from "express";
import { db, invoicesTable, paymentsTable, studentsTable, mpesaTransactionsTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";
import { z } from "zod";

const router = Router();

interface MpesaRow {
  receiptNo: string;
  completionDate: string;
  details: string;
  transactionStatus: string;
  paidIn: number;
}

function parseMpesaCsv(csvText: string): MpesaRow[] {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];
  const headerIdx = lines.findIndex(l =>
    l.toLowerCase().includes("receipt") || (l.toLowerCase().includes("paid") && l.toLowerCase().includes("date"))
  );
  const hi = headerIdx >= 0 ? headerIdx : 0;
  const rawHeaders = lines[hi].split(",").map(h => h.trim().replace(/^"|"$/g, "").toLowerCase());
  const idx = (kw: string) => rawHeaders.findIndex(h => h.includes(kw));
  const rows: MpesaRow[] = [];
  for (let i = hi + 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map(c => c.trim().replace(/^"|"$/g, ""));
    if (cols.length < 3) continue;
    const get = (keyword: string) => { const j = idx(keyword); return j >= 0 ? (cols[j] ?? "") : ""; };
    const paidIn = parseFloat((get("paid") || get("credit") || get("amount")).replace(/,/g, "")) || 0;
    if (paidIn <= 0) continue;
    const receiptNo = get("receipt") || get("ref") || get("transaction");
    if (!receiptNo) continue;
    rows.push({
      receiptNo,
      completionDate: get("completion") || get("date") || get("time") || "",
      details: get("details") || get("description") || cols[1] || "",
      transactionStatus: get("status") || "Completed",
      paidIn,
    });
  }
  return rows;
}

// POST /api/mpesa/reconcile — parse CSV and match against invoices
router.post("/mpesa/reconcile", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const csvText: string = req.body?.csv;
    if (!csvText || typeof csvText !== "string") {
      return res.status(400).json({ error: "csv field required in request body" });
    }
    const rows = parseMpesaCsv(csvText);
    if (rows.length === 0) {
      return res.status(400).json({ error: "No valid M-Pesa transactions found. Ensure the CSV has a Receipt No and Paid In column." });
    }

    const pendingInvoices = await db
      .select({
        id: invoicesTable.id,
        studentId: invoicesTable.studentId,
        totalAmount: invoicesTable.totalAmount,
        amountPaid: invoicesTable.amountPaid,
        status: invoicesTable.status,
        studentName: studentsTable.name,
        studentPhone: studentsTable.parentPhone,
      })
      .from(invoicesTable)
      .leftJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
      .where(and(eq(invoicesTable.schoolId, schoolId), inArray(invoicesTable.status, ["pending", "partial"])));

    const existingPayments = await db
      .select({ txRef: paymentsTable.transactionId })
      .from(paymentsTable)
      .innerJoin(studentsTable, eq(paymentsTable.studentId, studentsTable.id))
      .where(eq(studentsTable.schoolId, schoolId));
    const existingTxSet = new Set(existingPayments.map(p => (p.txRef ?? "").toLowerCase()));

    const existingMpesa = await db
      .select({ receipt: mpesaTransactionsTable.mpesaReceiptNumber })
      .from(mpesaTransactionsTable)
      .where(eq(mpesaTransactionsTable.schoolId, schoolId));
    const existingReceiptsSet = new Set(existingMpesa.map(m => (m.receipt ?? "").toLowerCase()));

    const matched: Array<{ row: MpesaRow; invoice: typeof pendingInvoices[0]; alreadyRecorded: boolean }> = [];
    const unmatched: MpesaRow[] = [];

    for (const row of rows) {
      const alreadyRecorded = existingTxSet.has(row.receiptNo.toLowerCase()) || existingReceiptsSet.has(row.receiptNo.toLowerCase());
      const phoneMatch = row.details.match(/(?:254|0)([17]\d{8})/);
      const normalizedPhone = phoneMatch ? phoneMatch[0].replace(/^0/, "254") : null;
      let invoice: typeof pendingInvoices[0] | undefined;
      if (normalizedPhone) {
        invoice = pendingInvoices.find(inv => {
          const p = (inv.studentPhone ?? "").replace(/\D/g, "");
          return p.length >= 9 && p.endsWith(normalizedPhone.replace(/\D/g, "").slice(-9));
        });
      }
      if (invoice) {
        matched.push({ row, invoice, alreadyRecorded });
      } else {
        unmatched.push(row);
      }
    }

    res.json({ matched, unmatched, total: rows.length });
  } catch (e: any) {
    console.error("Reconcile error:", e);
    res.status(500).json({ error: "Reconciliation failed", detail: e.message });
  }
});

// POST /api/mpesa/reconcile/apply — record a matched transaction
const applySchema = z.object({
  invoiceId: z.number(),
  receiptNo: z.string().min(1),
  amount: z.number().positive(),
  completionDate: z.string().optional(),
});

router.post("/mpesa/reconcile/apply", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const parsed = applySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
    const { invoiceId, receiptNo, amount, completionDate } = parsed.data;

    const [existing] = await db
      .select({ id: paymentsTable.id })
      .from(paymentsTable)
      .innerJoin(studentsTable, eq(paymentsTable.studentId, studentsTable.id))
      .where(and(eq(studentsTable.schoolId, schoolId), eq(paymentsTable.transactionId, receiptNo)));
    if (existing) return res.status(409).json({ error: "This receipt has already been recorded." });

    const [invoice] = await db
      .select()
      .from(invoicesTable)
      .where(and(eq(invoicesTable.id, invoiceId), eq(invoicesTable.schoolId, schoolId)));
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });

    const [payment] = await db.insert(paymentsTable).values({
      invoiceId,
      studentId: invoice.studentId,
      amount: amount.toString(),
      transactionId: receiptNo,
      notes: `M-Pesa reconciliation${completionDate ? ` (${completionDate})` : ""}`,
    }).returning();

    const newPaid = parseFloat(invoice.amountPaid ?? "0") + amount;
    const total = parseFloat(invoice.totalAmount ?? "0");
    const newStatus = newPaid >= total ? "paid" : newPaid > 0 ? "partial" : "pending";
    await db.update(invoicesTable).set({ amountPaid: newPaid.toString(), status: newStatus }).where(eq(invoicesTable.id, invoiceId));
    await logAction(req, "MPESA_RECONCILE_APPLY", "payment", payment.id, `Receipt: ${receiptNo}, KES ${amount}`);
    res.json({ success: true, payment, newStatus });
  } catch (e: any) {
    res.status(500).json({ error: "Failed to apply payment", detail: e.message });
  }
});

export default router;
