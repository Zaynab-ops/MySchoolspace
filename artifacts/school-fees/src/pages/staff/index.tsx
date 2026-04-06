import { useState } from "react";
import {
  useListStaff, useCreateStaff, useUpdateStaff, useDeleteStaff,
  useResendStaffInvite, getListStaffQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Pencil, Trash2, Users2, User, Mail, Phone,
  BookOpen, Hash, Briefcase, Send, Copy, CheckCircle2,
} from "lucide-react";

const ROLES = ["teacher", "admin", "accountant", "principal", "librarian", "nurse", "other"];

function StaffForm({
  initial, onSave, onCancel, isSaving,
}: {
  initial?: Record<string, string>;
  onSave: (data: Record<string, string>) => void;
  onCancel: () => void;
  isSaving?: boolean;
}) {
  const isEdit = !!initial?.name;
  const [form, setForm] = useState<Record<string, string>>({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
    role: initial?.role ?? "teacher",
    subject: initial?.subject ?? "",
    employeeNumber: initial?.employeeNumber ?? "",
    status: initial?.status ?? "active",
  });
  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, [field]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Full Name *</Label>
          <Input placeholder="John Kamau" value={form.name} onChange={update("name")} />
        </div>
        <div className="space-y-1.5">
          <Label>Employee No.</Label>
          <Input placeholder="EMP-001" value={form.employeeNumber} onChange={update("employeeNumber")} />
        </div>
        <div className="space-y-1.5">
          <Label>Email {!isEdit && <span className="text-muted-foreground text-xs">(invite will be sent here)</span>}</Label>
          <Input type="email" placeholder="teacher@school.com" value={form.email} onChange={update("email")} />
        </div>
        <div className="space-y-1.5">
          <Label>Phone</Label>
          <Input placeholder="+254..." value={form.phone} onChange={update("phone")} />
        </div>
        <div className="space-y-1.5">
          <Label>Role *</Label>
          <Select value={form.role} onValueChange={(v) => setForm((p) => ({ ...p, role: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {ROLES.map((r) => (
                <SelectItem key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Subject <span className="text-muted-foreground text-xs">(if teacher)</span></Label>
          <Input placeholder="Mathematics" value={form.subject} onChange={update("subject")} />
        </div>
        <div className="space-y-1.5 col-span-2">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(v) => setForm((p) => ({ ...p, status: v }))}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {!isEdit && form.email && (
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 text-sm text-blue-800 flex items-start gap-2">
          <Send className="h-4 w-4 mt-0.5 flex-shrink-0 text-blue-500" />
          <span>A welcome email with an account setup link will be sent to <strong>{form.email}</strong> when you save.</span>
        </div>
      )}

      {!isEdit && !form.email && (
        <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3 text-sm text-amber-800 flex items-start gap-2">
          <Send className="h-4 w-4 mt-0.5 flex-shrink-0 text-amber-500" />
          <span>Add an email address to send this staff member a setup link for the Teacher Portal.</span>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-1 border-t">
        <Button variant="outline" onClick={onCancel} disabled={isSaving}>Cancel</Button>
        <Button onClick={() => onSave(form)} disabled={!form.name || !form.role || isSaving}>
          {isSaving ? "Saving…" : isEdit ? "Save Changes" : "Add Staff Member"}
        </Button>
      </div>
    </div>
  );
}

// ── Setup Link Dialog ──────────────────────────────────────────
function SetupLinkDialog({ setupUrl, staffName, onClose }: { setupUrl: string; staffName: string; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(setupUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-4 w-4 text-blue-600" /> Invite sent to {staffName}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <p className="text-sm text-slate-600">
            A welcome email has been sent (or will be sent once SMTP is configured). You can also share this setup link manually:
          </p>
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5">
            <span className="text-xs text-slate-600 flex-1 break-all font-mono">{setupUrl}</span>
            <button
              onClick={copy}
              className="flex-shrink-0 text-blue-600 hover:text-blue-700 transition-colors"
              title="Copy link"
            >
              {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-xs text-slate-400">This link expires in 48 hours.</p>
        </div>
        <div className="flex justify-end">
          <Button onClick={onClose} size="sm">Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function StaffPage() {
  const { data: staff, isPending } = useListStaff();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateStaff();
  const updateMutation = useUpdateStaff();
  const deleteMutation = useDeleteStaff();
  const resendInviteMutation = useResendStaffInvite();

  const [addOpen, setAddOpen] = useState(false);
  const [editStaff, setEditStaff] = useState<{ id: number; [key: string]: unknown } | null>(null);
  const [viewStaff, setViewStaff] = useState<{ id: number; [key: string]: unknown } | null>(null);
  const [pendingSetupUrl, setPendingSetupUrl] = useState<{ url: string; name: string } | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });

  const handleCreate = async (data: Record<string, string>) => {
    try {
      const result = await createMutation.mutateAsync({ data: data as never });
      setAddOpen(false);
      invalidate();
      if ((result as any).setupUrl) {
        if ((result as any).emailSent) {
          toast({ title: `Invite sent to ${data.email}`, description: "They'll receive an email with a setup link." });
        } else {
          // No email configured — show the link
          setPendingSetupUrl({ url: (result as any).setupUrl, name: data.name });
        }
      } else {
        toast({ title: "Staff member added" });
      }
    } catch {
      toast({ variant: "destructive", title: "Failed to add staff member" });
    }
  };

  const handleUpdate = async (data: Record<string, string>) => {
    if (!editStaff) return;
    try {
      await updateMutation.mutateAsync({ id: editStaff.id, data });
      toast({ title: "Staff member updated" });
      setEditStaff(null);
      invalidate();
    } catch {
      toast({ variant: "destructive", title: "Failed to update" });
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete ${name}? This cannot be undone.`)) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast({ title: "Staff member removed" });
      invalidate();
    } catch {
      toast({ variant: "destructive", title: "Failed to delete" });
    }
  };

  const handleResendInvite = async (id: number, name: string) => {
    try {
      const result = await resendInviteMutation.mutateAsync({ id });
      if ((result as any).emailSent) {
        toast({ title: `Invite resent to ${name}`, description: "A new setup email has been sent." });
      } else {
        setPendingSetupUrl({ url: (result as any).setupUrl, name });
      }
      invalidate();
    } catch (err: any) {
      toast({ variant: "destructive", title: "Failed to resend invite", description: err?.message ?? "" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Setup link dialog (shown when SMTP not configured) */}
      {pendingSetupUrl && (
        <SetupLinkDialog
          setupUrl={pendingSetupUrl.url}
          staffName={pendingSetupUrl.name}
          onClose={() => setPendingSetupUrl(null)}
        />
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Staff Management</h1>
          <p className="text-muted-foreground">Manage all school staff members</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Add Staff</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Add Staff Member</DialogTitle></DialogHeader>
            <StaffForm
              onSave={handleCreate}
              onCancel={() => setAddOpen(false)}
              isSaving={createMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users2 className="h-5 w-5" /> Staff ({staff?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : staff && staff.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staff.map((s) => {
                  const hasPwd = (s as any).hasPassword;
                  const pendingInvite = (s as any).pendingInvite;
                  return (
                    <TableRow
                      key={s.id}
                      className="cursor-pointer hover:bg-muted/60 transition-colors"
                      onClick={() => setViewStaff(s as unknown as { id: number; [key: string]: unknown })}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div>
                            <div>{s.name}</div>
                            {s.employeeNumber && (
                              <div className="text-xs text-muted-foreground">{s.employeeNumber}</div>
                            )}
                          </div>
                          {/* Pending badge */}
                          {!hasPwd && s.email && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 whitespace-nowrap">
                              Pending setup
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="secondary">{s.role}</Badge></TableCell>
                      <TableCell className="text-muted-foreground">{s.subject ?? "—"}</TableCell>
                      <TableCell className="text-sm">
                        {s.email && <div>{s.email}</div>}
                        {s.phone && <div className="text-muted-foreground">{s.phone}</div>}
                      </TableCell>
                      <TableCell>
                        <Badge variant={s.status === "active" ? "default" : "secondary"}>{s.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2 items-center">
                          {/* Resend invite — only for pending staff with email */}
                          {!hasPwd && s.email && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 gap-1.5 text-xs"
                              onClick={() => handleResendInvite(s.id, s.name)}
                              disabled={resendInviteMutation.isPending}
                              title="Resend invite email"
                            >
                              <Send className="h-3.5 w-3.5" />
                              Resend invite
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditStaff(s as unknown as { id: number; [key: string]: unknown })}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => handleDelete(s.id, s.name)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Users2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No staff members yet. Add your first staff member.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit dialog */}
      {editStaff && (
        <Dialog open={!!editStaff} onOpenChange={() => setEditStaff(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Edit Staff Member</DialogTitle></DialogHeader>
            <StaffForm
              initial={editStaff as Record<string, string>}
              onSave={handleUpdate}
              onCancel={() => setEditStaff(null)}
              isSaving={updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* View profile dialog */}
      {viewStaff && (
        <Dialog open={!!viewStaff} onOpenChange={() => setViewStaff(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Staff Profile</DialogTitle></DialogHeader>
            {(() => {
              const vs = viewStaff as Record<string, any>;
              const hasPwd = vs.hasPassword;
              return (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <User className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold">{vs.name}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <Badge variant="secondary" className="capitalize">{vs.role}</Badge>
                        <Badge variant={vs.status === "active" ? "default" : "secondary"}>{vs.status}</Badge>
                        {!hasPwd && vs.email && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                            Pending setup
                          </span>
                        )}
                        {hasPwd && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200">
                            Portal active
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Separator />
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    {vs.employeeNumber && (
                      <div className="flex items-center gap-3">
                        <Hash className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Employee Number</p>
                          <p className="font-medium">{vs.employeeNumber}</p>
                        </div>
                      </div>
                    )}
                    {vs.subject && (
                      <div className="flex items-center gap-3">
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Subject</p>
                          <p className="font-medium">{vs.subject}</p>
                        </div>
                      </div>
                    )}
                    {vs.email && (
                      <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <p className="font-medium">{vs.email}</p>
                        </div>
                      </div>
                    )}
                    {vs.phone && (
                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Phone</p>
                          <p className="font-medium">{vs.phone}</p>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-3">
                      <Briefcase className="h-4 w-4 text-muted-foreground" />
                      <div>
                        <p className="text-xs text-muted-foreground">Role</p>
                        <p className="font-medium capitalize">{vs.role}</p>
                      </div>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-end gap-2">
                    {!hasPwd && vs.email && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-blue-600 border-blue-200 hover:bg-blue-50 gap-1.5"
                        onClick={() => { setViewStaff(null); handleResendInvite(vs.id, vs.name); }}
                      >
                        <Send className="h-3.5 w-3.5" /> Resend invite
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => { setViewStaff(null); setEditStaff(viewStaff); }}
                    >
                      <Pencil className="h-4 w-4 mr-2" /> Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setViewStaff(null)}>Close</Button>
                  </div>
                </div>
              );
            })()}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
