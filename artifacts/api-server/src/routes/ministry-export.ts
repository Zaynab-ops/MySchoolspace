import { Router } from "express";
import { db, studentsTable, attendanceTable, gradesTable, schoolsTable, academicYearsTable } from "@workspace/db";
import { eq, and, count, sql } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";

const router = Router();

// GET /api/ministry/emis-report — EMIS-formatted data for Ministry of Education export
router.get("/ministry/emis-report", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);

    // School info
    const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId));

    // Academic year
    const [academicYear] = await db
      .select()
      .from(academicYearsTable)
      .where(and(eq(academicYearsTable.schoolId, schoolId), eq(academicYearsTable.isCurrent, 1)))
      .limit(1);

    // All students
    const students = await db
      .select({
        id: studentsTable.id,
        name: studentsTable.name,
        class: studentsTable.class,
        gender: studentsTable.gender,
        admissionNumber: studentsTable.admissionNumber,
        dob: studentsTable.dateOfBirth,
      })
      .from(studentsTable)
      .where(eq(studentsTable.schoolId, schoolId));

    // Enrollment by class and gender
    const enrollmentByClass: Record<string, { total: number; male: number; female: number; other: number }> = {};
    for (const s of students) {
      const cls = s.class || "Unknown";
      if (!enrollmentByClass[cls]) enrollmentByClass[cls] = { total: 0, male: 0, female: 0, other: 0 };
      enrollmentByClass[cls].total++;
      const g = (s.gender ?? "").toLowerCase();
      if (g === "male" || g === "m") enrollmentByClass[cls].male++;
      else if (g === "female" || g === "f") enrollmentByClass[cls].female++;
      else enrollmentByClass[cls].other++;
    }

    // Sort classes naturally
    const enrollmentRows = Object.entries(enrollmentByClass)
      .sort(([a], [b]) => {
        const na = parseInt(a.replace(/\D/g, "")) || 999;
        const nb = parseInt(b.replace(/\D/g, "")) || 999;
        return na - nb;
      })
      .map(([cls, data]) => ({ class: cls, ...data }));

    // Attendance summary (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dateStr = thirtyDaysAgo.toISOString().split("T")[0];

    let attendanceSummary: Array<{ class: string; presentDays: number; absentDays: number; attendanceRate: number }> = [];
    try {
      const attRows = await db
        .select({
          class: studentsTable.class,
          status: attendanceTable.status,
          cnt: count(),
        })
        .from(attendanceTable)
        .innerJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
        .where(and(eq(studentsTable.schoolId, schoolId), sql`${attendanceTable.date} >= ${dateStr}`))
        .groupBy(studentsTable.class, attendanceTable.status);

      const attMap: Record<string, { present: number; absent: number }> = {};
      for (const row of attRows) {
        const cls = row.class || "Unknown";
        if (!attMap[cls]) attMap[cls] = { present: 0, absent: 0 };
        if (row.status === "present") attMap[cls].present += Number(row.cnt);
        else attMap[cls].absent += Number(row.cnt);
      }
      attendanceSummary = Object.entries(attMap)
        .sort(([a], [b]) => (parseInt(a.replace(/\D/g, "")) || 999) - (parseInt(b.replace(/\D/g, "")) || 999))
        .map(([cls, { present, absent }]) => {
          const total = present + absent;
          return { class: cls, presentDays: present, absentDays: absent, attendanceRate: total > 0 ? Math.round((present / total) * 100) : 0 };
        });
    } catch {
      // attendance data may not be available
    }

    // Grade performance summary
    let gradePerformance: Array<{ class: string; avgScore: number; aCount: number; bCount: number; cCount: number; dCount: number; total: number }> = [];
    try {
      const gradeRows = await db
        .select({
          class: studentsTable.class,
          score: gradesTable.score,
          grade: gradesTable.grade,
        })
        .from(gradesTable)
        .innerJoin(studentsTable, eq(gradesTable.studentId, studentsTable.id))
        .where(eq(studentsTable.schoolId, schoolId));

      const gpMap: Record<string, { scores: number[]; grades: string[] }> = {};
      for (const row of gradeRows) {
        const cls = row.class || "Unknown";
        if (!gpMap[cls]) gpMap[cls] = { scores: [], grades: [] };
        if (row.score != null) gpMap[cls].scores.push(Number(row.score));
        if (row.grade) gpMap[cls].grades.push(row.grade);
      }
      gradePerformance = Object.entries(gpMap)
        .sort(([a], [b]) => (parseInt(a.replace(/\D/g, "")) || 999) - (parseInt(b.replace(/\D/g, "")) || 999))
        .map(([cls, { scores, grades }]) => {
          const avg = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
          const total = grades.length;
          const countGrade = (prefix: string) => grades.filter(g => g.toUpperCase().startsWith(prefix)).length;
          return {
            class: cls, avgScore: avg, total,
            aCount: countGrade("A"), bCount: countGrade("B"),
            cCount: countGrade("C"), dCount: countGrade("D"),
          };
        });
    } catch {
      // grade data may not be available
    }

    res.json({
      school: { name: school?.name, address: school?.address, phone: school?.phone, email: school?.email },
      academicYear: academicYear ? `${academicYear.year} ${academicYear.term}` : null,
      generatedAt: new Date().toISOString(),
      summary: {
        totalStudents: students.length,
        totalMale: students.filter(s => ["male", "m"].includes((s.gender ?? "").toLowerCase())).length,
        totalFemale: students.filter(s => ["female", "f"].includes((s.gender ?? "").toLowerCase())).length,
        totalClasses: Object.keys(enrollmentByClass).length,
      },
      enrollment: enrollmentRows,
      attendance: attendanceSummary,
      gradePerformance,
    });
  } catch (e: any) {
    console.error("Ministry export error:", e);
    res.status(500).json({ error: "Failed to generate EMIS report", detail: e.message });
  }
});

export default router;
