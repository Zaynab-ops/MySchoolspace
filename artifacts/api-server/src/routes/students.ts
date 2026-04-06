import { Router, type IRouter } from "express";
import { db, studentsTable } from "@workspace/db";
import { logActivity } from "../lib/activity.js";
import { eq, ilike, and, sql } from "drizzle-orm";
import {
  CreateStudentBody,
  UpdateStudentBody,
  GetStudentParams,
  UpdateStudentParams,
  DeleteStudentParams,
  ListStudentsQueryParams,
} from "@workspace/api-zod";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router: IRouter = Router();

router.get("/students", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = ListStudentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const conditions = [eq(studentsTable.schoolId, schoolId)];
  if (params.data.search) {
    conditions.push(
      sql`(${ilike(studentsTable.name, `%${params.data.search}%`)} OR ${ilike(studentsTable.admissionNumber, `%${params.data.search}%`)})`
    );
  }
  if (params.data.class) {
    conditions.push(eq(studentsTable.class, params.data.class));
  }

  const students = await db.select().from(studentsTable).where(and(...conditions)).orderBy(studentsTable.name);
  res.json(students);
});

router.post("/students", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const parsed = CreateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db.insert(studentsTable).values({ ...parsed.data, schoolId }).returning();
  await logActivity(schoolId, "STUDENT_ENROLLED", `New student enrolled: ${student.name} (${student.class})`);
  res.status(201).json(student);
});

router.get("/students/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = GetStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db
    .select()
    .from(studentsTable)
    .where(and(eq(studentsTable.id, params.data.id), eq(studentsTable.schoolId, schoolId)));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(student);
});

router.patch("/students/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = UpdateStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateStudentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [student] = await db
    .update(studentsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(studentsTable.id, params.data.id), eq(studentsTable.schoolId, schoolId)))
    .returning();

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json(student);
});

router.delete("/students/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const params = DeleteStudentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [student] = await db
    .delete(studentsTable)
    .where(and(eq(studentsTable.id, params.data.id), eq(studentsTable.schoolId, schoolId)))
    .returning();

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
