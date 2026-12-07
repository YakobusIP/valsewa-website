import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { toast } from "@/hooks/useToast";

import { customerService } from "@/services/customer.service";
import { Customer } from "@/types/customer.type";

import { Loader2 } from "lucide-react";

type Props = {
  open: boolean;
  user: Customer | null;
  onClose: () => void;
  onSaved: (userId: number, username: string) => void;
};

export default function EditCustomerUsernameModal({
  open,
  user,
  onClose,
  onSaved
}: Props) {
  const [username, setUsername] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setUsername(user?.username ?? "");
    }
  }, [open, user]);

  const normalizedUsername = username.trim();
  const isValidUsername = normalizedUsername.length >= 3;
  const hasChanged = normalizedUsername !== user?.username;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!user || !isValidUsername || !hasChanged) return;

    setIsSaving(true);

    try {
      await customerService.updateUsername(user.id, normalizedUsername);
      onSaved(user.id, normalizedUsername);
      toast({
        title: "Username updated",
        description: `Username changed to ${normalizedUsername}`
      });
      onClose();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description:
          error instanceof Error ? error.message : "Failed to update username"
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSaving) onClose();
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Username</DialogTitle>
          <DialogDescription>
            Update the username for {user?.username}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customer-username">Username</Label>
            <Input
              id="customer-username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="off"
              disabled={isSaving}
            />
            <p className="text-xs text-muted-foreground">
              Username must be at least 3 characters.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValidUsername || !hasChanged || isSaving}
            >
              {isSaving && <Loader2 className="animate-spin" />}
              {isSaving ? "Saving..." : "Save Username"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
