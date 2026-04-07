import { db, staffTable, schoolsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcrypt";

const [school] = await db.select().from(schoolsTable).limit(1);
if (!school) { console.error("No school"); process.exit(1); }

const existing = await db.select().from(staffTable).where(and(eq(staffTable.schoolId, school.id), eq(staffTable.email, "principal@school.edu")));
if (existing.length > 0) { console.log("Principal already exists"); process.exit(0); }

const hash = await bcrypt.hash("Principal@123", 10);
const [p] = await db.insert(staffTable).values({
  schoolId: school.id, name: "Dr. Mary Wanjiku", email: "principal@school.edu",
  phone: "0712345678", role: "principal", subject: "School Administration",
  employeeNumber: "P001", status: "active", passwordHash: hash,
}).returning({ id: staffTable.id });
console.log("Created principal, ID:", p.id, "Email: principal@school.edu, Password: Principal@123");
process.exit(0);
