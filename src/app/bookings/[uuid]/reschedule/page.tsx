/** @format */

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { format, parseISO } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Toaster } from "@/components/ui/toaster";

type Booking = {
  id: number;
  uuid: string;
  startTime: string;
  endTime: string;
  status: string;
  eventType: {
    id: number;
    title: string;
    duration: number;
    description: string | null;
    color: string;
  };
  user: {
    id: number;
    name: string | null;
  };
  attendees: Array<{
    name: string;
    email: string;
  }>;
};

export default function PublicReschedulePage() {
  const router = useRouter();
  const params = useParams();
  const uuid = params?.uuid as string;
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [rescheduling, setRescheduling] = useState(false);

  // Fetch booking details
  useEffect(() => {
    if (!uuid) return;

    const fetchBooking = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/bookings/${uuid}`);

        if (response.ok) {
          const data = await response.json();
          setBooking(data.booking);
        } else {
          toast({
            title: "Error",
            description: "Booking not found",
            variant: "destructive",
          });
          setTimeout(() => router.push("/"), 3000);
        }
      } catch (error) {
        console.error("Error fetching booking:", error);
        toast({
          title: "Error",
          description: "Failed to load booking details",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [uuid, router, toast]);

  // Fetch available time slots when date is selected
  useEffect(() => {
    if (!selectedDate || !booking) {
      setAvailableSlots([]);
      setSelectedTime("");
      return;
    }

    const fetchAvailableSlots = async () => {
      setLoadingSlots(true);
      setSelectedTime("");

      try {
        const dateStr = format(selectedDate, "yyyy-MM-dd");

        const response = await fetch(
          `/api/available-slots?` +
            new URLSearchParams({
              userId: booking.user.id.toString(),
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
  }, [selectedDate, booking, toast]);

  const handleReschedule = async () => {
    if (!selectedDate || !selectedTime || !booking) {
      toast({
        title: "Missing Information",
        description: "Please select a date and time",
        variant: "destructive",
      });
      return;
    }

    try {
      setRescheduling(true);

      // Combine selected date and time into ISO datetime strings
      const [hours, minutes] = selectedTime.split(":").map(Number);
      const newStartTime = new Date(selectedDate);
      newStartTime.setHours(hours, minutes, 0, 0);

      const newEndTime = new Date(newStartTime);
      newEndTime.setMinutes(newEndTime.getMinutes() + booking.eventType.duration);

      const response = await fetch(`/api/bookings/${uuid}/reschedule`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          newStartTime: newStartTime.toISOString(),
          newEndTime: newEndTime.toISOString(),
          rescheduleReason: reason || undefined,
        }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Your booking has been rescheduled successfully! Check your email for confirmation.",
        });

        // Redirect to home page after 2 seconds
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description:
            errorData.errors?.message || "Failed to reschedule booking",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error rescheduling:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setRescheduling(false);
    }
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading booking details...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-700 text-lg mb-2">Booking not found</p>
          <p className="text-gray-500 text-sm">Redirecting...</p>
        </div>
      </div>
    );
  }

  if (booking.status === "CANCELLED") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Booking Cancelled
          </h1>
          <p className="text-gray-600 mb-6">
            This booking has been cancelled and cannot be rescheduled.
          </p>
          <Button onClick={() => router.push("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <Toaster />
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Reschedule Your Booking</h1>
            <p className="text-gray-600">
              Select a new date and time for your appointment
            </p>
          </div>

          {/* Current Booking Info */}
          <div
            className="mb-8 border-l-4 p-6 rounded-r-lg"
            style={{ borderColor: booking.eventType.color }}
          >
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">
                  Event:
                </span>
                <p className="text-lg font-semibold text-gray-900">
                  {booking.eventType.title}
                </p>
                {booking.eventType.description && (
                  <p className="text-sm text-gray-600 mt-1">
                    {booking.eventType.description}
                  </p>
                )}
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">
                  Current Time:
                </span>
                <p className="text-gray-900">{formatDateTime(booking.startTime)}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">
                  Duration:
                </span>
                <p className="text-gray-900">{booking.eventType.duration} minutes</p>
              </div>
              <div>
                <span className="text-sm font-medium text-gray-500">With:</span>
                <p className="text-gray-900">
                  {booking.user.name || "Unnamed Host"}
                </p>
              </div>
            </div>
          </div>

          {/* Date Picker */}
          <div className="mb-8">
            <Label className="mb-3 block text-base font-semibold">
              1. Select New Date
            </Label>
            <div className="flex justify-center border rounded-lg p-4 bg-gray-50">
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
            <div className="mb-8">
              <Label className="mb-3 block text-base font-semibold">
                2. Available Times on {format(selectedDate, "MMM d, yyyy")}
              </Label>

              {loadingSlots ? (
                <div className="flex items-center justify-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-500">Loading available times...</p>
                </div>
              ) : availableSlots.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <p className="text-gray-600 font-medium mb-1">
                    No available time slots on this date
                  </p>
                  <p className="text-sm text-gray-500">
                    Please select a different date
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 p-4 border rounded-lg bg-gray-50 max-h-80 overflow-y-auto">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedTime(slot)}
                      className={`px-4 py-3 rounded-md text-sm font-medium transition-all ${
                        selectedTime === slot
                          ? "bg-blue-600 text-white shadow-md scale-105"
                          : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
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
          {selectedTime && (
            <div className="mb-8">
              <Label htmlFor="reason" className="mb-3 block text-base font-semibold">
                3. Reason for Rescheduling (Optional)
              </Label>
              <Textarea
                id="reason"
                placeholder="Let the host know why you need to reschedule..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={255}
                rows={3}
              />
              <p className="text-xs text-gray-500 mt-2">
                {reason.length}/255 characters
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              variant="outline"
              onClick={() => router.back()}
              disabled={rescheduling}
              className="flex-1"
            >
              Go Back
            </Button>
            <Button
              onClick={handleReschedule}
              disabled={!selectedDate || !selectedTime || rescheduling}
              className="flex-1"
            >
              {rescheduling ? "Rescheduling..." : "Confirm Reschedule"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
