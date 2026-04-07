import { Router, type IRouter } from "express";
import { db, timetableTable, staffTable, subjectsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();

router.get("/timetable", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const entries = await db
    .select({
      id: timetableTable.id,
      class: timetableTable.class,
      dayOfWeek: timetableTable.dayOfWeek,
      startTime: timetableTable.startTime,
      endTime: timetableTable.endTime,
      room: timetableTable.room,
      staffId: timetableTable.staffId,
      subjectId: timetableTable.subjectId,
      staffName: staffTable.name,
      subjectName: subjectsTable.name,
    })
    .from(timetableTable)
    .leftJoin(staffTable, eq(timetableTable.staffId, staffTable.id))
    .leftJoin(subjectsTable, eq(timetableTable.subjectId, subjectsTable.id))
    .where(eq(timetableTable.schoolId, schoolId))
    .orderBy(timetableTable.class, timetableTable.dayOfWeek, timetableTable.startTime);
  res.json(entries);
});

router.get("/timetable/class/:class", async (req, res): Promise<void> => {
  const className = req.params.class;
  const session = req.session as Record<string, unknown>;
  const schoolId =
    (session["schoolId"] as number) ||
    (session["staffSchoolId"] as number) ||
    (session["parentSchoolId"] as number) ||
    (session["studentSchoolId"] as number);

  if (!schoolId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const entries = await db
    .select({
      id: timetableTable.id,
      class: timetableTable.class,
      dayOfWeek: timetableTable.dayOfWeek,
      startTime: timetableTable.startTime,
      endTime: timetableTable.endTime,
      room: timetableTable.room,
      staffId: timetableTable.staffId,
      subjectId: timetableTable.subjectId,
      staffName: staffTable.name,
      subjectName: subjectsTable.name,
    })
    .from(timetableTable)
    .leftJoin(staffTable, eq(timetableTable.staffId, staffTable.id))
    .leftJoin(subjectsTable, eq(timetableTable.subjectId, subjectsTable.id))
    .where(and(eq(timetableTable.schoolId, schoolId), eq(timetableTable.class, className)))
    .orderBy(timetableTable.dayOfWeek, timetableTable.startTime);
  res.json(entries);
});

router.post("/timetable", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { class: cls, dayOfWeek, startTime, endTime, room, staffId, subjectId } = req.body;
  if (!cls || !dayOfWeek || !startTime || !endTime) {
    res.status(400).json({ error: "class, dayOfWeek, startTime, endTime are required" });
    return;
  }
  const [entry] = await db.insert(timetableTable).values({
    schoolId, class: cls, dayOfWeek, startTime, endTime,
    room: room || null, staffId: staffId || null, subjectId: subjectId || null,
  }).returning();
  res.status(201).json(entry);
});

router.put("/timetable/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const { class: cls, dayOfWeek, startTime, endTime, room, staffId, subjectId } = req.body;
  const [entry] = await db
    .update(timetableTable)
    .set({
      class: cls, dayOfWeek, startTime, endTime,
      room: room || null, staffId: staffId || null, subjectId: subjectId || null,
      updatedAt: new Date(),
    })
    .where(and(eq(timetableTable.id, id), eq(timetableTable.schoolId, schoolId)))
    .returning();
  if (!entry) { res.status(404).json({ error: "Entry not found" }); return; }
  res.json(entry);
});

router.delete("/timetable/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  await db.delete(timetableTable).where(and(eq(timetableTable.id, id), eq(timetableTable.schoolId, schoolId)));
  res.json({ success: true });
});

export default router;
