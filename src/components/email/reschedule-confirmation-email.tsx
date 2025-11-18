/** @format */

import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";
import * as React from "react";

interface RescheduleConfirmationEmailProps {
  attendee: string;
  eventTypeTitle: string;
  eventTypeCreator: string;
  previousDate: string;
  previousTime: string;
  newDate: string;
  newTime: string;
  addToCalendar?: string;
  rescheduleAgain?: string;
  cancel?: string;
}

export const RescheduleConfirmationEmail = ({
  attendee,
  eventTypeTitle,
  eventTypeCreator,
  previousDate,
  previousTime,
  newDate,
  newTime,
  addToCalendar = "https://book-me-omega.vercel.app/",
  rescheduleAgain = "https://book-me-omega.vercel.app/",
  cancel = "https://book-me-omega.vercel.app/",
}: RescheduleConfirmationEmailProps) => {
  return (
    <Html lang="en">
      <Tailwind>
        <Head />
        <Preview>Your booking has been rescheduled</Preview>
        <Body className="w-full bg-white text-black font-sans">
          <Container className="w-full h-full px-8">
            {/* Logo and Underline */}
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
              <Text className="text-2xl font-bold">
                Your Booking Has Been Rescheduled
              </Text>
            </Section>

            <Section>
              <Text>Hi {attendee},</Text>
              <Text>
                Your <strong>{eventTypeTitle}</strong> with {eventTypeCreator}{" "}
                has been successfully rescheduled.
              </Text>
            </Section>

            <Hr className="border-[#EBE9FE] my-4" />

            {/* Previous Time (Strikethrough) */}
            <Section className="bg-gray-50 p-4 rounded-md">
              <Text className="text-sm text-gray-500 font-semibold mb-2">
                PREVIOUS TIME
              </Text>
              <Text className="line-through text-gray-400">
                {previousTime} on {previousDate}
              </Text>
            </Section>

            {/* New Time (Highlighted) */}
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
                This updated event will automatically appear on your calendar. You
                can also add it manually if needed.
              </Text>
            </Section>

            <Section className="text-center my-4">
              <Button
                href={addToCalendar}
                className="bg-[#7A4AEC] rounded-md text-white no-underline text-center font-bold px-5 py-3 max-w-[165px]"
              >
                Add to Calendar
              </Button>
            </Section>

            <Section className="sm:hidden mt-8">
              <Text className="font-bold mb-8 text-center">
                Make changes to this event:
              </Text>
              <Section align="center" className="text-center">
                <Button
                  href={rescheduleAgain}
                  style={global.button}
                  className="mx-6 px-5 py-3 mb-4 w-[165px]"
                >
                  Reschedule Again
                </Button>
                <Button
                  href={cancel}
                  style={global.button}
                  className="mx-6 px-5 py-3 w-[165px]"
                >
                  Cancel
                </Button>
              </Section>
            </Section>

            <Section className="hidden sm:table text-center mt-4">
              <Text className="font-bold mb-8">
                Make changes to this event:
              </Text>
              <Row align="center" className="max-w-[450px]">
                <Column align="left">
                  <Button
                    style={global.button}
                    href={rescheduleAgain}
                    className="px-5 py-3 w-[165px]"
                  >
                    Reschedule Again
                  </Button>
                </Column>
                <Column align="right">
                  <Button
                    style={global.button}
                    href={cancel}
                    className="px-5 py-3 w-[165px]"
                  >
                    Cancel
                  </Button>
                </Column>
              </Row>
            </Section>

            <Hr className="border-[#EBE9FE] my-10" />

            <Section className="text-center text-xs text-gray-500">
              <Text>
                If you didn't request this change, please contact the event
                organizer immediately.
              </Text>
            </Section>

            <Section className="text-center text-sm mt-4">
              <Link
                className="underline"
                href="https://book-me-omega.vercel.app/signup"
              >
                Sign up for your own BookMe page
              </Link>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

const global = {
  button: {
    border: "1px solid #EBE9FE",
    borderRadius: "5px",
    fontSize: "14px",
    textDecoration: "none",
    display: "block",
    textAlign: "center",
    fontWeight: 400,
    color: "#7A5AF8",
    maxWidth: "165px",
  } as React.CSSProperties,
};

export default RescheduleConfirmationEmail;
