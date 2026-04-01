import { Router, type IRouter } from "express";
import bcrypt from "bcrypt";
import { db, adminsTable, schoolsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { LoginBody } from "@workspace/api-zod";
import { SESSION_ADMIN_KEY, SESSION_SCHOOL_KEY } from "../lib/session.js";

const router: IRouter = Router();

router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, password } = parsed.data;
  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.email, email));

  if (!admin) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, admin.schoolId));

  const session = req.session as Record<string, unknown>;
  session[SESSION_ADMIN_KEY] = admin.id;
  session[SESSION_SCHOOL_KEY] = admin.schoolId;

  res.json({
    admin: {
      id: admin.id,
      email: admin.email,
      name: admin.name,
      schoolId: admin.schoolId,
      schoolName: school?.name ?? "",
    },
    message: "Login successful",
  });
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {
    res.json({ message: "Logout successful" });
  });
});

router.get("/auth/me", async (req, res): Promise<void> => {
  const session = req.session as Record<string, unknown>;
  const adminId = session[SESSION_ADMIN_KEY] as number | undefined;

  if (!adminId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [admin] = await db.select().from(adminsTable).where(eq(adminsTable.id, adminId));
  if (!admin) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, admin.schoolId));

  res.json({
    id: admin.id,
    email: admin.email,
    name: admin.name,
    schoolId: admin.schoolId,
    schoolName: school?.name ?? "",
  });
});

export default router;
