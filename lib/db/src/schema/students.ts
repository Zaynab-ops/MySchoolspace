import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { schoolsTable } from "./schools";

export const studentsTable = pgTable("students", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").notNull().references(() => schoolsTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  admissionNumber: text("admission_number").notNull(),
  class: text("class").notNull(),
  stream: text("stream"),
  gender: text("gender"),
  dateOfBirth: text("date_of_birth"),
  admissionDate: text("admission_date"),
  parentPhone: text("parent_phone").notNull(),
  parentName: text("parent_name"),
  parentEmail: text("parent_email"),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Student = typeof studentsTable.$inferSelect;
