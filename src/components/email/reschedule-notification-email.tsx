/** @format */

import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";
import * as React from "react";

interface RescheduleNotificationEmailProps {
  host: string;
  attendeeName: string;
  attendeeEmail: string;
  eventTypeTitle: string;
  previousDate: string;
  previousTime: string;
  newDate: string;
  newTime: string;
  rescheduledBy: "HOST" | "ATTENDEE";
  viewBooking?: string;
}

export const RescheduleNotificationEmail = ({
  host,
  attendeeName,
  attendeeEmail,
  eventTypeTitle,
  previousDate,
  previousTime,
  newDate,
  newTime,
  rescheduledBy,
  viewBooking = "https://book-me-omega.vercel.app/hub/scheduled-events",
}: RescheduleNotificationEmailProps) => {
  return (
    <Html lang="en">
      <Tailwind>
        <Head />
        <Preview>Booking rescheduled - {eventTypeTitle}</Preview>
        <Body className="w-full bg-white text-black font-sans">
          <Container className="w-full h-full px-8">
            {/* Logo */}
            <Section>
              <Link
                href="https://book-me-omega.vercel.app/"
                className="cursor-pointer"
              >
                <Img
                  className="w-24 mx-auto"
                  src="https://book-me-git-basic-booking-functionality-crow-development.vercel.app/book-me-logo.png"
                  alt="Book Me"
                />
              </Link>
            </Section>

            <Section>
              <Text className="text-2xl font-bold">Booking Rescheduled</Text>
            </Section>

            <Section>
              <Text>Hi {host},</Text>
              <Text>
                {rescheduledBy === "ATTENDEE"
                  ? `${attendeeName} has rescheduled their booking.`
                  : "You have rescheduled a booking."}
              </Text>
            </Section>

            <Hr className="border-[#EBE9FE] my-4" />

            {/* Booking Details */}
            <Section className="bg-gray-50 p-4 rounded-md">
              <Text className="font-bold mb-2">BOOKING DETAILS</Text>
              <Text className="my-1">
                <strong>Event:</strong> {eventTypeTitle}
              </Text>
              <Text className="my-1">
                <strong>Attendee:</strong> {attendeeName}
              </Text>
              <Text className="my-1">
                <strong>Email:</strong> {attendeeEmail}
              </Text>
            </Section>

            <Hr className="border-[#EBE9FE] my-4" />

            {/* Previous Time */}
            <Section className="bg-gray-50 p-4 rounded-md">
              <Text className="text-sm text-gray-500 font-semibold mb-2">
                PREVIOUS TIME
              </Text>
              <Text className="line-through text-gray-400">
                {previousTime} on {previousDate}
              </Text>
            </Section>

            {/* New Time */}
            <Section className="bg-green-50 p-4 rounded-md mt-4">
              <Text className="text-sm text-green-700 font-semibold mb-2">
                NEW TIME
              </Text>
              <Text className="text-green-700 font-bold text-lg">
                {newTime} on {newDate}
              </Text>
            </Section>

            <Hr className="border-[#EBE9FE] my-6" />

            <Section>
              <Text className="font-bold">
                This event has been automatically updated in your Google Calendar.
              </Text>
            </Section>

            <Section className="text-center my-6">
              <Button
                href={viewBooking}
                className="bg-[#7A4AEC] rounded-md text-white no-underline text-center font-bold px-5 py-3"
              >
                View All Bookings
              </Button>
            </Section>

            <Hr className="border-[#EBE9FE] my-10" />

            <Section className="text-center text-xs text-gray-500">
              <Text>
                You received this notification because you are the host of this
                event.
              </Text>
            </Section>

            <Section className="text-center text-sm mt-4">
              <Link
                className="underline text-[#7A5AF8]"
                href="https://book-me-omega.vercel.app/hub"
              >
                Manage your BookMe settings
              </Link>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default RescheduleNotificationEmail;
