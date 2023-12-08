import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

// components
import EventType from "./event-type";

// types
import { EventType as Event } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

export const revalidate = 0;
export const runtime = "edge";

export async function generateStaticParams() {
    const users = await prisma.user.findMany({
      include: {
        eventTypes: true,
      },
      cacheStrategy: {
        ttl: 60,
        swr: 10,
      },
    });
  
    return users.flatMap(user =>
      user.eventTypes.map(eventType => ({
        username: user.username,
        eventType: eventType.slug,
      }))
    );
  }

const EventTypePage = async({ params: { username, eventType } }: { params: { username: string, eventType: string } }) => {
    const user = await prisma.user.findFirst({
        where: {
          username: username,
        },
        include: {
          eventTypes: {
            select: {
              id: true,
              title: true,
              slug: true,
              color: true,
              locations: true,
              description: true,
              duration: true,
              timeZone: true,
              availability: {
                select: {
                  id: true,
                  days: true,
                  startTime: true,
                  endTime: true,
                }
              },
              periodStartDate: true,
              periodEndDate: true,
              minimumBookingNotice: true,
              beforeEventBuffer: true,
              afterEventBuffer: true,
              disableGuests: true,
              schedulingType: true,
              customInputs: true,
            },
          },
          unavailability: {
            select: {
              id: true,
              eventId: true,
              startTime: true,
              endTime: true,
              timeZone: true
            }
          },
        },
      });
    
      if (!user) return notFound();

      const selectedEventType: Event | undefined = user.eventTypes.find(e => e.slug === eventType);
    
      if (!selectedEventType) return notFound();

      const unavailableTimes = user.unavailability as Unavailability[] ?? [];

      const now = new Date();
      const epochStart = new Date(0);
      unavailableTimes.push({
          id: -1, 
          eventId: '', 
          startTime: epochStart,
          endTime: now, 
          timeZone: "UTC"
      });

    return (
        <EventType name={user.name} event={selectedEventType} unavailableTimes={unavailableTimes}/>
    )
}

export default EventTypePage;