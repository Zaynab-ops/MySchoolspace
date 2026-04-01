import { useState } from "react";
import { 
  useListFeeStructures, 
  useSendSmsReminders,
  useListInvoices
} from "@workspace/api-client-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Send, Loader2, MessageSquare, AlertCircle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SmsRemindersPage() {
  const [selectedFeeStructure, setSelectedFeeStructure] = useState<string>("");
  const [result, setResult] = useState<{sent: number, failed: number, total: number, message: string} | null>(null);
  
  const { data: feeStructures, isPending: feePending } = useListFeeStructures();
  
  // Get stats for the selected fee structure
  const { data: relatedInvoices, isPending: invoicesPending } = useListInvoices(
    { feeStructureId: selectedFeeStructure ? parseInt(selectedFeeStructure) : undefined },
    { query: { enabled: !!selectedFeeStructure } }
  );
  
  const sendMutation = useSendSmsReminders();
  const { toast } = useToast();

  const handleSend = async () => {
    if (!selectedFeeStructure) return;
    
    try {
      const res = await sendMutation.mutateAsync({ 
        data: { feeStructureId: parseInt(selectedFeeStructure) } 
      });
      
      setResult(res);
      toast({ 
        title: "SMS Campaign Complete", 
        description: `Successfully sent ${res.sent} messages.`
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "SMS Campaign Failed",
        description: error.error || "An error occurred while sending messages.",
      });
    }
  };

  const pendingCount = relatedInvoices?.filter(i => i.status !== 'paid').length || 0;
  const isReady = !!selectedFeeStructure && pendingCount > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">SMS Reminders</h1>
        <p className="text-muted-foreground">Send bulk payment reminders to parents with outstanding balances.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Campaign Setup</CardTitle>
            <CardDescription>Select a fee term to target.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Target Fee Structure</label>
              <Select 
                value={selectedFeeStructure} 
                onValueChange={(v) => { setSelectedFeeStructure(v); setResult(null); }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a fee structure..." />
                </SelectTrigger>
                <SelectContent>
                  {feePending ? (
                    <SelectItem value="loading" disabled>Loading...</SelectItem>
                  ) : feeStructures?.length === 0 ? (
                    <SelectItem value="empty" disabled>No fee structures available</SelectItem>
                  ) : (
                    feeStructures?.map(fee => (
                      <SelectItem key={fee.id} value={fee.id.toString()}>
                        {fee.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedFeeStructure && (
              <div className="mt-6 p-4 bg-muted rounded-lg border">
                <h4 className="font-semibold mb-2 flex items-center">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Message Template
                </h4>
                <p className="text-sm text-muted-foreground italic bg-background p-3 rounded border">
                  "Dear Parent, this is a reminder from SchoolFee. Your balance for [Fee Structure] is KES [Balance]. Please pay by [Due Date] to avoid inconvenience. Thank you."
                </p>
              </div>
            )}
          </CardContent>
          <CardFooter>
            <Button 
              className="w-full" 
              size="lg"
              onClick={handleSend}
              disabled={!isReady || sendMutation.isPending}
            >
              {sendMutation.isPending ? (
                <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Sending...</>
              ) : (
                <><Send className="mr-2 h-5 w-5" /> Send Reminders to {pendingCount} Parents</>
              )}
            </Button>
          </CardFooter>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Audience Preview</CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedFeeStructure ? (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  Select a fee structure to see audience stats.
                </div>
              ) : invoicesPending ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 rounded border border-red-100 dark:border-red-900/30">
                    <span className="font-medium">Outstanding Invoices</span>
                    <span className="text-xl font-bold">{pendingCount}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 rounded border border-green-100 dark:border-green-900/30">
                    <span className="font-medium">Fully Paid (Skipped)</span>
                    <span className="text-xl font-bold">{relatedInvoices?.filter(i => i.status === 'paid').length || 0}</span>
                  </div>
                  {pendingCount === 0 && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>No pending invoices</AlertTitle>
                      <AlertDescription>
                        All students have fully paid for this fee structure. No SMS will be sent.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {result && (
            <Card className="border-green-200 shadow-sm overflow-hidden">
              <div className="bg-green-50 dark:bg-green-950/30 px-6 py-4 border-b border-green-100 dark:border-green-900/30 flex items-center">
                <CheckCircle2 className="h-5 w-5 text-green-600 mr-2" />
                <h3 className="font-semibold text-green-800 dark:text-green-400">Delivery Report</h3>
              </div>
              <CardContent className="pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Successfully Sent</span>
                  <span className="font-bold text-green-600">{result.sent}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Failed</span>
                  <span className="font-bold text-red-500">{result.failed}</span>
                </div>
                <div className="flex justify-between border-t pt-2 mt-2">
                  <span className="font-semibold">Total Attempted</span>
                  <span className="font-bold">{result.total}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}