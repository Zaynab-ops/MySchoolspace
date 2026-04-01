import { Router, type IRouter } from "express";
import { db, staffTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/staff", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const conditions = [eq(staffTable.schoolId, schoolId)];
  if (req.query.role) conditions.push(eq(staffTable.role, req.query.role as string));
  if (req.query.status) conditions.push(eq(staffTable.status, req.query.status as string));
  const staff = await db.select().from(staffTable).where(and(...conditions)).orderBy(staffTable.name);
  res.json(staff);
});

router.post("/staff", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { name, email, phone, role, subject, employeeNumber, status } = req.body;
  if (!name || !role) {
    res.status(400).json({ error: "Name and role are required" });
    return;
  }
  const [member] = await db.insert(staffTable).values({
    schoolId, name, email: email ?? null, phone: phone ?? null,
    role: role ?? "teacher", subject: subject ?? null,
    employeeNumber: employeeNumber ?? null, status: status ?? "active",
  }).returning();
  await logAction(req, "CREATE", "staff", member.id, `Created staff: ${name}`);
  res.status(201).json(member);
});

router.get("/staff/:id", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [member] = await db.select().from(staffTable)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)));
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  res.json(member);
});

router.patch("/staff/:id", async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const { name, email, phone, role, subject, employeeNumber, status } = req.body;
  const [member] = await db.update(staffTable)
    .set({ name, email, phone, role, subject, employeeNumber, status, updatedAt: new Date() })
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)))
    .returning();
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  await logAction(req, "UPDATE", "staff", id, `Updated staff: ${name}`);
  res.json(member);
});

router.delete("/staff/:id", async (req, res): Promise<void> => {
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
