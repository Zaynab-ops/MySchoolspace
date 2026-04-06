import { Router, type IRouter } from "express";
import { db, invoicesTable, studentsTable, feeStructuresTable, smsLogsTable } from "@workspace/db";
import { eq, and, ne, desc } from "drizzle-orm";
import { sendSms } from "../lib/sms.js";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";
import { logActivity } from "../lib/activity.js";

const router: IRouter = Router();

async function logSms(schoolId: number, channel: string, message: string, total: number, sent: number, failed: number, triggeredBy: string) {
  await db.insert(smsLogsTable).values({ schoolId, channel, message, recipients: total, sent, failed, triggeredBy });
}

router.post("/sms/send-reminders", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { feeStructureId, channel = "sms", dueDate } = req.body;
  if (!feeStructureId) { res.status(400).json({ error: "feeStructureId is required" }); return; }

  const [feeStructure] = await db.select().from(feeStructuresTable)
    .where(and(eq(feeStructuresTable.id, feeStructureId), eq(feeStructuresTable.schoolId, schoolId)));
  if (!feeStructure) { res.status(400).json({ error: "Fee structure not found" }); return; }

  const pendingInvoices = await db.select({
    invoiceId: invoicesTable.id,
    studentName: studentsTable.name,
    parentPhone: studentsTable.parentPhone,
    amount: invoicesTable.amount,
    amountPaid: invoicesTable.amountPaid,
  })
  .from(invoicesTable)
  .innerJoin(studentsTable, and(eq(invoicesTable.studentId, studentsTable.id), eq(studentsTable.schoolId, schoolId)))
  .where(and(eq(invoicesTable.feeStructureId, feeStructureId), ne(invoicesTable.status, "paid")));

  // Use the provided override date, or fall back to the fee structure's due date
  const effectiveDueDate = dueDate
    ? new Date(dueDate).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" })
    : new Date(feeStructure.dueDate).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" });

  let sent = 0, failed = 0;
  const messageTemplate = `Dear Parent, your child's ${feeStructure.name} fee balance is KES {balance}. Please pay by ${effectiveDueDate}. Thank you.`;

  for (const invoice of pendingInvoices) {
    const balance = Number(invoice.amount) - Number(invoice.amountPaid);
    const message = messageTemplate.replace("{balance}", balance.toLocaleString());
    const result = await sendSms(invoice.parentPhone, message);
    if (result.success) sent++; else failed++;
  }

  await logSms(schoolId, channel, messageTemplate, pendingInvoices.length, sent, failed, `fee_structure:${feeStructureId}`);
  await logAction(req, "SEND_REMINDERS", "sms", feeStructureId, `Sent ${sent}/${pendingInvoices.length}`);
  await logActivity(schoolId, "SMS_SENT", `SMS reminders sent to ${sent} of ${pendingInvoices.length} parents`);
  res.json({ sent, failed, total: pendingInvoices.length, message: `SMS reminders sent to ${sent} out of ${pendingInvoices.length} parents.` });
});

router.post("/sms/bulk", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { message, class: targetClass, channel = "sms" } = req.body;
  if (!message) { res.status(400).json({ error: "Message is required" }); return; }

  const conditions = [eq(studentsTable.schoolId, schoolId)];
  if (targetClass) conditions.push(eq(studentsTable.class, targetClass));

  const students = await db.select({ name: studentsTable.name, parentPhone: studentsTable.parentPhone })
    .from(studentsTable).where(and(...conditions));

  let sent = 0, failed = 0;
  for (const student of students) {
    const personalised = message.replace("{student}", student.name);
    const result = await sendSms(student.parentPhone, personalised);
    if (result.success) sent++; else failed++;
  }

  await logSms(schoolId, channel, message, students.length, sent, failed, `bulk:${targetClass ?? "all"}`);
  await logAction(req, "BULK_SMS", "sms", undefined, `Sent to ${targetClass ?? "all"}: ${sent}/${students.length}`);
  await logActivity(schoolId, "SMS_SENT", `Bulk SMS sent to ${sent} of ${students.length} parents${targetClass ? ` (${targetClass})` : ""}`);
  res.json({ sent, failed, total: students.length, message: `Bulk ${channel.toUpperCase()} sent to ${sent} of ${students.length} parents.` });
});

router.get("/sms/logs", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const logs = await db.select().from(smsLogsTable)
    .where(eq(smsLogsTable.schoolId, schoolId))
    .orderBy(desc(smsLogsTable.createdAt))
    .limit(100);
  res.json(logs);
});

export default router;
