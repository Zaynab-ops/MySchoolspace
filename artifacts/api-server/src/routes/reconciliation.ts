import { Router } from "express";
import { db, invoicesTable, paymentsTable, studentsTable, mpesaTransactionsTable } from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";
import { z } from "zod";

const router = Router();

interface MobileMoneyRow {
  receiptNo: string;
  completionDate: string;
  senderName: string;
  details: string;
  paidIn: number;
  provider: "zaad" | "edahab" | "generic";
}

/** Flexible parser that handles Zaad, e-Dahab, M-Pesa, and generic CSV statements */
function parseMobileMoneyCSV(csvText: string): MobileMoneyRow[] {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];

  const headerIdx = lines.findIndex(l => {
    const low = l.toLowerCase();
    return (
      low.includes("receipt") ||
      low.includes("reference") ||
      low.includes("transaction") ||
      (low.includes("amount") && (low.includes("date") || low.includes("sender")))
    );
  });
  const hi = headerIdx >= 0 ? headerIdx : 0;

  const rawHeaders = lines[hi].split(",").map(h => h.trim().replace(/^"|"$/g, "").toLowerCase());
  const idx = (kw: string) => rawHeaders.findIndex(h => h.includes(kw));

  // Detect provider from headers
  const headerStr = rawHeaders.join(",");
  const provider: MobileMoneyRow["provider"] =
    headerStr.includes("zaad") ? "zaad" :
    headerStr.includes("dahab") || headerStr.includes("somtel") ? "edahab" :
    "generic";

  const rows: MobileMoneyRow[] = [];
  for (let i = hi + 1; i < lines.length; i++) {
    const raw = lines[i];
    if (!raw.trim()) continue;
    // Handle quoted commas
    const cols: string[] = [];
    let cur = "", inQ = false;
    for (const ch of raw) {
      if (ch === '"') { inQ = !inQ; continue; }
      if (ch === "," && !inQ) { cols.push(cur.trim()); cur = ""; continue; }
      cur += ch;
    }
    cols.push(cur.trim());
    if (cols.length < 2) continue;

    const get = (...keywords: string[]) => {
      for (const kw of keywords) {
        const j = idx(kw);
        if (j >= 0 && j < cols.length && cols[j]) return cols[j];
      }
      return "";
    };

    const receiptNo = get("receipt", "ref", "transaction id", "transactionid", "id", "reference") || cols[0];
    if (!receiptNo || receiptNo.match(/^-+$|^={2,}$/)) continue;

    const amountRaw = get("paid in", "paidin", "credit", "amount received", "amount", "debit") || "";
    const paidIn = parseFloat(amountRaw.replace(/[$,\s]/g, "")) || 0;
    if (paidIn <= 0) continue;

    const senderName = get("sender", "from", "name", "customer name", "customer") || "";
    const details = get("details", "description", "note", "narration", "remarks") || senderName;
    const completionDate = get("completion", "date", "time", "datetime") || "";

    rows.push({ receiptNo, completionDate, senderName, details, paidIn, provider });
  }
  return rows;
}

/** Normalize Arabic/Somali names for fuzzy matching */
function normalizeName(n: string) {
  return (n ?? "").toLowerCase().replace(/[^a-z\s]/g, "").replace(/\s+/g, " ").trim();
}

/** Check if two names share at least 2 words */
function namesOverlap(a: string, b: string) {
  const wa = normalizeName(a).split(" ").filter(Boolean);
  const wb = normalizeName(b).split(" ").filter(Boolean);
  return wa.filter(w => w.length > 2 && wb.includes(w)).length >= 1;
}

// POST /api/mpesa/reconcile — parse CSV and match against invoices
router.post("/mpesa/reconcile", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const csvText: string = req.body?.csv;
    if (!csvText || typeof csvText !== "string") {
      return res.status(400).json({ error: "csv field required in request body" });
    }
    const rows = parseMobileMoneyCSV(csvText);
    if (rows.length === 0) {
      return res.status(400).json({
        error: "No valid transactions found. Ensure the CSV has a Transaction ID/Reference and Amount column.",
      });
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
        admissionNumber: studentsTable.admissionNumber,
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

    const matched: Array<{ row: MobileMoneyRow; invoice: typeof pendingInvoices[0]; alreadyRecorded: boolean }> = [];
    const unmatched: MobileMoneyRow[] = [];

    for (const row of rows) {
      const alreadyRecorded = existingTxSet.has(row.receiptNo.toLowerCase()) || existingReceiptsSet.has(row.receiptNo.toLowerCase());
      let invoice: typeof pendingInvoices[0] | undefined;

      // 1. Match by admission number in details/senderName
      const admMatch = (row.details + " " + row.senderName).match(/ADM\d+/i);
      if (admMatch) {
        invoice = pendingInvoices.find(inv => inv.admissionNumber?.toUpperCase() === admMatch[0].toUpperCase());
      }

      // 2. Match by phone number (M-Pesa / local format)
      if (!invoice) {
        const phoneMatch = (row.details + " " + row.senderName).match(/(?:\+?252|0)([67]\d{7,8})/);
        const normalized = phoneMatch ? phoneMatch[0].replace(/^0/, "252").replace(/^\+/, "") : null;
        if (normalized) {
          invoice = pendingInvoices.find(inv => {
            const p = (inv.studentPhone ?? "").replace(/\D/g, "");
            return p.length >= 7 && p.endsWith(normalized.slice(-8));
          });
        }
      }

      // 3. Match by sender name vs student name (for Zaad/e-Dahab)
      if (!invoice && row.senderName) {
        invoice = pendingInvoices.find(inv => inv.studentName && namesOverlap(row.senderName, inv.studentName));
      }

      // 4. Match by name in details string
      if (!invoice && row.details) {
        invoice = pendingInvoices.find(inv => inv.studentName && namesOverlap(row.details, inv.studentName));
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
  provider: z.enum(["zaad", "edahab", "generic", "manual"]).default("manual"),
});

router.post("/mpesa/reconcile/apply", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const parsed = applySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
    const { invoiceId, receiptNo, amount, completionDate, provider } = parsed.data;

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

    const providerLabel =
      provider === "zaad" ? "Zaad" :
      provider === "edahab" ? "e-Dahab" :
      provider === "manual" ? "Manual Entry" :
      "Mobile Money";

    const [payment] = await db.insert(paymentsTable).values({
      invoiceId,
      studentId: invoice.studentId,
      amount: amount.toString(),
      transactionId: receiptNo,
      notes: `${providerLabel} reconciliation${completionDate ? ` (${completionDate})` : ""}`,
    }).returning();

    const newPaid = parseFloat(invoice.amountPaid ?? "0") + amount;
    const total = parseFloat(invoice.totalAmount ?? "0");
    const newStatus = newPaid >= total ? "paid" : newPaid > 0 ? "partial" : "pending";
    await db.update(invoicesTable).set({ amountPaid: newPaid.toString(), status: newStatus }).where(eq(invoicesTable.id, invoiceId));
    await logAction(req, "RECONCILE_APPLY", "payment", payment.id, `${providerLabel} Receipt: ${receiptNo}, $${amount}`);
    res.json({ success: true, payment, newStatus });
  } catch (e: any) {
    res.status(500).json({ error: "Failed to apply payment", detail: e.message });
  }
});

// POST /api/mpesa/reconcile/manual — manually record a single payment
const manualSchema = z.object({
  invoiceId: z.number(),
  receiptNo: z.string().min(1),
  amount: z.number().positive(),
  provider: z.enum(["zaad", "edahab", "generic"]),
  senderName: z.string().optional(),
  date: z.string().optional(),
});

router.post("/mpesa/reconcile/manual", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const parsed = manualSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid request", details: parsed.error.flatten() });
    const { invoiceId, receiptNo, amount, provider, senderName, date } = parsed.data;

    const [existing] = await db
      .select({ id: paymentsTable.id })
      .from(paymentsTable)
      .innerJoin(studentsTable, eq(paymentsTable.studentId, studentsTable.id))
      .where(and(eq(studentsTable.schoolId, schoolId), eq(paymentsTable.transactionId, receiptNo)));
    if (existing) return res.status(409).json({ error: "This reference number has already been recorded." });

    const [invoice] = await db
      .select()
      .from(invoicesTable)
      .where(and(eq(invoicesTable.id, invoiceId), eq(invoicesTable.schoolId, schoolId)));
    if (!invoice) return res.status(404).json({ error: "Invoice not found" });

    const providerLabel = provider === "zaad" ? "Zaad" : provider === "edahab" ? "e-Dahab" : "Mobile Money";

    const [payment] = await db.insert(paymentsTable).values({
      invoiceId,
      studentId: invoice.studentId,
      amount: amount.toString(),
      transactionId: receiptNo,
      notes: `${providerLabel} — ${senderName ?? ""}${date ? ` (${date})` : ""}`.trim(),
    }).returning();

    const newPaid = parseFloat(invoice.amountPaid ?? "0") + amount;
    const total = parseFloat(invoice.totalAmount ?? "0");
    const newStatus = newPaid >= total ? "paid" : newPaid > 0 ? "partial" : "pending";
    await db.update(invoicesTable).set({ amountPaid: newPaid.toString(), status: newStatus }).where(eq(invoicesTable.id, invoiceId));
    await logAction(req, "MANUAL_PAYMENT_ENTRY", "payment", payment.id, `${providerLabel} Ref: ${receiptNo}, $${amount}`);
    res.json({ success: true, payment, newStatus });
  } catch (e: any) {
    res.status(500).json({ error: "Failed to record payment", detail: e.message });
  }
});

export default router;
