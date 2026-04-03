import { Router, type IRouter } from "express";
import { db, gradesTable, studentsTable, subjectsTable, academicYearsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";

const router: IRouter = Router();
router.use(requireAuth);

type GradingSystem = "cbc" | "kcse";

function computeGrade(score: number, maxScore: number, system: GradingSystem = "kcse"): string {
  const pct = (score / maxScore) * 100;

  if (system === "cbc") {
    if (pct >= 76) return "EE";  // Exceeding Expectation
    if (pct >= 51) return "ME";  // Meeting Expectation
    if (pct >= 26) return "AE";  // Approaching Expectation
    return "BE";                  // Below Expectation
  }

  // KCSE 12-point scale
  if (pct >= 80) return "A";
  if (pct >= 75) return "A-";
  if (pct >= 70) return "B+";
  if (pct >= 65) return "B";
  if (pct >= 60) return "B-";
  if (pct >= 55) return "C+";
  if (pct >= 50) return "C";
  if (pct >= 45) return "C-";
  if (pct >= 40) return "D+";
  if (pct >= 35) return "D";
  if (pct >= 30) return "D-";
  return "E";
}

function gradeToPoints(grade: string, system: GradingSystem): number {
  if (system === "cbc") {
    return { "EE": 4, "ME": 3, "AE": 2, "BE": 1 }[grade] ?? 0;
  }
  return {
    "A": 12, "A-": 11, "B+": 10, "B": 9, "B-": 8,
    "C+": 7, "C": 6, "C-": 5, "D+": 4, "D": 3, "D-": 2, "E": 1
  }[grade] ?? 0;
}

function cbcOverallLevel(entries: { grade: string }[]): string {
  const sum = entries.reduce((acc, g) => acc + ({ "EE": 4, "ME": 3, "AE": 2, "BE": 1 }[g.grade] ?? 0), 0);
  const avg = entries.length > 0 ? sum / entries.length : 0;
  if (avg >= 3.5) return "EE";
  if (avg >= 2.5) return "ME";
  if (avg >= 1.5) return "AE";
  return "BE";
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
  const { studentId, subjectId, academicYearId, score, maxScore, grade, remarks, gradingSystem } = req.body;
  if (!studentId || !subjectId || !academicYearId || score === undefined) {
    res.status(400).json({ error: "studentId, subjectId, academicYearId, and score are required" });
    return;
  }

  const system: GradingSystem = gradingSystem === "cbc" ? "cbc" : "kcse";
  const computedGrade = grade || computeGrade(score, maxScore ?? 100, system);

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

  // Auto-detect grading system from stored grade strings
  const cbcGrades = new Set(["EE", "ME", "AE", "BE"]);
  const detectedSystem: GradingSystem = detailed.some(g => cbcGrades.has(g.grade ?? "")) ? "cbc" : "kcse";

  const totalScore = detailed.reduce((acc, g) => acc + g.score, 0);
  const maxTotalScore = detailed.reduce((acc, g) => acc + g.maxScore, 0);
  const percentage = maxTotalScore > 0 ? (totalScore / maxTotalScore) * 100 : 0;
  const overallGrade = detectedSystem === "cbc"
    ? cbcOverallLevel(detailed.map(g => ({ grade: g.grade ?? "BE" })))
    : computeGrade(totalScore, maxTotalScore || 1, "kcse");
  const meanPoints = detectedSystem === "kcse" && detailed.length > 0
    ? Math.round((detailed.reduce((acc, g) => acc + gradeToPoints(g.grade ?? "E", "kcse"), 0) / detailed.length) * 10) / 10
    : undefined;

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

  res.json({ student, academicYear: ayRecord, grades: detailed, gradingSystem: detectedSystem, totalScore, maxTotalScore, percentage: Math.round(percentage * 10) / 10, overallGrade, meanPoints, position });
});

export default router;
