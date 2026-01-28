import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Gift, Search, User, Check } from "lucide-react";
import { storage, type User as UserType, type DataBundle } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface GiftDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bundle: DataBundle | null;
  onConfirm: (recipientId: string) => void;
}

export default function GiftDataDialog({ 
  open, 
  onOpenChange, 
  bundle, 
  onConfirm 
}: GiftDataDialogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState<UserType[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);

  useEffect(() => {
    if (open) {
      // Get all friends (can only gift to friends)
      const friends = storage.getFriends();
      setUsers(friends);
      setSelectedUser(null);
      setSearchQuery("");
    }
  }, [open]);

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleConfirm = () => {
    if (!selectedUser) return;
    onConfirm(selectedUser.id);
  };

  if (!bundle) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-primary" />
            Gift Data
          </DialogTitle>
          <DialogDescription>
            Send {bundle.name} ({bundle.size}GB) to a friend
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search friends..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* User list */}
          <div className="max-h-[300px] overflow-y-auto space-y-2">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <button
                  key={user.id}
                  onClick={() => setSelectedUser(user)}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-xl transition-all",
                    selectedUser?.id === user.id
                      ? "bg-primary/10 border-2 border-primary"
                      : "bg-secondary hover:bg-secondary/80 border-2 border-transparent"
                  )}
                >
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-foreground">{user.username}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  {selectedUser?.id === user.id && (
                    <Check className="w-5 h-5 text-primary" />
                  )}
                </button>
              ))
            ) : (
              <div className="text-center py-8">
                <Gift className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">
                  {users.length === 0 
                    ? "You need friends to gift data. Add friends first!" 
                    : "No friends found"}
                </p>
              </div>
            )}
          </div>

          {/* Selected user preview */}
          {selectedUser && (
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <p className="text-sm text-foreground">
                Sending <strong>{bundle.size}GB</strong> to{" "}
                <strong>{selectedUser.username}</strong>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                They will receive the data instantly
              </p>
            </div>
          )}

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={!selectedUser} className="flex-1">
              <Gift className="w-4 h-4" />
              Send Gift
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
