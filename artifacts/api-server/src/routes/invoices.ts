import { Router, type IRouter } from "express";
import { db, invoicesTable, studentsTable, feeStructuresTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  GetInvoiceParams,
  ListInvoicesQueryParams,
} from "@workspace/api-zod";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();


function buildInvoiceSelect() {
  return db
    .select({
      id: invoicesTable.id,
      studentId: invoicesTable.studentId,
      feeStructureId: invoicesTable.feeStructureId,
      amount: invoicesTable.amount,
      amountPaid: invoicesTable.amountPaid,
      status: invoicesTable.status,
      createdAt: invoicesTable.createdAt,
      studentName: studentsTable.name,
      admissionNumber: studentsTable.admissionNumber,
      class: studentsTable.class,
      parentPhone: studentsTable.parentPhone,
      feeStructureName: feeStructuresTable.name,
      dueDate: feeStructuresTable.dueDate,
    })
    .from(invoicesTable)
    .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
    .innerJoin(feeStructuresTable, eq(invoicesTable.feeStructureId, feeStructuresTable.id));
}

function formatInvoice(row: Record<string, unknown>) {
  return {
    ...row,
    amount: Number(row.amount),
    amountPaid: Number(row.amountPaid),
  };
}

router.get("/invoices", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = ListInvoicesQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [eq(studentsTable.schoolId, schoolId)];
  if (params.data.studentId) {
    conditions.push(eq(invoicesTable.studentId, params.data.studentId));
  }
  if (params.data.feeStructureId) {
    conditions.push(eq(invoicesTable.feeStructureId, params.data.feeStructureId));
  }
  if (params.data.status) {
    conditions.push(eq(invoicesTable.status, params.data.status));
  }

  const invoices = await buildInvoiceSelect().where(and(...conditions)).orderBy(invoicesTable.createdAt);
  res.json(invoices.map(formatInvoice));
});

router.get("/invoices/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = GetInvoiceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [invoice] = await buildInvoiceSelect().where(
    and(eq(invoicesTable.id, params.data.id), eq(studentsTable.schoolId, schoolId))
  );
  if (!invoice) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }

  res.json(formatInvoice(invoice as Record<string, unknown>));
});

export default router;
