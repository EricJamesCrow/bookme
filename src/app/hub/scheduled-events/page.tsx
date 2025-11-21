/** @format */

"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { format } from "date-fns";
import RescheduleModal from "@/components/hub/reschedule-modal";

type Booking = {
  id: number;
  uuid: string;
  name: string;
  email: string;
  message: string | null;
  startTime: string;
  endTime: string;
  status: string;
  userId: number;
  eventType: {
    id: number;
    title: string;
    duration: number;
    color: string;
    slug: string;
  };
  attendees: Array<{
    name: string;
    email: string;
    timeZone: string;
  }>;
};

type FilterType = "upcoming" | "past" | "cancelled";

export default function ScheduledEvents() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { toast } = useToast();

  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<FilterType>("upcoming");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated" && session?.user) {
      fetchBookings();
    }
  }, [status, session, router, filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const userId = (session?.user as any)?.id;

      if (!userId) {
        console.error("User ID not found in session");
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/bookings?userId=${userId}&status=${filter}`);

      if (response.ok) {
        const data = await response.json();
        setBookings(data.bookings || []);
      } else {
        toast({
          title: "Error",
          description: "Failed to load bookings",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast({
        title: "Error",
        description: "Failed to load bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    try {
      setCancelling(true);

      const response = await fetch(`/api/bookings?id=${selectedBooking.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Booking cancelled successfully",
        });

        // Refresh bookings list
        fetchBookings();
        setCancelDialogOpen(false);
        setSelectedBooking(null);
      } else {
        const errorData = await response.json();
        toast({
          title: "Error",
          description: errorData.errors?.message || "Failed to cancel booking",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setCancelling(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, "EEE, MMM d, yyyy 'at' h:mm a");
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-500">Loading scheduled events...</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Scheduled Events</h1>
        <p className="text-gray-600">View and manage your bookings</p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 border-b">
        <div className="flex space-x-8">
          <button
            onClick={() => setFilter("upcoming")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              filter === "upcoming"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Upcoming
          </button>
          <button
            onClick={() => setFilter("past")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              filter === "past"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Past
          </button>
          <button
            onClick={() => setFilter("cancelled")}
            className={`pb-4 px-1 border-b-2 font-medium text-sm transition-colors ${
              filter === "cancelled"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            Cancelled
          </button>
        </div>
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <p className="text-gray-500 text-lg mb-2">No {filter} bookings</p>
          <p className="text-gray-400 text-sm">
            {filter === "upcoming"
              ? "You don't have any upcoming bookings scheduled."
              : filter === "past"
                ? "No past bookings found."
                : "No cancelled bookings found."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-1 h-12 rounded"
                      style={{ backgroundColor: booking.eventType.color }}
                    />
                    <div>
                      <h3 className="font-semibold text-lg">{booking.eventType.title}</h3>
                      <p className="text-sm text-gray-600">
                        {booking.eventType.duration} minutes
                      </p>
                    </div>
                  </div>

                  <div className="ml-6 space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span className="text-gray-700">{formatDateTime(booking.startTime)}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                      <span className="text-gray-700">{booking.attendees[0]?.name}</span>
                      <span className="text-gray-500">({booking.attendees[0]?.email})</span>
                    </div>

                    {booking.message && (
                      <div className="flex items-start gap-2 mt-2">
                        <svg
                          className="w-4 h-4 text-gray-400 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                          />
                        </svg>
                        <span className="text-gray-600 italic">{booking.message}</span>
                      </div>
                    )}

                    <div className="mt-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          booking.status === "ACCEPTED"
                            ? "bg-green-100 text-green-800"
                            : booking.status === "PENDING"
                              ? "bg-yellow-100 text-yellow-800"
                              : booking.status === "CANCELLED"
                                ? "bg-red-100 text-red-800"
                                : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {booking.status}
                      </span>
                    </div>
                  </div>
                </div>

                {filter === "upcoming" && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedBooking(booking);
                        setRescheduleDialogOpen(true);
                      }}
                    >
                      Reschedule
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedBooking(booking);
                        setCancelDialogOpen(true);
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Confirmation Dialog */}
      <Dialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Booking</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          {selectedBooking && (
            <div className="py-4">
              <p className="font-medium">{selectedBooking.eventType.title}</p>
              <p className="text-sm text-gray-600">
                {formatDateTime(selectedBooking.startTime)}
              </p>
              <p className="text-sm text-gray-600">
                with {selectedBooking.attendees[0]?.name}
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setCancelDialogOpen(false);
                setSelectedBooking(null);
              }}
              disabled={cancelling}
            >
              Keep Booking
            </Button>
            <Button
              variant="destructive"
              onClick={handleCancelBooking}
              disabled={cancelling}
            >
              {cancelling ? "Cancelling..." : "Cancel Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reschedule Modal */}
      {selectedBooking && (
        <RescheduleModal
          open={rescheduleDialogOpen}
          onOpenChange={setRescheduleDialogOpen}
          booking={selectedBooking}
          onSuccess={() => {
            fetchBookings();
            setSelectedBooking(null);
          }}
        />
      )}
    </div>
  );
}
