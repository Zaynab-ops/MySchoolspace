import { Router, type IRouter } from "express";
import { db, auditLogsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/audit-logs", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const limit = Math.min(parseInt(req.query.limit as string) || 100, 500);
  const conditions = [eq(auditLogsTable.schoolId, schoolId)];
  if (req.query.entity) conditions.push(eq(auditLogsTable.entity, req.query.entity as string));
  if (req.query.action) conditions.push(eq(auditLogsTable.action, req.query.action as string));
  const logs = await db.select().from(auditLogsTable)
    .where(and(...conditions))
    .orderBy(desc(auditLogsTable.createdAt))
    .limit(limit);
  res.json(logs);
});

export default router;
