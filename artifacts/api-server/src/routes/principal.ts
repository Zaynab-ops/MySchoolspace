import { Router, type IRouter } from "express";
import {
  db, staffTable, studentsTable, schoolsTable, academicYearsTable,
  attendanceTable, gradesTable, announcementsTable, subjectsTable,
  assignmentsTable,
} from "@workspace/db";
import { eq, and, desc, count, sql } from "drizzle-orm";

const router: IRouter = Router();

const SESSION_STAFF_KEY = "staffId";
const SESSION_STAFF_SCHOOL_KEY = "staffSchoolId";

function requirePrincipalAuth(req: any, res: any, next: any): void {
  const session = req.session as Record<string, unknown>;
  if (!session[SESSION_STAFF_KEY]) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  next();
}

router.get("/principal/me", requirePrincipalAuth, async (req: any, res: any): Promise<void> => {
  const session = req.session as Record<string, unknown>;
  const staffId = session[SESSION_STAFF_KEY] as number;
  const schoolId = session[SESSION_STAFF_SCHOOL_KEY] as number;

  const [principal] = await db
    .select({ id: staffTable.id, name: staffTable.name, email: staffTable.email, role: staffTable.role, phone: staffTable.phone })
    .from(staffTable)
    .where(eq(staffTable.id, staffId));

  if (!principal || !["principal", "admin", "headteacher"].includes(principal.role)) {
    res.status(403).json({ error: "Access denied. Principal role required." });
    return;
  }

  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId));

  const [currentYear] = await db
    .select()
    .from(academicYearsTable)
    .where(and(eq(academicYearsTable.schoolId, schoolId), eq(academicYearsTable.isCurrent, 1)));

  const allStudents = await db
    .select({ id: studentsTable.id, name: studentsTable.name, class: studentsTable.class, stream: studentsTable.stream, admissionNumber: studentsTable.admissionNumber, gender: studentsTable.gender, status: sql<string>`'active'` })
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId))
    .orderBy(studentsTable.class, studentsTable.name);

  const allStaff = await db
    .select({ id: staffTable.id, name: staffTable.name, email: staffTable.email, role: staffTable.role, subject: staffTable.subject, phone: staffTable.phone, status: staffTable.status, employeeNumber: staffTable.employeeNumber })
    .from(staffTable)
    .where(eq(staffTable.schoolId, schoolId))
    .orderBy(staffTable.role, staffTable.name);

  const today = new Date().toISOString().split("T")[0];
  const todayAttendance = await db
    .select({ status: attendanceTable.status, count: count() })
    .from(attendanceTable)
    .where(and(eq(attendanceTable.schoolId, schoolId), eq(attendanceTable.date, today)))
    .groupBy(attendanceTable.status);

  const classBreakdown = allStudents.reduce<Record<string, number>>((acc, s) => {
    acc[s.class] = (acc[s.class] || 0) + 1;
    return acc;
  }, {});

  const announcements = await db
    .select()
    .from(announcementsTable)
    .where(eq(announcementsTable.schoolId, schoolId))
    .orderBy(desc(announcementsTable.isPinned), desc(announcementsTable.createdAt))
    .limit(20);

  const recentAssignments = await db
    .select({
      id: assignmentsTable.id,
      title: assignmentsTable.title,
      class: assignmentsTable.class,
      dueDate: assignmentsTable.dueDate,
      status: assignmentsTable.status,
      staffName: staffTable.name,
      subjectName: subjectsTable.name,
      createdAt: assignmentsTable.createdAt,
    })
    .from(assignmentsTable)
    .leftJoin(staffTable, eq(assignmentsTable.staffId, staffTable.id))
    .leftJoin(subjectsTable, eq(assignmentsTable.subjectId, subjectsTable.id))
    .where(eq(assignmentsTable.schoolId, schoolId))
    .orderBy(desc(assignmentsTable.createdAt))
    .limit(20);

  const teacherCount = allStaff.filter((s) => s.role === "teacher").length;
  const genderBreakdown = allStudents.reduce<Record<string, number>>((acc, s) => {
    const g = s.gender || "unknown";
    acc[g] = (acc[g] || 0) + 1;
    return acc;
  }, {});

  res.json({
    principal,
    school,
    academicYear: currentYear,
    stats: {
      totalStudents: allStudents.length,
      totalStaff: allStaff.length,
      teacherCount,
      classCount: Object.keys(classBreakdown).length,
      todayAttendance,
      classBreakdown,
      genderBreakdown,
    },
    students: allStudents,
    staff: allStaff,
    announcements,
    recentAssignments,
  });
});

export default router;
