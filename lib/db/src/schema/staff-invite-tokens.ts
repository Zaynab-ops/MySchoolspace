import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { staffTable } from "./staff";

export const staffInviteTokensTable = pgTable("staff_invite_tokens", {
  id: serial("id").primaryKey(),
  staffId: integer("staff_id").notNull().references(() => staffTable.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type StaffInviteToken = typeof staffInviteTokensTable.$inferSelect;
