import { useState, useEffect } from "react";
import { useSendSmsReminders, useSendBulkSms, useListSmsLogs, useListFeeStructures, useListStudents, getListSmsLogsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Send, MessageSquare, History, Loader2, Calendar, Info } from "lucide-react";
import { formatDate } from "@/lib/format";

export default function SmsRemindersPage() {
  const { data: feeStructures } = useListFeeStructures();
  const { data: students } = useListStudents();
  const { data: smsLogs, isPending: logsPending } = useListSmsLogs();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const remindersMutation = useSendSmsReminders();
  const bulkMutation = useSendBulkSms();

  const [selectedFee, setSelectedFee] = useState("");
  const [channel, setChannel] = useState("sms");
  const [bulkMessage, setBulkMessage] = useState("");
  const [bulkClass, setBulkClass] = useState("all");
  const [dueDateOverride, setDueDateOverride] = useState("");

  const classes = [...new Set(students?.map((s) => s.class) ?? [])].sort();

  // When fee structure changes, pre-fill due date from that structure
  const selectedFeeStructure = feeStructures?.find((f) => String(f.id) === selectedFee);
  useEffect(() => {
    if (selectedFeeStructure?.dueDate) {
      // Format as YYYY-MM-DD for the date input
      const d = new Date(selectedFeeStructure.dueDate);
      const iso = d.toISOString().split("T")[0];
      setDueDateOverride(iso);
    } else {
      setDueDateOverride("");
    }
  }, [selectedFee, selectedFeeStructure?.dueDate]);

  // Build live message preview
  const previewDueDate = dueDateOverride
    ? new Date(dueDateOverride).toLocaleDateString("en-KE", { day: "numeric", month: "long", year: "numeric" })
    : "[due date]";
  const previewFeeName = selectedFeeStructure?.name ?? "[Fee Name]";
  const messagePreview = `Dear Parent, your child's ${previewFeeName} fee balance is KES [balance]. Please pay by ${previewDueDate}. Thank you.`;

  const handleSendReminders = async () => {
    if (!selectedFee) { toast({ variant: "destructive", title: "Select a fee structure" }); return; }
    try {
      const result = await remindersMutation.mutateAsync({
        data: {
          feeStructureId: parseInt(selectedFee),
          channel: channel as "sms" | "whatsapp",
          dueDate: dueDateOverride || undefined,
        },
      });
      toast({ title: "Reminders sent!", description: `${result.sent} sent, ${result.failed} failed out of ${result.total} parents.` });
      queryClient.invalidateQueries({ queryKey: getListSmsLogsQueryKey() });
    } catch { toast({ variant: "destructive", title: "Failed to send reminders" }); }
  };

  const handleBulkSend = async () => {
    if (!bulkMessage) { toast({ variant: "destructive", title: "Enter a message" }); return; }
    try {
      const result = await bulkMutation.mutateAsync({ data: { message: bulkMessage, class: bulkClass === "all" ? undefined : bulkClass, channel: channel as "sms" | "whatsapp" } });
      toast({ title: "Bulk message sent!", description: `${result.sent} sent, ${result.failed} failed out of ${result.total} recipients.` });
      setBulkMessage("");
      queryClient.invalidateQueries({ queryKey: getListSmsLogsQueryKey() });
    } catch { toast({ variant: "destructive", title: "Failed to send" }); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">SMS & Messaging</h1>
        <p className="text-muted-foreground">Send fee reminders and bulk messages to parents</p>
      </div>

      <Tabs defaultValue="reminders">
        <TabsList>
          <TabsTrigger value="reminders"><Send className="mr-2 h-4 w-4" />Fee Reminders</TabsTrigger>
          <TabsTrigger value="bulk"><MessageSquare className="mr-2 h-4 w-4" />Bulk Message</TabsTrigger>
          <TabsTrigger value="history"><History className="mr-2 h-4 w-4" />History</TabsTrigger>
        </TabsList>

        <TabsContent value="reminders" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Send Fee Payment Reminders</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Fee Structure *</Label>
                  <Select value={selectedFee || undefined} onValueChange={setSelectedFee}>
                    <SelectTrigger><SelectValue placeholder="Select fee structure" /></SelectTrigger>
                    <SelectContent>
                      {feeStructures?.map((f) => (
                        <SelectItem key={f.id} value={String(f.id)}>{f.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Channel</Label>
                  <Select value={channel} onValueChange={setChannel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Due date field */}
              <div className="space-y-1.5">
                <Label htmlFor="due-date" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  Payment Due Date
                </Label>
                <Input
                  id="due-date"
                  type="date"
                  value={dueDateOverride}
                  onChange={(e) => setDueDateOverride(e.target.value)}
                  className="max-w-xs"
                />
                {selectedFeeStructure && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    Pre-filled from the selected fee structure. Edit to override in the reminder message.
                  </p>
                )}
                {!selectedFeeStructure && (
                  <p className="text-xs text-muted-foreground">
                    Select a fee structure above to pre-fill the due date, or enter a custom date.
                  </p>
                )}
              </div>

              {/* Live preview */}
              <div className="bg-muted/50 border rounded-lg p-4 text-sm">
                <p className="font-medium text-muted-foreground mb-1.5">Message Preview:</p>
                <p className="text-foreground leading-relaxed">{messagePreview}</p>
              </div>

              <p className="text-sm text-muted-foreground">
                Reminders will only be sent to parents with <strong>pending or partial</strong> invoices for the selected fee.
              </p>

              <Button
                onClick={handleSendReminders}
                disabled={remindersMutation.isPending || !selectedFee}
                className="w-full"
              >
                {remindersMutation.isPending
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</>
                  : <><Send className="mr-2 h-4 w-4" />Send Reminders</>}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bulk" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Send Bulk Message</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Target Class</Label>
                  <Select value={bulkClass} onValueChange={setBulkClass}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Classes</SelectItem>
                      {classes.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Channel</Label>
                  <Select value={channel} onValueChange={setChannel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Message * <span className="text-muted-foreground text-xs">(Use {"{student}"} to personalise by student name)</span></Label>
                <Textarea
                  placeholder="Dear Parent of {student}, school opens on Monday. Please ensure fees are paid. Thank you."
                  rows={4}
                  value={bulkMessage}
                  onChange={(e) => setBulkMessage(e.target.value)}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground">{bulkMessage.length} characters</p>
              </div>
              <Button onClick={handleBulkSend} disabled={bulkMutation.isPending || !bulkMessage} className="w-full">
                {bulkMutation.isPending
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</>
                  : <><MessageSquare className="mr-2 h-4 w-4" />Send to {bulkClass === "all" ? "All Parents" : bulkClass}</>}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <Card>
            <CardHeader><CardTitle>Message History</CardTitle></CardHeader>
            <CardContent>
              {logsPending ? (
                <div className="space-y-3">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
              ) : smsLogs && smsLogs.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead className="text-center">Sent</TableHead>
                      <TableHead className="text-center">Failed</TableHead>
                      <TableHead>Triggered By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {smsLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDate(log.createdAt)}</TableCell>
                        <TableCell><Badge variant="outline">{log.channel.toUpperCase()}</Badge></TableCell>
                        <TableCell className="max-w-xs truncate text-sm">{log.message}</TableCell>
                        <TableCell className="text-center text-green-600 font-medium">{log.sent}</TableCell>
                        <TableCell className="text-center text-red-600 font-medium">{log.failed}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{log.triggeredBy ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : <div className="text-center py-10 text-muted-foreground">No messages sent yet.</div>}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
