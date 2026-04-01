import { useListAuditLogs } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, Clock } from "lucide-react";
import { formatDate } from "@/lib/format";

const ACTION_COLORS: Record<string, string> = {
  CREATE: "bg-green-100 text-green-800",
  UPDATE: "bg-blue-100 text-blue-800",
  DELETE: "bg-red-100 text-red-800",
  UPSERT: "bg-purple-100 text-purple-800",
  SEND_REMINDERS: "bg-yellow-100 text-yellow-800",
  BULK_SMS: "bg-yellow-100 text-yellow-800",
  STK_PUSH: "bg-orange-100 text-orange-800",
};

export default function AuditLogsPage() {
  const { data: logs, isPending } = useListAuditLogs();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-primary" /> Audit Logs
        </h1>
        <p className="text-muted-foreground">Track all actions performed in the system for compliance and data protection.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-4 w-4" /> Recent Activity ({logs?.length ?? 0} records)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-3">{[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : logs && logs.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">{formatDate(log.createdAt)}</TableCell>
                    <TableCell className="text-sm font-mono">{log.actor}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-0.5 rounded text-xs font-semibold ${ACTION_COLORS[log.action] ?? "bg-gray-100 text-gray-700"}`}>
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm">
                      <span className="font-medium">{log.entity}</span>
                      {log.entityId && <span className="text-muted-foreground ml-1">#{log.entityId}</span>}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-xs truncate">{log.details ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <ShieldCheck className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>No audit logs yet. Actions you perform will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
