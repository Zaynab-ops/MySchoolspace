import { Link, useLocation, useParams } from "wouter";
import { useGetStudent, useListInvoices } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Edit, FolderOpen, User, Phone, Mail, Calendar, BookOpen, Hash, Users } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/format";
import { InvoiceStatusBadge } from "@/pages/invoices/index";

function InfoRow({ label, value, icon }: { label: string; value?: string | null; icon?: React.ReactNode }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 py-2">
      <div className="w-5 mt-0.5 text-muted-foreground flex-shrink-0">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
        <p className="font-medium text-sm mt-0.5">{value}</p>
      </div>
    </div>
  );
}

export default function StudentProfilePage() {
  const params = useParams();
  const id = parseInt(params.id as string);
  const [, setLocation] = useLocation();

  const { data: student, isPending, error } = useGetStudent(id);
  const { data: invoices, isPending: invoicesPending } = useListInvoices({ studentId: id });

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1 space-y-4">
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
          </div>
          <div className="lg:col-span-2">
            <Skeleton className="h-80 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <User className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p>Student not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => setLocation("/students")}>Back to Students</Button>
      </div>
    );
  }

  const totalBilled = invoices?.reduce((sum, inv) => sum + Number(inv.amount), 0) ?? 0;
  const totalPaid = invoices?.reduce((sum, inv) => sum + Number(inv.amountPaid), 0) ?? 0;
  const totalBalance = totalBilled - totalPaid;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/students">
          <Button variant="ghost" size="sm" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Students
          </Button>
        </Link>
        <div className="flex-1" />
        <Link href={`/students/${id}/edit`}>
          <Button variant="outline" size="sm" className="gap-2">
            <Edit className="h-4 w-4" /> Edit
          </Button>
        </Link>
        <Link href={`/students/${id}/documents`}>
          <Button variant="outline" size="sm" className="gap-2">
            <FolderOpen className="h-4 w-4" /> Documents
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center pb-4 border-b">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                  <User className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-xl font-bold">{student.name}</h2>
                <Badge variant="secondary" className="mt-1">{student.class}{student.stream ? ` · ${student.stream}` : ""}</Badge>
                {(() => {
                  const cls = student.class;
                  const isPP = cls === "PP1" || cls === "PP2";
                  const gradeNum = Number(cls.replace(/\D/g, ""));
                  const label = isPP ? "Pre-Primary" : gradeNum <= 6 ? "Primary" : gradeNum <= 9 ? "Junior Secondary" : "Senior Secondary";
                  const style = isPP ? "bg-green-100 text-green-800 border-green-200" : gradeNum >= 10 ? "bg-violet-100 text-violet-800 border-violet-200" : gradeNum >= 7 ? "bg-blue-100 text-blue-800 border-blue-200" : "bg-sky-100 text-sky-800 border-sky-200";
                  return <span className={`mt-1 text-[10px] font-bold px-2 py-0.5 rounded border ${style}`}>{label}</span>;
                })()}
                <p className="text-xs text-muted-foreground font-mono mt-2">{student.admissionNumber}</p>
              </div>
              <div className="pt-2 divide-y">
                <InfoRow label="Gender" value={student.gender} icon={<User className="h-4 w-4" />} />
                <InfoRow label="Date of Birth" value={student.dateOfBirth ? formatDate(student.dateOfBirth) : null} icon={<Calendar className="h-4 w-4" />} />
                <InfoRow label="Admission Date" value={student.admissionDate ? formatDate(student.admissionDate) : null} icon={<Calendar className="h-4 w-4" />} />
                <InfoRow label="Stream" value={student.stream} icon={<BookOpen className="h-4 w-4" />} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2"><Users className="h-4 w-4" /> Parent / Guardian</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              <InfoRow label="Name" value={student.parentName} icon={<User className="h-4 w-4" />} />
              <InfoRow label="Phone" value={student.parentPhone} icon={<Phone className="h-4 w-4" />} />
              <InfoRow label="Email" value={student.parentEmail} icon={<Mail className="h-4 w-4" />} />
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wide">Total Billed</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold">{formatCurrency(totalBilled)}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wide">Total Paid</CardTitle></CardHeader>
              <CardContent><p className="text-xl font-bold text-green-600">{formatCurrency(totalPaid)}</p></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wide">Balance</CardTitle></CardHeader>
              <CardContent><p className={`text-xl font-bold ${totalBalance > 0 ? "text-red-600" : "text-green-600"}`}>{formatCurrency(totalBalance)}</p></CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Invoices</CardTitle>
              <Link href={`/invoices?studentId=${id}`}>
                <Button variant="ghost" size="sm" className="text-primary text-xs gap-1">View all</Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {invoicesPending ? (
                <div className="p-4 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : !invoices || invoices.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground text-sm">No invoices found for this student.</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fee Structure</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Paid</TableHead>
                      <TableHead>Balance</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Due Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((inv) => {
                      const balance = Number(inv.amount) - Number(inv.amountPaid);
                      return (
                        <Link key={inv.id} href={`/invoices/${inv.id}`}>
                          <TableRow className="cursor-pointer hover:bg-muted/60 transition-colors">
                            <TableCell className="font-medium">{inv.feeStructureName}</TableCell>
                            <TableCell>{formatCurrency(Number(inv.amount))}</TableCell>
                            <TableCell className="text-green-600">{formatCurrency(Number(inv.amountPaid))}</TableCell>
                            <TableCell className={balance > 0 ? "text-red-600 font-semibold" : "text-green-600"}>{formatCurrency(balance)}</TableCell>
                            <TableCell><InvoiceStatusBadge status={inv.status as "pending" | "partial" | "paid"} /></TableCell>
                            <TableCell className="text-muted-foreground text-sm">{inv.dueDate ? formatDate(inv.dueDate) : "—"}</TableCell>
                          </TableRow>
                        </Link>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
