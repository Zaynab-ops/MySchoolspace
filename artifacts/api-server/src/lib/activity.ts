import { db, activityLogTable } from "@workspace/db";

export type ActivityEventType =
  | "PAYMENT_RECEIVED"
  | "STUDENT_ENROLLED"
  | "SMS_SENT"
  | "STK_PUSH"
  | "ATTENDANCE_MARKED";

export async function logActivity(
  schoolId: number,
  eventType: ActivityEventType,
  description: string
) {
  try {
    await db.insert(activityLogTable).values({ schoolId, eventType, description });
  } catch {
    // Never block main operation
  }
}
