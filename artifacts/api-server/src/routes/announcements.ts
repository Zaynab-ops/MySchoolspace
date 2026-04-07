import { Router, type IRouter } from "express";
import { db, announcementsTable } from "@workspace/db";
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

router.get("/announcements", async (req, res): Promise<void> => {
  const schoolId = getSchoolIdFromSession(req);
  if (!schoolId) { res.status(401).json({ error: "Not authenticated" }); return; }
  const announcements = await db
    .select()
    .from(announcementsTable)
    .where(eq(announcementsTable.schoolId, schoolId))
    .orderBy(desc(announcementsTable.isPinned), desc(announcementsTable.createdAt));
  res.json(announcements);
});

router.post("/announcements", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { title, body, authorName, authorRole, targetAudience, isPinned } = req.body;
  if (!title || !body || !authorName || !authorRole) {
    res.status(400).json({ error: "title, body, authorName, authorRole are required" });
    return;
  }
  const [announcement] = await db.insert(announcementsTable).values({
    schoolId, title, body, authorName, authorRole,
    targetAudience: targetAudience || "all",
    isPinned: isPinned ? 1 : 0,
  }).returning();
  res.status(201).json(announcement);
});

router.put("/announcements/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const { title, body, targetAudience, isPinned } = req.body;
  const [announcement] = await db
    .update(announcementsTable)
    .set({ title, body, targetAudience, isPinned: isPinned ? 1 : 0, updatedAt: new Date() })
    .where(and(eq(announcementsTable.id, id), eq(announcementsTable.schoolId, schoolId)))
    .returning();
  if (!announcement) { res.status(404).json({ error: "Not found" }); return; }
  res.json(announcement);
});

router.delete("/announcements/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  await db.delete(announcementsTable).where(and(eq(announcementsTable.id, id), eq(announcementsTable.schoolId, schoolId)));
  res.json({ success: true });
});

export default router;
