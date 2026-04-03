import { Router } from "express";
import { db, studentDocumentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, getSessionSchoolId } from "../lib/session.js";
import { logAction } from "../lib/audit.js";
import { z } from "zod";

const router = Router();

const createDocSchema = z.object({
  documentType: z.string().min(1),
  fileName: z.string().min(1),
  objectPath: z.string().min(1),
  fileSize: z.number().optional(),
  mimeType: z.string().optional(),
});

router.get("/students/:studentId/documents", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const studentId = parseInt(req.params.studentId);
    const docs = await db
      .select()
      .from(studentDocumentsTable)
      .where(and(eq(studentDocumentsTable.studentId, studentId), eq(studentDocumentsTable.schoolId, schoolId)))
      .orderBy(studentDocumentsTable.createdAt);
    res.json(docs);
  } catch {
    res.status(500).json({ error: "Failed to fetch documents" });
  }
});

router.post("/students/:studentId/documents", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const studentId = parseInt(req.params.studentId);
    const parsed = createDocSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid data", details: parsed.error.flatten() });
    const { documentType, fileName, objectPath, fileSize, mimeType } = parsed.data;
    const session = req.session as Record<string, unknown>;
    const [doc] = await db.insert(studentDocumentsTable).values({
      schoolId,
      studentId,
      documentType,
      fileName,
      objectPath,
      fileSize: fileSize ?? null,
      mimeType: mimeType ?? null,
      uploadedBy: (session.adminId as number) ?? null,
    }).returning();
    await logAction(req, "DOCUMENT_UPLOAD", "student_document", doc.id, `${documentType}: ${fileName}`);
    res.json(doc);
  } catch {
    res.status(500).json({ error: "Failed to save document" });
  }
});

router.delete("/documents/:id", requireAuth, async (req, res) => {
  try {
    const schoolId = getSessionSchoolId(req);
    const id = parseInt(req.params.id);
    const [doc] = await db.select().from(studentDocumentsTable).where(and(eq(studentDocumentsTable.id, id), eq(studentDocumentsTable.schoolId, schoolId)));
    if (!doc) return res.status(404).json({ error: "Document not found" });
    await db.delete(studentDocumentsTable).where(eq(studentDocumentsTable.id, id));
    await logAction(req, "DOCUMENT_DELETE", "student_document", id, doc.fileName);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to delete document" });
  }
});

export default router;
