import { Request } from "express";
import { db, auditLogsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function logAction(
  req: Request,
  action: string,
  entity: string,
  entityId?: string | number,
  details?: string
) {
  try {
    const session = req.session as Record<string, unknown>;
    const schoolId = session["schoolId"] as number | undefined;
    const adminId = session["adminId"] as number | undefined;
    if (!schoolId) return;

    await db.insert(auditLogsTable).values({
      schoolId,
      adminId: adminId ?? null,
      actor: adminId ? `admin:${adminId}` : "system",
      action,
      entity,
      entityId: entityId?.toString() ?? null,
      details: details ?? null,
      ipAddress: (req as Request & { ip?: string }).ip ?? null,
    });
  } catch {
    // Audit log failures should not block the main operation
  }
}
