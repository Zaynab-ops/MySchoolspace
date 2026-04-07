import { Router, type IRouter } from "express";
import bcrypt from "bcrypt";
import crypto from "crypto";
import { db, staffTable, studentsTable, invoicesTable, feeStructuresTable, gradesTable, subjectsTable, academicYearsTable, staffInviteTokensTable, schoolsTable } from "@workspace/db";
import { eq, and, desc, isNull, gt } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";
import { sendStaffInviteEmail } from "../lib/email.js";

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

// ── Public: validate invite token ──
router.get("/staff/setup/:token", async (req, res): Promise<void> => {
  const { token } = req.params;
  const [invite] = await db
    .select({ id: staffInviteTokensTable.id, staffId: staffInviteTokensTable.staffId, expiresAt: staffInviteTokensTable.expiresAt, usedAt: staffInviteTokensTable.usedAt })
    .from(staffInviteTokensTable)
    .where(eq(staffInviteTokensTable.token, token));

  if (!invite) { res.status(404).json({ error: "Invalid or expired link" }); return; }
  if (invite.usedAt) { res.status(410).json({ error: "This link has already been used" }); return; }
  if (new Date(invite.expiresAt) < new Date()) { res.status(410).json({ error: "This link has expired" }); return; }

  const [member] = await db.select({ id: staffTable.id, name: staffTable.name, email: staffTable.email, role: staffTable.role })
    .from(staffTable).where(eq(staffTable.id, invite.staffId));
  if (!member) { res.status(404).json({ error: "Staff account not found" }); return; }

  res.json({ valid: true, name: member.name, email: member.email, role: member.role });
});

// ── Public: set password via invite token ──
router.post("/staff/setup/:token", async (req, res): Promise<void> => {
  const { token } = req.params;
  const { password } = req.body;
  if (!password || password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters" });
    return;
  }

  const [invite] = await db
    .select()
    .from(staffInviteTokensTable)
    .where(eq(staffInviteTokensTable.token, token));

  if (!invite) { res.status(404).json({ error: "Invalid or expired link" }); return; }
  if (invite.usedAt) { res.status(410).json({ error: "This link has already been used" }); return; }
  if (new Date(invite.expiresAt) < new Date()) { res.status(410).json({ error: "This link has expired. Ask your admin to resend the invite." }); return; }

  const passwordHash = await bcrypt.hash(password, 10);
  await db.update(staffTable).set({ passwordHash, updatedAt: new Date() }).where(eq(staffTable.id, invite.staffId));
  await db.update(staffInviteTokensTable).set({ usedAt: new Date() }).where(eq(staffInviteTokensTable.token, token));

  res.json({ success: true, message: "Password set successfully. You can now log in." });
});

// ── Staff self-service auth routes (no requireAuth) ──

router.post("/staff/login", async (req, res): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required" });
    return;
  }
  const [member] = await db.select().from(staffTable).where(eq(staffTable.email, email));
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

  const students = await db.select().from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId))
    .orderBy(studentsTable.class, studentsTable.name);

  const [latestYear] = await db.select().from(academicYearsTable)
    .where(eq(academicYearsTable.schoolId, schoolId))
    .orderBy(desc(academicYearsTable.isCurrent), desc(academicYearsTable.year), academicYearsTable.term)
    .limit(1);

  const subjects = await db.select().from(subjectsTable).where(eq(subjectsTable.schoolId, schoolId));

  const grades = member.subject
    ? await db.select().from(gradesTable)
        .where(and(
          eq(gradesTable.schoolId, schoolId),
          ...(latestYear ? [eq(gradesTable.academicYearId, latestYear.id)] : [])
        ))
    : [];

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

// ── Helper: create invite token + send email ──
async function createAndSendInvite(staffId: number, email: string | null, staffName: string, schoolName: string, baseUrl: string): Promise<{ setupUrl: string; emailSent: boolean }> {
  // Invalidate any old unused tokens
  await db.delete(staffInviteTokensTable)
    .where(and(eq(staffInviteTokensTable.staffId, staffId), isNull(staffInviteTokensTable.usedAt)));

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48 hours
  await db.insert(staffInviteTokensTable).values({ staffId, token, expiresAt });

  const setupUrl = `${baseUrl}/staff/setup/${token}`;
  let emailSent = false;

  if (email) {
    const result = await sendStaffInviteEmail({ to: email, staffName, schoolName, setupUrl });
    emailSent = result.sent;
  }

  return { setupUrl, emailSent };
}

// ── Admin-only routes ──

router.get("/staff", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const conditions: any[] = [eq(staffTable.schoolId, schoolId)];
  if (req.query.role) conditions.push(eq(staffTable.role, req.query.role as string));
  if (req.query.status) conditions.push(eq(staffTable.status, req.query.status as string));

  const staff = await db.select().from(staffTable).where(and(...conditions)).orderBy(staffTable.name);

  // Get pending invite info for each staff member
  const now = new Date();
  const allInvites = await db.select({
    staffId: staffInviteTokensTable.staffId,
    usedAt: staffInviteTokensTable.usedAt,
    expiresAt: staffInviteTokensTable.expiresAt,
  }).from(staffInviteTokensTable).where(eq(staffInviteTokensTable.staffId, staff.map((s) => s.id)[0] ?? 0));

  // Re-fetch all invites for all staff
  const staffIds = staff.map((s) => s.id);
  const invites = staffIds.length > 0
    ? await db.select().from(staffInviteTokensTable)
        .where(isNull(staffInviteTokensTable.usedAt))
        .orderBy(desc(staffInviteTokensTable.createdAt))
    : [];

  const pendingInviteMap = new Map<number, boolean>();
  for (const inv of invites) {
    if (!pendingInviteMap.has(inv.staffId) && new Date(inv.expiresAt) > now) {
      pendingInviteMap.set(inv.staffId, true);
    }
  }

  res.json(staff.map(({ passwordHash, ...s }) => ({
    ...s,
    hasPassword: !!passwordHash,
    pendingInvite: !passwordHash && (pendingInviteMap.get(s.id) ?? false),
  })));
});

// ── POST /staff — create staff member, send invite email ──
router.post("/staff", requireAuth, async (req, res): Promise<void> => {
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
    passwordHash: null,
  }).returning();

  await logAction(req, "CREATE", "staff", member.id, `Created staff: ${name}`);

  // Get school name for the email
  const [school] = await db.select({ name: schoolsTable.name }).from(schoolsTable).where(eq(schoolsTable.id, schoolId));
  const schoolName = school?.name ?? "your school";

  // Build base URL from request
  const proto = req.headers["x-forwarded-proto"] ?? req.protocol;
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  const baseUrl = `${proto}://${host}`;

  let setupUrl: string | null = null;
  let emailSent = false;

  if (email) {
    const result = await createAndSendInvite(member.id, email, name, schoolName, baseUrl);
    setupUrl = result.setupUrl;
    emailSent = result.emailSent;
  }

  const { passwordHash: _, ...safe } = member;
  res.status(201).json({ ...safe, setupUrl, emailSent, hasPassword: false, pendingInvite: !!email });
});

// ── POST /staff/:id/resend-invite ──
router.post("/staff/:id/resend-invite", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);

  const [member] = await db.select().from(staffTable)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)));
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  if (member.passwordHash) { res.status(400).json({ error: "This staff member has already set up their account" }); return; }
  if (!member.email) { res.status(400).json({ error: "No email address on file for this staff member" }); return; }

  const [school] = await db.select({ name: schoolsTable.name }).from(schoolsTable).where(eq(schoolsTable.id, schoolId));
  const schoolName = school?.name ?? "your school";

  const proto = req.headers["x-forwarded-proto"] ?? req.protocol;
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  const baseUrl = `${proto}://${host}`;

  const { setupUrl, emailSent } = await createAndSendInvite(member.id, member.email, member.name, schoolName, baseUrl);

  res.json({ success: true, emailSent, setupUrl, message: emailSent ? `Invite resent to ${member.email}` : `Setup link generated (email not configured)` });
});

router.get("/staff/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const [member] = await db.select().from(staffTable)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)));
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  const { passwordHash, ...safe } = member;
  res.json({ ...safe, hasPassword: !!passwordHash });
});

router.patch("/staff/:id", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const id = parseInt(req.params.id);
  const { name, email, phone, role, subject, employeeNumber, status } = req.body;
  const updates: Record<string, unknown> = { name, email, phone, role, subject, employeeNumber, status, updatedAt: new Date() };
  const [member] = await db.update(staffTable)
    .set(updates)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)))
    .returning();
  if (!member) { res.status(404).json({ error: "Staff member not found" }); return; }
  await logAction(req, "UPDATE", "staff", id, `Updated staff: ${name}`);
  const { passwordHash, ...safe } = member;
  res.json({ ...safe, hasPassword: !!passwordHash });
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
