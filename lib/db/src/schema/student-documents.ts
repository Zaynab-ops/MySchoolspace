import { pgTable, serial, integer, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { studentsTable } from "./students";
import { schoolsTable } from "./schools";

export const studentDocumentsTable = pgTable("student_documents", {
  id: serial("id").primaryKey(),
  schoolId: integer("school_id").notNull().references(() => schoolsTable.id, { onDelete: "cascade" }),
  studentId: integer("student_id").notNull().references(() => studentsTable.id, { onDelete: "cascade" }),
  documentType: varchar("document_type", { length: 80 }).notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  objectPath: text("object_path").notNull(),
  fileSize: integer("file_size"),
  mimeType: varchar("mime_type", { length: 120 }),
  uploadedBy: integer("uploaded_by"),
  createdAt: timestamp("created_at").defaultNow(),
});
