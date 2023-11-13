import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

// components
import EventType from "./event-type";

// types
import { EventType as Event } from "@/lib/types/event-type";
import { Unavailability } from "@/lib/types/unavailability";

// export const dynamic = "force-dynamic"
// export const revalidate = 0;

export async function generateStaticParams() {
    const users = await prisma.user.findMany({
      include: {
        eventTypes: true,
      },
    });
  
    return users.flatMap(user =>
      user.eventTypes.map(eventType => ({
        username: user.username,
        eventType: eventType.title.toLowerCase(),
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
              description: true,
              duration: true,
              location: true,
              periodStartDate: true,
              periodEndDate: true,
              availability: {
                select: {
                  id: true,
                  days: true,
                  startTime: true,
                  endTime: true,
                }
              },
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

      const selectedEventType: Event | undefined = user.eventTypes.find(e => e.title.toLowerCase() === eventType);
    
      if (!selectedEventType) return notFound();

      const unavailableTimes = user.unavailability as Unavailability[];

    return (
        <EventType name={user.name} event={selectedEventType} unavailableTimes={unavailableTimes}/>
    )
}

export default EventTypePage;