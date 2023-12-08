import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

// components
import MeetingCard from "@/components/scheduling-page/meeting-card";

export const revalidate = 0;
export const runtime = "edge";

export async function generateStaticParams() {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            username: true,
        },
        cacheStrategy: {
            ttl: 60,
            swr: 10,
          },
    });
   
    return users.map((user) => ({
      username: user.username,
    }))
  }

const SchedulingPage = async ({ params: { username } }: { params: { username: string } }) => {
    const user = await prisma.user.findFirst({
        where: {
            username: username,
        },
        select: {
            id: true,
            name: true,
            email: true,
            username: true,
            eventTypes: {
                where: {
                    hidden: false,
                }
            },
        }
    })

    if (!user) return notFound();

    const eventTypes = user.eventTypes;

    return (
        <main className="my-4 w-full flex flex-col items-center sm:px-6">
            <section className="flex flex-col justify-between w-full sm:max-w-[680px] lg:max-w-[1040px] min-h-[693px] sm:rounded-xl sm:border border-gray-200 bg-white sm:shadow-md transition-all duration-200 ease-in-out">
                <header className="mt-12 mx-auto text-center flex flex-col gap-6">
                    <h2 className="text-gray-calendar-500 font-bold">{user.name}</h2>
                    <h3 className="text-gray-calendar-400 max-w-[273px]">Welcome to my scheduling page. Please follow the instructions to add an event to my calendar.</h3>
                </header>
                <span className="mt-8"></span>
                <div className="w-full sm:w-auto min-h-[432px] sm:mt-0 px-4 mx-auto grid grid-cols-1 sm:grid-cols-2 sm:gap-8">
                {eventTypes.map((event) => (
                    <MeetingCard 
                    key={event.id} 
                    username={username} 
                    title={event.title} 
                    slug={event.slug} 
                    color={event.color} 
                    description={event.description}
                    />
                ))}
                </div>
                <footer className="mb-8 ml-10">
                    <button className="text-primary font-medium text-xs hover:underline">Cookie Settings</button>
                </footer>
            </section>
        </main>
    )
}

export default SchedulingPage;