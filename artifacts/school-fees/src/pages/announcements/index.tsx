import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetAnnouncements,
  useCreateAnnouncement,
  useDeleteAnnouncement,
  getGetAnnouncementsQueryKey,
  useGetMe,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Megaphone, Plus, Trash2, Loader2, Star } from "lucide-react";
import { Switch } from "@/components/ui/switch";

export default function AnnouncementsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: me } = useGetMe();
  const { data: announcements, isPending } = useGetAnnouncements();
  const createMutation = useCreateAnnouncement();
  const deleteMutation = useDeleteAnnouncement();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("all");
  const [pinned, setPinned] = useState(false);

  const resetForm = () => { setTitle(""); setBody(""); setAudience("all"); setPinned(false); };

  const handleCreate = () => {
    if (!title.trim() || !body.trim()) return;
    createMutation.mutate(
      {
        title,
        body,
        authorName: me?.name ?? "Admin",
        authorRole: "admin",
        targetAudience: audience,
        isPinned: pinned,
      },
      {
        onSuccess: () => {
          toast({ title: "Announcement posted successfully" });
          setOpen(false);
          resetForm();
          queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
        },
        onError: () => toast({ title: "Failed to post announcement", variant: "destructive" }),
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast({ title: "Announcement deleted" });
        queryClient.invalidateQueries({ queryKey: getGetAnnouncementsQueryKey() });
      },
      onError: () => toast({ title: "Failed to delete", variant: "destructive" }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-primary" /> Announcements
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Post and manage school-wide announcements</p>
        </div>
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> New Announcement</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Post a New Announcement</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input placeholder="Announcement title..." value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Message *</Label>
                <Textarea placeholder="Write your announcement here..." value={body} onChange={(e) => setBody(e.target.value)} rows={5} />
              </div>
              <div className="space-y-2">
                <Label>Target Audience</Label>
                <Select value={audience} onValueChange={setAudience}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Everyone</SelectItem>
                    <SelectItem value="parents">Parents Only</SelectItem>
                    <SelectItem value="teachers">Teachers Only</SelectItem>
                    <SelectItem value="students">Students Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3">
                <Switch id="pinned" checked={pinned} onCheckedChange={setPinned} />
                <Label htmlFor="pinned" className="cursor-pointer">Pin this announcement (shows at top)</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button
                onClick={handleCreate}
                disabled={createMutation.isPending || !title.trim() || !body.trim()}
              >
                {createMutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Posting...</> : "Post Announcement"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isPending ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : !announcements || announcements.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Megaphone className="h-12 w-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground font-medium">No announcements yet</p>
            <p className="text-sm text-muted-foreground mt-1">Click "New Announcement" to post your first one</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann) => (
            <Card key={ann.id} className={ann.isPinned ? "border-primary/30 bg-primary/5" : ""}>
              <CardContent className="pt-5 pb-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {ann.isPinned === 1 && <Star className="h-4 w-4 text-primary fill-primary flex-shrink-0" />}
                      <h3 className="font-semibold text-base text-slate-800">{ann.title}</h3>
                      <Badge variant="outline" className="text-xs capitalize">{ann.targetAudience}</Badge>
                    </div>
                    <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">{ann.body}</p>
                    <p className="text-xs text-muted-foreground mt-3">
                      Posted by <span className="font-medium">{ann.authorName}</span> ({ann.authorRole}) ·{" "}
                      {new Date(ann.createdAt).toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10 flex-shrink-0"
                    onClick={() => handleDelete(ann.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
