import { pgTable, text, serial, timestamp, integer, numeric } from "drizzle-orm/pg-core";
import { schoolsTable } from "./schools";
import { studentsTable } from "./students";
import { subjectsTable } from "./subjects";
import { academicYearsTable } from "./academic-years";

export const gradesTable = pgTable("grades", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").notNull().references(() => schoolsTable.id, { onDelete: "cascade" }),
  studentId: integer("student_id").notNull().references(() => studentsTable.id, { onDelete: "cascade" }),
  subjectId: integer("subject_id").notNull().references(() => subjectsTable.id, { onDelete: "cascade" }),
  academicYearId: integer("academic_year_id").notNull().references(() => academicYearsTable.id, { onDelete: "cascade" }),
  score: numeric("score", { precision: 6, scale: 2 }).notNull(),
  maxScore: numeric("max_score", { precision: 6, scale: 2 }).notNull().default("100"),
  grade: text("grade"),
  remarks: text("remarks"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Grade = typeof gradesTable.$inferSelect;
