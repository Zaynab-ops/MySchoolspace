import { Router, type IRouter } from "express";
import bcrypt from "bcrypt";
import { db, schoolsTable, adminsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, getSessionSchoolId, SESSION_ADMIN_KEY, SESSION_SCHOOL_KEY } from "../lib/session.js";

const router: IRouter = Router();

router.post("/schools/register", async (req, res): Promise<void> => {
  const { schoolName, schoolAddress, schoolPhone, schoolEmail, adminName, adminEmail, adminPassword } = req.body;

  if (!schoolName || !adminName || !adminEmail || !adminPassword) {
    res.status(400).json({ error: "School name, admin name, email and password are required" });
    return;
  }

  const [existingAdmin] = await db.select().from(adminsTable).where(eq(adminsTable.email, adminEmail));
  if (existingAdmin) {
    res.status(400).json({ error: "An admin with this email already exists" });
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const [school] = await db
    .insert(schoolsTable)
    .values({
      name: schoolName,
      address: schoolAddress ?? null,
      phone: schoolPhone ?? null,
      email: schoolEmail ?? null,
    })
    .returning();

  const [admin] = await db
    .insert(adminsTable)
    .values({
      schoolId: school.id,
      email: adminEmail,
      passwordHash,
      name: adminName,
    })
    .returning();

  const session = req.session as Record<string, unknown>;
  session[SESSION_ADMIN_KEY] = admin.id;
  session[SESSION_SCHOOL_KEY] = school.id;

  res.status(201).json({
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      schoolId: school.id,
      schoolName: school.name,
    },
    message: "School registered successfully",
  });
});

router.get("/schools/me", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId));
  if (!school) {
    res.status(404).json({ error: "School not found" });
    return;
  }
  res.json(school);
});

router.patch("/schools/me", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { name, address, phone, email } = req.body;

  const [school] = await db
    .update(schoolsTable)
    .set({ name, address, phone, email })
    .where(eq(schoolsTable.id, schoolId))
    .returning();

  if (!school) {
    res.status(404).json({ error: "School not found" });
    return;
  }

  res.json(school);
});

// Update M-Pesa settings for this school
router.patch("/schools/me/mpesa", requireAuth, async (req, res): Promise<void> => {
  const schoolId = getSessionSchoolId(req);
  const { mpesaShortcode, mpesaConsumerKey, mpesaConsumerSecret, mpesaPasskey, mpesaEnv, mpesaCallbackUrl } = req.body;

  const [school] = await db
    .update(schoolsTable)
    .set({
      mpesaShortcode: mpesaShortcode ?? null,
      mpesaConsumerKey: mpesaConsumerKey ?? null,
      mpesaConsumerSecret: mpesaConsumerSecret ?? null,
      mpesaPasskey: mpesaPasskey ?? null,
      mpesaEnv: mpesaEnv ?? "sandbox",
      mpesaCallbackUrl: mpesaCallbackUrl ?? null,
    })
    .where(eq(schoolsTable.id, schoolId))
    .returning();

  if (!school) {
    res.status(404).json({ error: "School not found" });
    return;
  }

  res.json(school);
});

export default router;
