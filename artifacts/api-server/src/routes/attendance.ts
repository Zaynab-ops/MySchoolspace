import { Router, type IRouter } from "express";
import { db, attendanceTable, studentsTable, staffTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { z } from "zod/v4";

const router: IRouter = Router();

// Session helpers
function getStaffSession(req: any): { staffId: number; schoolId: number } | null {
  const session = req.session as Record<string, unknown>;
  const staffId = session["staffId"] as number | undefined;
  const schoolId = session["staffSchoolId"] as number | undefined;
  if (!staffId || !schoolId) return null;
  return { staffId, schoolId };
}

function requireStaffOrAdmin(req: any, res: any, next: any): void {
  const session = req.session as Record<string, unknown>;
  if (session["staffId"] || session["adminId"]) return next();
  res.status(401).json({ error: "Not authenticated" });
}

function getSchoolIdFromSession(req: any): number | null {
  const session = req.session as Record<string, unknown>;
  if (session["adminId"]) return (session["schoolId"] as number) ?? null;
  if (session["staffId"]) return (session["staffSchoolId"] as number) ?? null;
  return null;
}

// ── GET /attendance — list attendance for a date and/or class ──
router.get("/attendance", requireStaffOrAdmin, async (req, res): Promise<void> => {
  const schoolId = getSchoolIdFromSession(req);
  if (!schoolId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const { date, class: cls } = req.query as { date?: string; class?: string };
  const targetDate = date ?? new Date().toISOString().split("T")[0];

  const rows = await db
    .select({
      id: attendanceTable.id,
      studentId: attendanceTable.studentId,
      studentName: studentsTable.name,
      class: studentsTable.class,
      stream: studentsTable.stream,
      admissionNumber: studentsTable.admissionNumber,
      date: attendanceTable.date,
      status: attendanceTable.status,
      notes: attendanceTable.notes,
      markedBy: attendanceTable.markedBy,
    })
    .from(attendanceTable)
    .innerJoin(studentsTable, eq(studentsTable.id, attendanceTable.studentId))
    .where(
      and(
        eq(attendanceTable.schoolId, schoolId),
        eq(attendanceTable.date, targetDate),
        cls ? eq(studentsTable.class, cls) : undefined,
      )
    )
    .orderBy(studentsTable.class, studentsTable.name);

  res.json(rows);
});

// ── GET /attendance/classes — list distinct classes with today's attendance status ──
router.get("/attendance/classes", requireStaffOrAdmin, async (req, res): Promise<void> => {
  const schoolId = getSchoolIdFromSession(req);
  if (!schoolId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const today = new Date().toISOString().split("T")[0];
  const rows = await db
    .select({
      class: studentsTable.class,
      totalStudents: sql<number>`COUNT(DISTINCT ${studentsTable.id})`,
      markedToday: sql<number>`COUNT(DISTINCT CASE WHEN ${attendanceTable.date} = ${today} THEN ${attendanceTable.studentId} END)`,
    })
    .from(studentsTable)
    .leftJoin(
      attendanceTable,
      and(eq(attendanceTable.studentId, studentsTable.id), eq(attendanceTable.date, today))
    )
    .where(eq(studentsTable.schoolId, schoolId))
    .groupBy(studentsTable.class)
    .orderBy(studentsTable.class);

  res.json(rows);
});

// ── GET /attendance/students-for-class — get students list with today's status ──
router.get("/attendance/students-for-class", requireStaffOrAdmin, async (req, res): Promise<void> => {
  const schoolId = getSchoolIdFromSession(req);
  if (!schoolId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const { class: cls, date } = req.query as { class?: string; date?: string };
  const targetDate = date ?? new Date().toISOString().split("T")[0];
  if (!cls) { res.status(400).json({ error: "class is required" }); return; }

  const students = await db
    .select({
      id: studentsTable.id,
      name: studentsTable.name,
      admissionNumber: studentsTable.admissionNumber,
      class: studentsTable.class,
      stream: studentsTable.stream,
    })
    .from(studentsTable)
    .where(and(eq(studentsTable.schoolId, schoolId), eq(studentsTable.class, cls)))
    .orderBy(studentsTable.name);

  // Get existing attendance for these students on targetDate
  const existing = await db
    .select()
    .from(attendanceTable)
    .where(
      and(eq(attendanceTable.schoolId, schoolId), eq(attendanceTable.date, targetDate))
    );

  const existingMap = new Map(existing.map((e) => [e.studentId, e]));

  const result = students.map((s) => {
    const att = existingMap.get(s.id);
    return { ...s, status: att?.status ?? "present", notes: att?.notes ?? "", marked: !!att };
  });

  res.json(result);
});

// ── POST /attendance/mark — teacher submits attendance for a class ──
const markSchema = z.object({
  class: z.string(),
  date: z.string().optional(),
  records: z.array(z.object({
    studentId: z.number(),
    status: z.enum(["present", "absent", "late", "excused"]),
    notes: z.string().optional(),
  })),
});

router.post("/attendance/mark", requireStaffOrAdmin, async (req, res): Promise<void> => {
  const schoolId = getSchoolIdFromSession(req);
  if (!schoolId) { res.status(401).json({ error: "Not authenticated" }); return; }

  const staffSession = getStaffSession(req);
  const session = req.session as Record<string, unknown>;
  const markedBy = staffSession?.staffId ?? null;

  const parsed = markSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: z.prettifyError(parsed.error) }); return; }

  const { records, date } = parsed.data;
  const targetDate = date ?? new Date().toISOString().split("T")[0];

  // Upsert each student's attendance
  for (const rec of records) {
    await db
      .insert(attendanceTable)
      .values({
        schoolId,
        studentId: rec.studentId,
        date: targetDate,
        status: rec.status,
        markedBy,
        notes: rec.notes ?? null,
      })
      .onConflictDoUpdate({
        target: [attendanceTable.schoolId, attendanceTable.studentId, attendanceTable.date],
        set: { status: rec.status, notes: rec.notes ?? null, markedBy },
      });
  }

  res.json({ success: true, count: records.length, date: targetDate });
});

// ── GET /attendance/summary — weekly summary for admin view ──
router.get("/attendance/summary", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { days = "7" } = req.query as { days?: string };
  const dayCount = Math.min(parseInt(days), 30);

  const rows = await db.execute(sql`
    SELECT
      a.date,
      COUNT(*) as total,
      SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
      SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
      SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late,
      SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as excused
    FROM attendance a
    WHERE a.school_id = ${schoolId}
      AND a.date >= CURRENT_DATE - INTERVAL '${sql.raw(String(dayCount))} days'
    GROUP BY a.date
    ORDER BY a.date DESC
  `);

  res.json(rows.rows);
});

// ── GET /attendance/today — today's summary (for admin dashboard card) ──
router.get("/attendance/today", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const today = new Date().toISOString().split("T")[0];

  const todayResult = await db.execute(sql`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
      SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
      SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late,
      SUM(CASE WHEN a.status = 'excused' THEN 1 ELSE 0 END) as excused
    FROM attendance a
    WHERE a.school_id = ${schoolId}
      AND a.date = ${today}
  `);
  const row = (todayResult.rows ?? todayResult)[0] as any;

  // Get total student count for percentage
  const [{ count: totalStudents }] = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId));

  res.json({
    date: today,
    total: Number(row?.total ?? 0),
    present: Number(row?.present ?? 0),
    absent: Number(row?.absent ?? 0),
    late: Number(row?.late ?? 0),
    excused: Number(row?.excused ?? 0),
    totalStudents: Number(totalStudents ?? 0),
    marked: Number(row?.total ?? 0) > 0,
  });
});

export default router;
