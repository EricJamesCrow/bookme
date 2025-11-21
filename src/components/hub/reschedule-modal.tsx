/** @format */

"use client";

import { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc/client";

type Booking = {
  id: number;
  uuid: string;
  name: string;
  email: string;
  startTime: string;
  endTime: string;
  eventType: {
    id: number;
    title: string;
    duration: number;
    slug: string;
  };
  userId: number;
};

interface RescheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: Booking;
  onSuccess: () => void;
}

export default function RescheduleModal({
  open,
  onOpenChange,
  booking,
  onSuccess,
}: RescheduleModalProps) {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      setSelectedDate(undefined);
      setSelectedTime("");
      setReason("");
      setAvailableSlots([]);
    }
  }, [open]);

  // Fetch available time slots when date is selected
  useEffect(() => {
    if (!selectedDate) {
      setAvailableSlots([]);
      setSelectedTime("");
      return;
    }

    const fetchAvailableSlots = async () => {
      setLoadingSlots(true);
      setSelectedTime("");

      try {
        // Format date as YYYY-MM-DD for the API
        const dateStr = format(selectedDate, "yyyy-MM-dd");

        // Call the public API endpoint that checks availability
        const response = await fetch(
          `/api/available-slots?` +
          new URLSearchParams({
            userId: booking.userId.toString(),
            eventTypeId: booking.eventType.id.toString(),
            date: dateStr,
          })
        );

        if (response.ok) {
          const data = await response.json();
          setAvailableSlots(data.slots || []);
        } else {
          console.error("Failed to fetch available slots");
          setAvailableSlots([]);
          toast({
            title: "Error",
            description: "Failed to load available time slots",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error fetching slots:", error);
        setAvailableSlots([]);
        toast({
          title: "Error",
          description: "Failed to load available time slots",
          variant: "destructive",
        });
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchAvailableSlots();
  }, [selectedDate, booking.userId, booking.eventType.id, toast]);

  // tRPC mutation for rescheduling
  const rescheduleMutation = trpc.viewer.bookings.reschedule.useMutation({
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Booking rescheduled successfully",
      });
      onSuccess();
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reschedule booking",
        variant: "destructive",
      });
    },
  });

  const handleReschedule = () => {
    if (!selectedDate || !selectedTime) {
      toast({
        title: "Missing Information",
        description: "Please select a date and time",
        variant: "destructive",
      });
      return;
    }

    // Combine selected date and time into ISO datetime strings
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const newStartTime = new Date(selectedDate);
    newStartTime.setHours(hours, minutes, 0, 0);

    const newEndTime = new Date(newStartTime);
    newEndTime.setMinutes(newEndTime.getMinutes() + booking.eventType.duration);

    rescheduleMutation.mutate({
      id: booking.id,
      newStartTime: newStartTime.toISOString(),
      newEndTime: newEndTime.toISOString(),
      reason: reason || undefined,
    });
  };

  const formatDateTime = (dateString: string) => {
    try {
      const date = parseISO(dateString);
      return format(date, "EEE, MMM d, yyyy 'at' h:mm a");
    } catch {
      return dateString;
    }
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    return format(date, "h:mm a");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Reschedule Booking</DialogTitle>
          <DialogDescription>
            Select a new date and time for this appointment
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Current Booking Info */}
          <div className="bg-gray-50 rounded-lg p-4 space-y-2">
            <div>
              <span className="text-sm font-medium text-gray-500">Current Time:</span>
              <p className="text-gray-900">{formatDateTime(booking.startTime)}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Event:</span>
              <p className="text-gray-900">{booking.eventType.title}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Duration:</span>
              <p className="text-gray-900">{booking.eventType.duration} minutes</p>
            </div>
          </div>

          {/* Date Picker */}
          <div>
            <Label className="mb-2 block">Select New Date</Label>
            <div className="flex justify-center border rounded-lg p-2">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                disabled={(date) => date < new Date()}
                className="rounded-md"
              />
            </div>
          </div>

          {/* Time Slot Selector */}
          {selectedDate && (
            <div>
              <Label className="mb-2 block">
                Available Times on {format(selectedDate, "MMM d, yyyy")}
              </Label>

              {loadingSlots ? (
                <div className="flex items-center justify-center py-8">
                  <p className="text-gray-500">Loading available times...</p>
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">No available time slots on this date</p>
                  <p className="text-sm text-gray-400 mt-1">Please select a different date</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto p-2 border rounded-lg">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedTime(slot)}
                      className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                        selectedTime === slot
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {formatTime(slot)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reason (Optional) */}
          <div>
            <Label htmlFor="reason" className="mb-2 block">
              Reason for Rescheduling (Optional)
            </Label>
            <Textarea
              id="reason"
              placeholder="Let the attendee know why you're rescheduling..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={255}
              rows={3}
            />
            <p className="text-xs text-gray-500 mt-1">{reason.length}/255 characters</p>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={rescheduleMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleReschedule}
            disabled={!selectedDate || !selectedTime || rescheduleMutation.isPending}
          >
            {rescheduleMutation.isPending ? "Rescheduling..." : "Confirm Reschedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
