import { Router, type IRouter } from "express";
import { db, subjectsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();

router.get("/subjects", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const conditions = [eq(subjectsTable.schoolId, schoolId)];
  if (req.query.class) conditions.push(eq(subjectsTable.class, req.query.class as string));
  const subjects = await db.select().from(subjectsTable).where(and(...conditions)).orderBy(subjectsTable.name);
  res.json(subjects);
});

router.post("/subjects", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { name, code, class: cls, category } = req.body;
  if (!name) { res.status(400).json({ error: "Subject name is required" }); return; }
  const [subject] = await db.insert(subjectsTable).values({ schoolId, name, code: code ?? null, class: cls ?? null, category: category ?? null }).returning();
  res.status(201).json(subject);
});

router.patch("/subjects/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const { name, code, class: cls, category } = req.body;
  const [subject] = await db.update(subjectsTable)
    .set({ name, code, class: cls, category: category ?? null })
    .where(and(eq(subjectsTable.id, id), eq(subjectsTable.schoolId, schoolId)))
    .returning();
  if (!subject) { res.status(404).json({ error: "Subject not found" }); return; }
  res.json(subject);
});

router.delete("/subjects/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [subject] = await db.delete(subjectsTable)
    .where(and(eq(subjectsTable.id, id), eq(subjectsTable.schoolId, schoolId)))
    .returning();
  if (!subject) { res.status(404).json({ error: "Subject not found" }); return; }
  res.sendStatus(204);
});

export default router;
