import { Router, type IRouter } from "express";
import bcrypt from "bcrypt";
import { db, staffTable, studentsTable, invoicesTable, feeStructuresTable, gradesTable, subjectsTable, academicYearsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";

const router: IRouter = Router();

const SESSION_STAFF_KEY = "staffId";
const SESSION_STAFF_SCHOOL_KEY = "staffSchoolId";

function requireStaffAuth(req: Parameters<typeof requireAuth>[0], res: Parameters<typeof requireAuth>[1], next: Parameters<typeof requireAuth>[2]): void {
  const session = req.session as Record<string, unknown>;
  if (!session[SESSION_STAFF_KEY]) {
    res.status(401).json({ error: "Not authenticated as staff" });
    return;
  }
  next();
}

// ── Staff self-service auth routes (no requireAuth) ──

router.post("/staff/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }
  const [member] = await db.select().from(staffTable)
    .where(eq(staffTable.email, email));
  if (!member || !member.passwordHash) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  const valid = await bcrypt.compare(password, member.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }
  if (member.status !== "active") {
    res.status(403).json({ error: "Your account is inactive. Contact your school admin." });
    return;
  }
  const session = req.session as Record<string, unknown>;
  session[SESSION_STAFF_KEY] = member.id;
  session[SESSION_STAFF_SCHOOL_KEY] = member.schoolId;
  const { passwordHash: _, ...safe } = member;
  res.json(safe);
});

router.post("/staff/logout", (req, res): void => {
  req.session.destroy(() => res.json({ message: "Logged out" }));
});

router.get("/staff/me", requireStaffAuth, async (req, res): Promise<void> => {
  const session = req.session as Record<string, unknown>;
  const staffId = session[SESSION_STAFF_KEY] as number;
  const schoolId = session[SESSION_STAFF_SCHOOL_KEY] as number;

  const [member] = await db.select().from(staffTable)
    .where(and(eq(staffTable.id, staffId), eq(staffTable.schoolId, schoolId)));
  if (!member) { res.status(401).json({ error: "Not authenticated" }); return; }

  // Get all students in the school (filtered by subject/class if teacher has one)
  const students = await db.select().from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId))
    .orderBy(studentsTable.class, studentsTable.name);

  // Get latest academic year
  const [latestYear] = await db.select().from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(desc(academicYearsTable.createdAt))
    .limit(1);

  // Get subjects
  const subjects = await db.select().from(subjectsTable)
    .where(eq(subjectsTable.schoolId, schoolId));

  // Get grades for students by this teacher's subject
  const grades = member.subject
    ? await db.select().from(gradesTable)
        .where(and(
          eq(gradesTable.schoolId, schoolId),
          ...(latestYear ? [eq(gradesTable.academicYearId, latestYear.id)] : [])
        ))
    : [];

  // Recent invoices overview
  const invoices = await db.select({
    id: invoicesTable.id,
    studentName: studentsTable.name,
    class: studentsTable.class,
    amount: invoicesTable.amount,
    amountPaid: invoicesTable.amountPaid,
    status: invoicesTable.status,
    feeName: feeStructuresTable.name,
    dueDate: feeStructuresTable.dueDate,
  })
  .from(invoicesTable)
  .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
  .innerJoin(feeStructuresTable, eq(invoicesTable.feeStructureId, feeStructuresTable.id))
  .where(eq(studentsTable.schoolId, schoolId))
  .orderBy(desc(invoicesTable.createdAt))
  .limit(50);

  const classes = [...new Set(students.map((s) => s.class))].sort();

  const { passwordHash: _, ...safe } = member;
  res.json({
    staff: safe,
    students: students.map((s) => ({ ...s })),
    classes,
    subjects,
    grades,
    invoices: invoices.map((i) => ({ ...i, amount: Number(i.amount), amountPaid: Number(i.amountPaid) })),
    academicYear: latestYear ?? null,
  });
});

// ── Admin-only routes ──

router.get("/staff", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const conditions = [eq(staffTable.schoolId, schoolId)];
  if (req.query.role) conditions.push(eq(staffTable.role, req.query.role as string));
  if (req.query.status) conditions.push(eq(staffTable.status, req.query.status as string));
  const staff = await db.select().from(staffTable).where(and(...conditions)).orderBy(staffTable.name);
  res.json(staff.map(({ passwordHash: _, ...s }) => s));
});

router.post("/staff", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { name, email, phone, role, subject, employeeNumber, status, password } = req.body;
  if (!name || !role) {
    res.status(400).json({ error: "Name and role are required" });
    return;
  }
  const passwordHash = password ? await bcrypt.hash(password, 10) : null;
  const [member] = await db.insert(staffTable).values({
    schoolId, name, email: email ?? null, phone: phone ?? null,
    role: role ?? "teacher", subject: subject ?? null,
    employeeNumber: employeeNumber ?? null, status: status ?? "active",
    passwordHash,
  }).returning();
  await logAction(req, "CREATE", "staff", member.id, `Created staff: ${name}`);
  const { passwordHash: _, ...safe } = member;
  res.status(201).json(safe);
});

router.get("/staff/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [member] = await db.select().from(staffTable)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)));
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  const { passwordHash: _, ...safe } = member;
  res.json(safe);
});

router.patch("/staff/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const { name, email, phone, role, subject, employeeNumber, status, password } = req.body;
  const updates: Record<string, unknown> = { name, email, phone, role, subject, employeeNumber, status, updatedAt: new Date() };
  if (password) updates.passwordHash = await bcrypt.hash(password, 10);
  const [member] = await db.update(staffTable)
    .set(updates)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)))
    .returning();
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  await logAction(req, "UPDATE", "staff", id, `Updated staff: ${name}`);
  const { passwordHash: _, ...safe } = member;
  res.json(safe);
});

router.delete("/staff/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [member] = await db.delete(staffTable)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)))
    .returning();
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  await logAction(req, "DELETE", "staff", id, `Deleted staff: ${member.name}`);
  res.sendStatus(204);
});

export default router;
