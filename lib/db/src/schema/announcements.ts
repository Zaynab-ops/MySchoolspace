import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { schoolsTable } from "./schools";

export const announcementsTable = pgTable("announcements", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").notNull().references(() => schoolsTable.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  targetAudience: text("target_audience").notNull().default("all"),
  isPinned: integer("is_pinned").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Announcement = typeof announcementsTable.$inferSelect;
