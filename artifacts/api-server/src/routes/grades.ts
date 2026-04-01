import { Router, type IRouter } from "express";
import { db, gradesTable, studentsTable, subjectsTable, academicYearsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";

const router: IRouter = Router();
router.use(requireAuth);

function computeGrade(score: number, maxScore: number): string {
  const pct = (score / maxScore) * 100;
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "E";
}

async function getGradeWithDetails(grade: typeof gradesTable.$inferSelect) {
  const [student] = await db.select({ name: studentsTable.name }).from(studentsTable).where(eq(studentsTable.id, grade.studentId));
  const [subject] = await db.select({ name: subjectsTable.name }).from(subjectsTable).where(eq(subjectsTable.id, grade.subjectId));
  const [ay] = await db.select({ year: academicYearsTable.year, term: academicYearsTable.term }).from(academicYearsTable).where(eq(academicYearsTable.id, grade.academicYearId));
  return {
    ...grade,
    score: Number(grade.score),
    maxScore: Number(grade.maxScore),
    studentName: student?.name ?? "",
    subjectName: subject?.name ?? "",
    academicYear: ay?.year ?? "",
    term: ay?.term ?? "",
  };
}

router.get("/grades", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const conditions = [eq(gradesTable.schoolId, schoolId)];
  if (req.query.studentId) conditions.push(eq(gradesTable.studentId, parseInt(req.query.studentId as string)));
  if (req.query.subjectId) conditions.push(eq(gradesTable.subjectId, parseInt(req.query.subjectId as string)));
  if (req.query.academicYearId) conditions.push(eq(gradesTable.academicYearId, parseInt(req.query.academicYearId as string)));

  const grades = await db.select().from(gradesTable).where(and(...conditions)).orderBy(gradesTable.createdAt);
  const detailed = await Promise.all(grades.map(getGradeWithDetails));
  res.json(detailed);
});

router.post("/grades", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { studentId, subjectId, academicYearId, score, maxScore, grade, remarks } = req.body;
  if (!studentId || !subjectId || !academicYearId || score === undefined) {
    res.status(400).json({ error: "studentId, subjectId, academicYearId, and score are required" });
    return;
  }

  const computedGrade = grade || computeGrade(score, maxScore ?? 100);

  // Upsert: delete existing then insert
  await db.delete(gradesTable).where(and(
    eq(gradesTable.studentId, studentId),
    eq(gradesTable.subjectId, subjectId),
    eq(gradesTable.academicYearId, academicYearId),
    eq(gradesTable.schoolId, schoolId)
  ));

  const [newGrade] = await db.insert(gradesTable).values({
    schoolId, studentId, subjectId, academicYearId,
    score: String(score), maxScore: String(maxScore ?? 100),
    grade: computedGrade, remarks: remarks ?? null,
  }).returning();

  const detailed = await getGradeWithDetails(newGrade);
  await logAction(req, "UPSERT", "grade", newGrade.id);
  res.status(201).json(detailed);
});

router.delete("/grades/:id", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [g] = await db.delete(gradesTable)
    .where(and(eq(gradesTable.id, id), eq(gradesTable.schoolId, schoolId)))
    .returning();
  if (!g) { res.status(404).json({ error: "Grade not found" }); return; }
  res.sendStatus(204);
});

router.get("/grades/report-card/:studentId", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const studentId = parseInt(req.params.studentId);
  const academicYearId = req.query.academicYearId ? parseInt(req.query.academicYearId as string) : undefined;

  const [student] = await db.select().from(studentsTable)
    .where(and(eq(studentsTable.id, studentId), eq(studentsTable.schoolId, schoolId)));
  if (!student) { res.status(404).json({ error: "Student not found" }); return; }

  let ayRecord;
  if (academicYearId) {
    const [ay] = await db.select().from(academicYearsTable).where(eq(academicYearsTable.id, academicYearId));
    ayRecord = ay;
  } else {
    const [ay] = await db.select().from(academicYearsTable)
      .where(and(eq(academicYearsTable.schoolId, schoolId), eq(academicYearsTable.isCurrent, 1)));
    ayRecord = ay;
  }
  if (!ayRecord) { res.status(404).json({ error: "No academic year found" }); return; }

  const conditions = [
    eq(gradesTable.schoolId, schoolId),
    eq(gradesTable.studentId, studentId),
    eq(gradesTable.academicYearId, ayRecord.id),
  ];
  const grades = await db.select().from(gradesTable).where(and(...conditions));
  const detailed = await Promise.all(grades.map(getGradeWithDetails));

  const totalScore = detailed.reduce((acc, g) => acc + g.score, 0);
  const maxTotalScore = detailed.reduce((acc, g) => acc + g.maxScore, 0);
  const percentage = maxTotalScore > 0 ? (totalScore / maxTotalScore) * 100 : 0;
  const overallGrade = computeGrade(totalScore, maxTotalScore || 1);

  // Simple class position: count students with higher percentage
  const allStudentGrades = await db.select().from(gradesTable)
    .where(and(eq(gradesTable.schoolId, schoolId), eq(gradesTable.academicYearId, ayRecord.id)));
  const studentScores = new Map<number, number>();
  for (const g of allStudentGrades) {
    const prev = studentScores.get(g.studentId) ?? 0;
    studentScores.set(g.studentId, prev + Number(g.score));
  }
  const sorted = Array.from(studentScores.values()).sort((a, b) => b - a);
  const myScore = studentScores.get(studentId) ?? 0;
  const position = sorted.indexOf(myScore) + 1;

  res.json({ student, academicYear: ayRecord, grades: detailed, totalScore, maxTotalScore, percentage: Math.round(percentage * 10) / 10, overallGrade, position });
});

export default router;
