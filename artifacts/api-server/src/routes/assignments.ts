import { Router, type IRouter } from "express";
import { db, assignmentsTable, staffTable, subjectsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();

function getSchoolIdFromSession(req: Parameters<typeof requireAuth>[0]): number | null {
  const session = req.session as Record<string, unknown>;
  return (
    (session["schoolId"] as number) ||
    (session["staffSchoolId"] as number) ||
    (session["parentSchoolId"] as number) ||
    (session["studentSchoolId"] as number) ||
    null
  );
}

router.get("/assignments", async (req, res): Promise<void> => {
  const schoolId = getSchoolIdFromSession(req);
  if (!schoolId) { res.status(401).json({ error: "Not authenticated" }); return; }
  const { class: cls } = req.query;

  let query = db
    .select({
      id: assignmentsTable.id,
      class: assignmentsTable.class,
      title: assignmentsTable.title,
      description: assignmentsTable.description,
      dueDate: assignmentsTable.dueDate,
      status: assignmentsTable.status,
      staffId: assignmentsTable.staffId,
      subjectId: assignmentsTable.subjectId,
      staffName: staffTable.name,
      subjectName: subjectsTable.name,
      createdAt: assignmentsTable.createdAt,
    })
    .from(assignmentsTable)
    .leftJoin(staffTable, eq(assignmentsTable.staffId, staffTable.id))
    .leftJoin(subjectsTable, eq(assignmentsTable.subjectId, subjectsTable.id))
    .where(
      cls
        ? and(eq(assignmentsTable.schoolId, schoolId), eq(assignmentsTable.class, cls as string))
        : eq(assignmentsTable.schoolId, schoolId)
    )
    .orderBy(desc(assignmentsTable.createdAt));

  const assignments = await query;
  res.json(assignments);
});

router.post("/assignments", async (req, res): Promise<void> => {
  const session = req.session as Record<string, unknown>;
  const staffId = session["staffId"] as number | undefined;
  const schoolId = (session["staffSchoolId"] as number) || (session["schoolId"] as number);
  if (!staffId || !schoolId) {
    res.status(401).json({ error: "Not authenticated as staff" });
    return;
  }
  const { class: cls, title, description, dueDate, subjectId } = req.body;
  if (!cls || !title) {
    res.status(400).json({ error: "class and title are required" });
    return;
  }
  const [assignment] = await db.insert(assignmentsTable).values({
    schoolId, staffId, class: cls, title,
    description: description || null,
    dueDate: dueDate || null,
    subjectId: subjectId || null,
  }).returning();
  res.status(201).json(assignment);
});

router.put("/assignments/:id", async (req, res): Promise<void> => {
  const session = req.session as Record<string, unknown>;
  const staffId = session["staffId"] as number | undefined;
  const schoolId = (session["staffSchoolId"] as number) || (session["schoolId"] as number);
  if (!staffId || !schoolId) {
    res.status(401).json({ error: "Not authenticated as staff" });
    return;
  }
  const id = parseInt(req.params.id);
  const { title, description, dueDate, status } = req.body;
  const [assignment] = await db
    .update(assignmentsTable)
    .set({ title, description, dueDate, status, updatedAt: new Date() })
    .where(and(eq(assignmentsTable.id, id), eq(assignmentsTable.schoolId, schoolId)))
    .returning();
  if (!assignment) { res.status(404).json({ error: "Not found" }); return; }
  res.json(assignment);
});

router.delete("/assignments/:id", async (req, res): Promise<void> => {
  const session = req.session as Record<string, unknown>;
  const staffId = session["staffId"] as number | undefined;
  const schoolId = (session["staffSchoolId"] as number) || (session["schoolId"] as number);
  if (!staffId || !schoolId) {
    res.status(401).json({ error: "Not authenticated as staff" });
    return;
  }
  const id = parseInt(req.params.id);
  await db.delete(assignmentsTable).where(and(eq(assignmentsTable.id, id), eq(assignmentsTable.schoolId, schoolId)));
  res.json({ success: true });
});

export default router;
