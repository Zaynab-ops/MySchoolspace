import { Router, type IRouter } from "express";
import { db, feeStructuresTable, invoicesTable, studentsTable } from "@workspace/db";
import { eq, count, and } from "drizzle-orm";
import {
  CreateFeeStructureBody,
  GetFeeStructureParams,
  DeleteFeeStructureParams,
} from "@workspace/api-zod";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();


router.get("/fee-structures", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const structures = await db
    .select()
    .from(feeStructuresTable)
    .where(eq(feeStructuresTable.schoolId, schoolId))
    .orderBy(feeStructuresTable.createdAt);

  const invoiceCounts = await db
    .select({ feeStructureId: invoicesTable.feeStructureId, count: count() })
    .from(invoicesTable)
    .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
    .where(eq(studentsTable.schoolId, schoolId))
    .groupBy(invoicesTable.feeStructureId);

  const countMap = new Map(invoiceCounts.map((r) => [r.feeStructureId, Number(r.count)]));
  const result = structures.map((s) => ({
    ...s,
    amount: Number(s.amount),
    invoiceCount: countMap.get(s.id) ?? 0,
  }));
  res.json(result);
});

router.post("/fee-structures", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const parsed = CreateFeeStructureBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [feeStructure] = await db
    .insert(feeStructuresTable)
    .values({
      schoolId,
      name: parsed.data.name,
      amount: String(parsed.data.amount),
      dueDate: new Date(parsed.data.dueDate),
      description: parsed.data.description ?? null,
    })
    .returning();

  const students = await db.select().from(studentsTable).where(eq(studentsTable.schoolId, schoolId));
  if (students.length > 0) {
    await db.insert(invoicesTable).values(
      students.map((s) => ({
        studentId: s.id,
        feeStructureId: feeStructure.id,
        amount: String(parsed.data.amount),
        amountPaid: "0",
        status: "pending",
      }))
    );
  }

  res.status(201).json({
    ...feeStructure,
    amount: Number(feeStructure.amount),
    invoiceCount: students.length,
  });
});

router.get("/fee-structures/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = GetFeeStructureParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [structure] = await db
    .select()
    .from(feeStructuresTable)
    .where(and(eq(feeStructuresTable.id, params.data.id), eq(feeStructuresTable.schoolId, schoolId)));

  if (!structure) {
    res.status(404).json({ error: "Fee structure not found" });
    return;
  }

  const [{ invoiceCount }] = await db
    .select({ invoiceCount: count() })
    .from(invoicesTable)
    .where(eq(invoicesTable.feeStructureId, params.data.id));

  res.json({ ...structure, amount: Number(structure.amount), invoiceCount: Number(invoiceCount) });
});

router.delete("/fee-structures/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = DeleteFeeStructureParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [structure] = await db
    .delete(feeStructuresTable)
    .where(and(eq(feeStructuresTable.id, params.data.id), eq(feeStructuresTable.schoolId, schoolId)))
    .returning();

  if (!structure) {
    res.status(404).json({ error: "Fee structure not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
