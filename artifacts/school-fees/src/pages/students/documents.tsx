import { useState, useRef } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Upload, File, FileText, Trash2, Download, Loader2 } from "lucide-react";

const DOC_TYPES = [
  "Birth Certificate",
  "Admission Form",
  "Previous Report Card",
  "School Leaving Certificate",
  "National ID / Passport",
  "Medical Certificate",
  "Transfer Letter",
  "Other",
];

const DOC_ICONS: Record<string, React.ReactNode> = {
  "Birth Certificate": <FileText className="h-5 w-5 text-blue-500" />,
  "Admission Form": <FileText className="h-5 w-5 text-green-500" />,
  "Previous Report Card": <FileText className="h-5 w-5 text-purple-500" />,
  default: <File className="h-5 w-5 text-gray-500" />,
};

function formatBytes(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface Doc {
  id: number;
  documentType: string;
  fileName: string;
  objectPath: string;
  fileSize: number | null;
  mimeType: string | null;
  createdAt: string;
}

export default function StudentDocumentsPage() {
  const params = useParams();
  const studentId = parseInt(params.studentId as string);
  const qc = useQueryClient();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [docType, setDocType] = useState<string>("");
  const [uploading, setUploading] = useState(false);

  const { data: docs, isPending } = useQuery<Doc[]>({
    queryKey: ["student-documents", studentId],
    queryFn: async () => {
      const r = await fetch(`/api/students/${studentId}/documents`);
      if (!r.ok) throw new Error("Failed to fetch");
      return r.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const r = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error("Failed to delete");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["student-documents", studentId] });
      toast({ title: "Document deleted" });
    },
    onError: () => toast({ title: "Error", description: "Could not delete document", variant: "destructive" }),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !docType) {
      toast({ title: "Please select a document type first", variant: "destructive" });
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setUploading(true);
    try {
      // Step 1: Request presigned URL
      const urlRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type || "application/octet-stream" }),
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      // Step 2: Upload directly to GCS
      const putRes = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!putRes.ok) throw new Error("Upload to storage failed");

      // Step 3: Save metadata
      const saveRes = await fetch(`/api/students/${studentId}/documents`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType: docType,
          fileName: file.name,
          objectPath,
          fileSize: file.size,
          mimeType: file.type || "application/octet-stream",
        }),
      });
      if (!saveRes.ok) throw new Error("Failed to save document metadata");

      qc.invalidateQueries({ queryKey: ["student-documents", studentId] });
      toast({ title: "Document uploaded successfully" });
      setDocType("");
      if (fileRef.current) fileRef.current.value = "";
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/students">
          <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Student Documents</h1>
          <p className="text-sm text-muted-foreground">Upload and manage documents for this student</p>
        </div>
      </div>

      {/* Upload Panel */}
      <Card>
        <CardHeader><CardTitle className="text-base">Upload New Document</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 space-y-1.5">
              <Label>Document Type</Label>
              <Select value={docType || undefined} onValueChange={setDocType}>
                <SelectTrigger><SelectValue placeholder="Select document type..." /></SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 space-y-1.5">
              <Label>File</Label>
              <input
                ref={fileRef}
                type="file"
                className="block w-full text-sm text-muted-foreground file:mr-3 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                onChange={handleUpload}
                disabled={uploading}
              />
            </div>
            {uploading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />Uploading...
              </div>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-2">Accepted: PDF, JPG, PNG, DOC, DOCX (max 20MB)</p>
        </CardContent>
      </Card>

      {/* Document List */}
      <Card>
        <CardHeader><CardTitle className="text-base">Uploaded Documents ({docs?.length ?? 0})</CardTitle></CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
          ) : !docs?.length ? (
            <div className="text-center py-12 text-muted-foreground">
              <Upload className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p>No documents uploaded yet</p>
              <p className="text-xs mt-1">Upload birth certificates, admission forms, and other records above</p>
            </div>
          ) : (
            <div className="divide-y">
              {docs.map(doc => (
                <div key={doc.id} className="flex items-center gap-3 py-3">
                  <div className="flex-shrink-0">
                    {DOC_ICONS[doc.documentType] ?? DOC_ICONS["default"]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{doc.fileName}</span>
                      <Badge variant="secondary" className="text-xs flex-shrink-0">{doc.documentType}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {doc.fileSize ? formatBytes(doc.fileSize) : ""} &bull; {new Date(doc.createdAt).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <a href={`/api/storage${doc.objectPath}`} target="_blank" rel="noopener noreferrer" download={doc.fileName}>
                      <Button variant="ghost" size="icon" title="Download">
                        <Download className="h-4 w-4" />
                      </Button>
                    </a>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Document?</AlertDialogTitle>
                          <AlertDialogDescription>This will permanently remove <strong>{doc.fileName}</strong>. This action cannot be undone.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => deleteMutation.mutate(doc.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
