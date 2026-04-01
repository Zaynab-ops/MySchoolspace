import { Router, type IRouter } from "express";
import { db, invoicesTable, studentsTable, feeStructuresTable } from "@workspace/db";
import { eq, and, ne } from "drizzle-orm";
import { SendSmsRemindersBody } from "@workspace/api-zod";
import { sendSms } from "../lib/sms.js";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();

router.use(requireAuth);

router.post("/sms/send-reminders", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const parsed = SendSmsRemindersBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [feeStructure] = await db
    .select()
    .from(feeStructuresTable)
    .where(and(eq(feeStructuresTable.id, parsed.data.feeStructureId), eq(feeStructuresTable.schoolId, schoolId)));

  if (!feeStructure) {
    res.status(400).json({ error: "Fee structure not found" });
    return;
  }

  const pendingInvoices = await db
    .select({
      invoiceId: invoicesTable.id,
      studentName: studentsTable.name,
      parentPhone: studentsTable.parentPhone,
      amount: invoicesTable.amount,
      amountPaid: invoicesTable.amountPaid,
      status: invoicesTable.status,
    })
    .from(invoicesTable)
    .innerJoin(studentsTable, and(eq(invoicesTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)))
    .where(
      and(
        eq(invoicesTable.feeStructureId, parsed.data.feeStructureId),
        ne(invoicesTable.status, "paid")
      )
    );

  let sent = 0;
  let failed = 0;

  for (const invoice of pendingInvoices) {
    const balance = Number(invoice.amount) - Number(invoice.amountPaid);
    const message = `Dear Parent of ${invoice.studentName}, your ${feeStructure.name} fee balance is KES ${balance.toLocaleString()}. Please pay by ${new Date(feeStructure.dueDate).toLocaleDateString()}. Thank you.`;
    const result = await sendSms(invoice.parentPhone, message);
    if (result.success) {
      sent++;
    } else {
      failed++;
    }
  }

  res.json({
    sent,
    failed,
    total: pendingInvoices.length,
    message: `SMS reminders sent to ${sent} out of ${pendingInvoices.length} parents.`,
  });
});

export default router;
