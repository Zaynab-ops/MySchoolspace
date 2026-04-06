import { Router, type IRouter } from "express";
import { db, academicYearsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";

const router: IRouter = Router();

router.get("/academic-years", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const years = await db.select().from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(academicYearsTable.year);
  res.json(years);
});

router.post("/academic-years", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { year, term, isCurrent, startDate, endDate } = req.body;
  if (!year || !term) { res.status(400).json({ error: "Year and term are required" }); return; }

  if (isCurrent === 1) {
    await db.update(academicYearsTable)
      .set({ isCurrent: 0 })
      .where(eq(academicYearsTable.schoolId, schoolId));
  }

  const [ay] = await db.insert(academicYearsTable).values({
    schoolId, year, term, isCurrent: isCurrent ?? 0,
    startDate: startDate ? new Date(startDate) : null,
    endDate: endDate ? new Date(endDate) : null,
  }).returning();
  await logAction(req, "CREATE", "academic_year", ay.id, `${year} ${term}`);
  res.status(201).json(ay);
});

router.patch("/academic-years/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const { year, term, isCurrent, startDate, endDate } = req.body;

  if (isCurrent === 1) {
    await db.update(academicYearsTable)
      .set({ isCurrent: 0 })
      .where(eq(academicYearsTable.schoolId, schoolId));
  }

  const [ay] = await db.update(academicYearsTable)
    .set({
      year, term, isCurrent,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    })
    .where(and(eq(academicYearsTable.id, id), eq(academicYearsTable.schoolId, schoolId)))
    .returning();
  if (!ay) { res.status(404).json({ error: "Academic year not found" }); return; }
  res.json(ay);
});

router.delete("/academic-years/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [ay] = await db.delete(academicYearsTable)
    .where(and(eq(academicYearsTable.id, id), eq(academicYearsTable.schoolId, schoolId)))
    .returning();
  if (!ay) { res.status(404).json({ error: "Not found" }); return; }
  res.sendStatus(204);
});

export default router;
