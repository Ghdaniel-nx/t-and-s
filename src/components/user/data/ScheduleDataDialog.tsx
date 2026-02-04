import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar as CalendarIcon, Clock, AlertCircle, Phone } from "lucide-react";
import type { DataBundle } from "@/lib/storage";
import { Input } from "@/components/ui/input";
import { format, addHours, startOfHour } from "date-fns";

interface ScheduleDataDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bundle: DataBundle | null;
  onConfirm: (phoneNumber: string, scheduledFor: Date) => void;
}

export default function ScheduleDataDialog({
  open,
  onOpenChange,
  bundle,
  onConfirm
}: ScheduleDataDialogProps) {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  useEffect(() => {
    if (open) {
      // Set default date to today and time to next hour
      const nextHour = addHours(startOfHour(new Date()), 1);
      setScheduledDate(format(nextHour, 'yyyy-MM-dd'));
      setScheduledTime(format(nextHour, 'HH:00'));
      setPhoneNumber("");
    }
  }, [open]);

  const handleConfirm = () => {
    if (!bundle || !phoneNumber || !scheduledDate || !scheduledTime) return;

    const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`);
    onConfirm(phoneNumber, scheduledFor);
  };

  if (!bundle) return null;

  const isInvalidDate = () => {
    if (!scheduledDate || !scheduledTime) return true;
    const scheduledFor = new Date(`${scheduledDate}T${scheduledTime}`);
    return scheduledFor <= new Date();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            Schedule Data Purchase
          </DialogTitle>
          <DialogDescription>
            Queue a {bundle.name} ({(bundle as any).volume || bundle.size}) purchase for later.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="space-y-3">
            <Label htmlFor="phone">Phone Number</Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="phone"
                placeholder="08012345678"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-3">
              <Label htmlFor="date">Date</Label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  min={format(new Date(), 'yyyy-MM-dd')}
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-3">
              <Label htmlFor="time">Time</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {isInvalidDate() && scheduledDate && scheduledTime && (
            <div className="flex items-center gap-2 text-xs text-destructive p-3 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertCircle className="w-4 h-4" />
              Scheduled time must be in the future.
            </div>
          )}

          <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
            <p className="text-sm font-medium text-foreground">Summary</p>
            <p className="text-xs text-muted-foreground mt-1">
              Purchase will be executed on <strong>{scheduledDate}</strong> at <strong>{scheduledTime}</strong> for <strong>{phoneNumber || 'a phone number'}</strong>.
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Cancel
            </Button>
            <Button
              onClick={handleConfirm}
              disabled={!phoneNumber || isInvalidDate()}
              className="flex-1"
            >
              Schedule Purchase
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}