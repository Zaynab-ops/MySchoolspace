import { Router, type IRouter } from "express";
import bcrypt from "bcrypt";
import {
  db, parentsTable, studentParentsTable, studentsTable,
  invoicesTable, feeStructuresTable,
} from "@workspace/db";
import { eq, and, inArray } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";

export const SESSION_PARENT_KEY = "parentId";
export const SESSION_PARENT_SCHOOL_KEY = "parentSchoolId";

const router: IRouter = Router();

async function getStudentsForParent(parentId: number) {
  const links = await db.select({ studentId: studentParentsTable.studentId })
    .from(studentParentsTable).where(eq(studentParentsTable.parentId, parentId));
  const ids = links.map((l) => l.studentId);
  if (!ids.length) return [];
  return db.select({
    id: studentsTable.id, name: studentsTable.name,
    admissionNumber: studentsTable.admissionNumber, class: studentsTable.class,
  }).from(studentsTable).where(inArray(studentsTable.id, ids));
}

async function getInvoicesForStudent(studentId: number) {
  return db.select({
    id: invoicesTable.id, studentId: invoicesTable.studentId,
    feeStructureId: invoicesTable.feeStructureId, amount: invoicesTable.amount,
    amountPaid: invoicesTable.amountPaid, status: invoicesTable.status,
    createdAt: invoicesTable.createdAt, dueDate: feeStructuresTable.dueDate,
    feeStructureName: feeStructuresTable.name,
    studentName: studentsTable.name, admissionNumber: studentsTable.admissionNumber,
    class: studentsTable.class, parentPhone: studentsTable.parentPhone,
  })
  .from(invoicesTable)
  .innerJoin(studentsTable, eq(invoicesTable.studentId, studentsTable.id))
  .innerJoin(feeStructuresTable, eq(invoicesTable.feeStructureId, feeStructuresTable.id))
  .where(eq(invoicesTable.studentId, studentId));
}

// Admin: list all parents
router.get("/parents", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const parents = await db.select().from(parentsTable)
    .where(eq(parentsTable.schoolId, schoolId)).orderBy(parentsTable.name);
  const withStudents = await Promise.all(parents.map(async (p) => {
    const students = await getStudentsForParent(p.id);
    const { passwordHash: _, ...safe } = p;
    return { ...safe, students };
  }));
  res.json(withStudents);
});

// Admin: create parent
router.post("/parents", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { name, email, phone, password, studentIds } = req.body;
  if (!name || !email || !phone || !password) {
    res.status(400).json({ error: "Name, email, phone, and password are required" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const [parent] = await db.insert(parentsTable)
    .values({ schoolId, name, email, phone, passwordHash }).returning();
  if (studentIds?.length) {
    await db.insert(studentParentsTable).values(
      (studentIds as number[]).map((sid) => ({ studentId: sid, parentId: parent.id }))
    ).onConflictDoNothing();
  }
  await logAction(req, "CREATE", "parent", parent.id, `Created parent: ${name}`);
  const { passwordHash: _, ...safe } = parent;
  res.status(201).json({ ...safe, students: [] });
});

// Parent: login
router.post("/parents/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) { res.status(400).json({ error: "Email and password required" }); return; }
  const [parent] = await db.select().from(parentsTable).where(eq(parentsTable.email, email));
  if (!parent) { res.status(401).json({ error: "Invalid email or password" }); return; }
  const valid = await bcrypt.compare(password, parent.passwordHash);
  if (!valid) { res.status(401).json({ error: "Invalid email or password" }); return; }

  const session = req.session as Record<string, unknown>;
  session[SESSION_PARENT_KEY] = parent.id;
  session[SESSION_PARENT_SCHOOL_KEY] = parent.schoolId;

  const students = await getStudentsForParent(parent.id);
  const { passwordHash: _, ...safe } = parent;
  res.json({ parent: { ...safe, students }, message: "Login successful" });
});

// Parent: logout
router.post("/parents/logout", (req, res): void => {
  req.session.destroy(() => res.json({ message: "Logged out" }));
});

// Parent: my dashboard
router.get("/parents/me", async (req, res): Promise<void> => {
  const session = req.session as Record<string, unknown>;
  const parentId = session[SESSION_PARENT_KEY] as number | undefined;
  const schoolId = session[SESSION_PARENT_SCHOOL_KEY] as number | undefined;
  if (!parentId || !schoolId) { res.status(401).json({ error: "Not authenticated as parent" }); return; }

  const [parent] = await db.select().from(parentsTable)
    .where(and(eq(parentsTable.id, parentId), eq(parentsTable.schoolId, schoolId)));
  if (!parent) { res.status(401).json({ error: "Not authenticated" }); return; }

  const students = await getStudentsForParent(parentId);

  const studentsFull = students.length
    ? await db.select().from(studentsTable).where(inArray(studentsTable.id, students.map((s) => s.id)))
    : [];

  const children = await Promise.all(studentsFull.map(async (student) => {
    const rawInvoices = await getInvoicesForStudent(student.id);
    const invoices = rawInvoices.map((i) => ({ ...i, amount: Number(i.amount), amountPaid: Number(i.amountPaid) }));
    const totalOwed = invoices.reduce((a, i) => a + i.amount, 0);
    const totalPaid = invoices.reduce((a, i) => a + i.amountPaid, 0);
    return { student, invoices, totalOwed, totalPaid, balance: totalOwed - totalPaid };
  }));

  const { passwordHash: _, ...safe } = parent;
  res.json({ parent: { ...safe, students }, children });
});

// Admin: get one parent
router.get("/parents/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [parent] = await db.select().from(parentsTable)
    .where(and(eq(parentsTable.id, id), eq(parentsTable.schoolId, schoolId)));
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  const students = await getStudentsForParent(id);
  const { passwordHash: _, ...safe } = parent;
  res.json({ ...safe, students });
});

// Admin: delete parent
router.delete("/parents/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [parent] = await db.delete(parentsTable)
    .where(and(eq(parentsTable.id, id), eq(parentsTable.schoolId, schoolId))).returning();
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  await logAction(req, "DELETE", "parent", id, `Deleted parent: ${parent.name}`);
  res.sendStatus(204);
});

// Admin: link parent to student
router.post("/parents/:id/students", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const parentId = parseInt(req.params.id);
  const { studentId } = req.body;
  if (!studentId) { res.status(400).json({ error: "studentId required" }); return; }
  const [parent] = await db.select().from(parentsTable)
    .where(and(eq(parentsTable.id, parentId), eq(parentsTable.schoolId, schoolId)));
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  await db.insert(studentParentsTable).values({ studentId, parentId }).onConflictDoNothing();
  res.json({ message: "Student linked to parent" });
});

export default router;
