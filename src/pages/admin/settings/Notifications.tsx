import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import adminApi from "@/lib/adminApi";

type Audience = "general" | "user";

type AdminUserOption = {
  id: string;
  username: string;
  isActive?: boolean;
};

export default function Notifications() {
  const { toast } = useToast();
  const [audience, setAudience] = useState<Audience>("general");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [users, setUsers] = useState<AdminUserOption[]>([]);

  // Load real users from admin API so user-specific notifications target DB users
  useEffect(() => {
    adminApi
      .get("/users")
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : [];
        const mapped: AdminUserOption[] = data.map((u: any) => ({
          id: String(u.id),
          username: u.username ?? u.name ?? `User ${u.id}`,
          isActive: u.isActive,
        }));
        setUsers(mapped);
      })
      .catch((error) => {
        console.error("Failed to load users for notifications", error);
        setUsers([]);
      });
  }, []);

  const handleSend = () => {
    if (!title.trim() || !message.trim()) {
      toast({ variant: "destructive", title: "Missing fields", description: "Title and message are required." });
      return;
    }

    if (audience === "user" && !selectedUserId) {
      toast({ variant: "destructive", title: "Select user", description: "Please select a user to notify." });
      return;
    }

    adminApi.post("/notifications", {
      audience,
      title,
      message,
      user_id: audience === "user" ? selectedUserId : undefined,
    })
      .then(() => {
        toast({ title: "Notification sent" });
        setTitle("");
        setMessage("");
        setSelectedUserId("");
      })
      .catch((error) => {
        toast({
          variant: "destructive",
          title: "Failed to send notification",
          description: error.response?.data?.message || "Please try again.",
        });
      });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notifications</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Broadcast announcements and user-specific notifications.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label>Audience</Label>
            <Select value={audience} onValueChange={(v: Audience) => setAudience(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select audience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">General (all users)</SelectItem>
                <SelectItem value="user">Specific user</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {audience === "user" && (
            <div className="space-y-2">
              <Label>Target user</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a user" />
                </SelectTrigger>
                <SelectContent>
                  {users.length === 0 ? (
                    <SelectItem value="__no_users" disabled>
                      No users found
                    </SelectItem>
                  ) : (
                    users.map((u) => (
                      <SelectItem key={u.id} value={u.id}>
                        {u.username} {u.isActive === false ? "(inactive)" : ""}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. New feature launch"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the notification message users will see..."
              rows={4}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={handleSend}>Send notification</Button>
        </div>
      </div>
    </div>
  );
}
