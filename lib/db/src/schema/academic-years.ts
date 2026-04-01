import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { schoolsTable } from "./schools";

export const academicYearsTable = pgTable("academic_years", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").notNull().references(() => schoolsTable.id, { onDelete: "cascade" }),
  year: text("year").notNull(),
  term: text("term").notNull(),
  isCurrent: integer("is_current").notNull().default(0),
  startDate: timestamp("start_date", { withTimezone: true }),
  endDate: timestamp("end_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type AcademicYear = typeof academicYearsTable.$inferSelect;
