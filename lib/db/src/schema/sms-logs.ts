import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { schoolsTable } from "./schools";

export const smsLogsTable = pgTable("sms_logs", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").notNull().references(() => schoolsTable.id, { onDelete: "cascade" }),
  channel: text("channel").notNull().default("sms"),
  message: text("message").notNull(),
  recipients: integer("recipients").notNull().default(0),
  sent: integer("sent").notNull().default(0),
  failed: integer("failed").notNull().default(0),
  triggeredBy: text("triggered_by"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SmsLog = typeof smsLogsTable.$inferSelect;
