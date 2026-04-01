import { pgTable, integer, primaryKey } from "drizzle-orm/pg-core";
import { studentsTable } from "./students";
import { parentsTable } from "./parents";

export const studentParentsTable = pgTable("student_parents", {
  studentId: integer("student_id").notNull().references(() => studentsTable.id, { onDelete: "cascade" }),
  parentId: integer("parent_id").notNull().references(() => parentsTable.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.studentId, t.parentId] })]);
