import Image from 'next/image';
import Link from 'next/link';

// components
import SideNav from '@/components/hub/event-types/edit/sidenav';

const EditEventTypePage = async ({ params: { id } }: { params: { id: number } }) => {
    return (
        <main className="flex h-screen">
            <SideNav />
            <section className="h-full w-full bg-gray-calendar-50 hidden md:flex items-center justify-center">
                <div className="w-full h-full max-w-[876px] max-h-[693px] rounded-xl border border-gray-200 shadow-md">
                    <div className='p-4 flex justify-between items-center h-[42px] text-xs bg-black text-white rounded-tl-xl rounded-tr-xl'>
                        <p className="font-medium">This is a preview. To book an event, share the link with your invitees.</p>
                        <Link className="flex gap-2 hover:underline" href={`${process.env.NEXTAUTH_URL}/ecrow5/30-minutes`}>
                            <Image
                            src="/export.svg"
                            alt="Export Icon"
                            width={12}
                            height={12}
                            />
                            <span className="font-semibold">View Live Page</span>
                        </Link>
                    </div>
                    <aside className="relative lg:w-45/100 sm:min-w-[390px] lg:max-w-[390px] pb-4 px-4 sm:pt-4 lg:p-8">
                        <div className="flex flex-col h-full justify-between lg:ml-1">
                            <section>
                                <header className="flex flex-col items-center gap-1 mt-4 lg:mt-0 lg:items-start">
                                    <h2 className="text-gray-calendar-500 font-semibold">Eric Crow</h2>
                                    <h3 className="font-bold text-2xl text-gray-calendar-800 text-center lg:text-start">30 Minute Meeting</h3>
                                </header>
                                <div className="w-[80%] mx-auto sm:w-full flex flex-col items-start sm:items-center lg:items-start">
                                    <div className="flex flex-wrap justify-center flex-col sm:items-start sm:flex-row lg:flex-col gap-3 mt-4 lg:mt-8">
                                        <div className="flex gap-2">
                                            <Image
                                                src="/clock.svg"
                                                alt="Clock image"
                                                width={20}
                                                height={20}
                                            />
                                            <span className="text-gray-calendar-500 font-semibold">30 min</span>
                                        </div>
                                        {/* {event.locations && event.locations.map((location, index) => (
                                            <div key={index} className="flex gap-2">
                                                <Image
                                                    src={location.details.src}
                                                    alt={`${location.details.name} image`}
                                                    width={20}
                                                    height={20}
                                                />
                                                <span className="text-gray-calendar-500 font-semibold">{location.details.name}</span>
                                            </div>
                                        ))} */}
                                    </div>
                                    {/* <p className="sm:text-center mt-4 lg:mt-8 text-gray-calendar-600 text-sm lg:text-start">{event.description}</p> */}
                                </div>
                            </section>
                        </div>
                    </aside>
                </div>
            </section>
        </main>
    );
}

export default EditEventTypePage;