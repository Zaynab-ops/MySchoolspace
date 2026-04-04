import app from "./app";
import { logger } from "./lib/logger";
import bcrypt from "bcrypt";
import { db, schoolsTable, adminsTable } from "@workspace/db";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function seedDemoAdmin() {
  try {
    const existing = await db.select().from(adminsTable).limit(1);
    if (existing.length > 0) return;

    logger.info("No admin found — seeding demo school and admin...");

    const [school] = await db
      .insert(schoolsTable)
      .values({ name: "Demo Primary School" })
      .returning();

    const passwordHash = await bcrypt.hash("admin123", 10);

    await db.insert(adminsTable).values({
      name: "School Admin",
      email: "admin@school.com",
      passwordHash,
      schoolId: school.id,
    });

    logger.info("Demo admin created: admin@school.com / admin123");
  } catch (err) {
    logger.error({ err }, "Failed to seed demo admin");
  }
}

seedDemoAdmin().then(() => {
  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }

    logger.info({ port }, "Server listening");
  });
});
