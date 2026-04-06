import { useState } from "react";
import { useListStaff, useCreateStaff, useUpdateStaff, useDeleteStaff, getListStaffQueryKey } from "@workspace/api-client-react";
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
import { Plus, Pencil, Trash2, Users2, User, Mail, Phone, BookOpen, Hash, Briefcase, KeyRound, Eye, EyeOff, ShieldCheck } from "lucide-react";

const ROLES = ["teacher", "admin", "accountant", "principal", "librarian", "nurse", "other"];

function StaffForm({ initial, onSave, onCancel }: { initial?: Record<string, string>; onSave: (data: Record<string, string>) => void; onCancel: () => void }) {
  const isEdit = !!initial?.name;
  const [form, setForm] = useState<Record<string, string>>({
    name: initial?.name ?? "", email: initial?.email ?? "", phone: initial?.phone ?? "",
    role: initial?.role ?? "teacher", subject: initial?.subject ?? "",
    employeeNumber: initial?.employeeNumber ?? "", status: initial?.status ?? "active",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [field]: e.target.value }));

  const handleSave = () => {
    if (!form.name || !form.role) return;
    const data = { ...form };
    if (!data.password) delete data.password; // don't send empty password
    onSave(data);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5"><Label>Full Name *</Label><Input placeholder="John Kamau" value={form.name} onChange={update("name")} /></div>
        <div className="space-y-1.5"><Label>Employee No.</Label><Input placeholder="EMP-001" value={form.employeeNumber} onChange={update("employeeNumber")} /></div>
        <div className="space-y-1.5"><Label>Email</Label><Input type="email" placeholder="teacher@school.com" value={form.email} onChange={update("email")} /></div>
        <div className="space-y-1.5"><Label>Phone</Label><Input placeholder="+254..." value={form.phone} onChange={update("phone")} /></div>
        <div className="space-y-1.5">
          <Label>Role *</Label>
          <Select value={form.role} onValueChange={(v) => setForm(p => ({ ...p, role: v }))}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{ROLES.map(r => <SelectItem key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5"><Label>Subject (if teacher)</Label><Input placeholder="Mathematics" value={form.subject} onChange={update("subject")} /></div>
        <div className="space-y-1.5 col-span-2">
          <Label>Status</Label>
          <Select value={form.status} onValueChange={(v) => setForm(p => ({ ...p, status: v }))}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="active">Active</SelectItem><SelectItem value="inactive">Inactive</SelectItem></SelectContent>
          </Select>
        </div>
      </div>

      {/* Portal access section */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-indigo-600" />
          <Label className="text-indigo-900 font-semibold text-sm">Teacher Portal Access</Label>
        </div>
        <p className="text-xs text-indigo-700">
          {isEdit
            ? "Leave blank to keep the existing password. Enter a new password to update it."
            : "Set a password so this staff member can log in at the Teacher Portal. Optional — can be added later."}
        </p>
        <div className="space-y-1.5">
          <Label className="text-xs">Portal Password {!isEdit && <span className="text-muted-foreground">(optional)</span>}</Label>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={isEdit ? "Leave blank to keep current" : "Set a login password..."}
              value={form.password}
              onChange={update("password")}
              className="pr-10 bg-white"
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.email && (
            <p className="text-xs text-indigo-600">Login email: <strong>{form.email}</strong></p>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-1 border-t">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSave} disabled={!form.name || !form.role}>Save</Button>
      </div>
    </div>
  );
}

export default function StaffPage() {
  const { data: staff, isPending } = useListStaff();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const createMutation = useCreateStaff();
  const updateMutation = useUpdateStaff();
  const deleteMutation = useDeleteStaff();
  const [addOpen, setAddOpen] = useState(false);
  const [editStaff, setEditStaff] = useState<{ id: number; [key: string]: unknown } | null>(null);
  const [viewStaff, setViewStaff] = useState<{ id: number; [key: string]: unknown } | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListStaffQueryKey() });

  const handleCreate = async (data: Record<string, string>) => {
    try {
      await createMutation.mutateAsync({ data: data as never });
      toast({ title: "Staff member added" });
      setAddOpen(false);
      invalidate();
    } catch { toast({ variant: "destructive", title: "Failed to add staff" }); }
  };

  const handleUpdate = async (data: Record<string, string>) => {
    if (!editStaff) return;
    try {
      await updateMutation.mutateAsync({ id: editStaff.id, data });
      toast({ title: "Staff member updated" });
      setEditStaff(null);
      invalidate();
    } catch { toast({ variant: "destructive", title: "Failed to update" }); }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete ${name}?`)) return;
    try {
      await deleteMutation.mutateAsync({ id });
      toast({ title: "Staff member removed" });
      invalidate();
    } catch { toast({ variant: "destructive", title: "Failed to delete" }); }
  };

  return (
    <div className="space-y-6">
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
            <StaffForm onSave={handleCreate} onCancel={() => setAddOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users2 className="h-5 w-5" /> Staff ({staff?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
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
                {staff.map((s) => (
                  <TableRow
                    key={s.id}
                    className="cursor-pointer hover:bg-muted/60 transition-colors"
                    onClick={() => setViewStaff(s as unknown as { id: number; [key: string]: unknown })}
                  >
                    <TableCell className="font-medium">
                      <div>{s.name}</div>
                      {s.employeeNumber && <div className="text-xs text-muted-foreground">{s.employeeNumber}</div>}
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
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => setEditStaff(s as unknown as { id: number; [key: string]: unknown })}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(s.id, s.name)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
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

      {editStaff && (
        <Dialog open={!!editStaff} onOpenChange={() => setEditStaff(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Edit Staff Member</DialogTitle></DialogHeader>
            <StaffForm initial={editStaff as Record<string, string>} onSave={handleUpdate} onCancel={() => setEditStaff(null)} />
          </DialogContent>
        </Dialog>
      )}

      {viewStaff && (
        <Dialog open={!!viewStaff} onOpenChange={() => setViewStaff(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Staff Profile</DialogTitle>
            </DialogHeader>
            {(() => {
              const vs = viewStaff as Record<string, string>;
              return (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <User className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">{vs.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="capitalize">{vs.role}</Badge>
                    <Badge variant={vs.status === "active" ? "default" : "secondary"}>{vs.status}</Badge>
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
                <Button variant="outline" size="sm" onClick={() => { setViewStaff(null); setEditStaff(viewStaff); }}>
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
