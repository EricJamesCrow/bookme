import Image from 'next/image';
import Link from 'next/link';

// shadcn
import { ScrollArea } from '@components/ui/scroll-area';

// components
import EditEventMenuItem from '@/components/hub/event-types/edit/edit-event-menu-item';

// icons
import ForwardSquareIcon from '@/components/icons/forward-square';
import LinkIcon from '@components/icons/link';
import SettingsIcon from '@components/icons/settings';

const EditEventTypePage = async ({ params: { id } }: { params: { id: number } }) => {
    const isOn = true;
    return (
        <div className="flex h-screen">
            <aside className="bg-white h-full w-full md:min-w-[365px] md:max-w-[365px] border-r border-gray-calendar-200">
                <div className="flex flex-col gap-4 p-4 border-b border-gray-calendar-200">
                    <div className="flex justify-between">
                        <button className="flex items-center gap-1.5 cursor-pointer">
                            <Image
                            src="/arrow-left.svg"
                            alt="Go back"
                            width={12}
                            height={12}
                            priority={true}
                            />
                            <span 
                            className="underline text-[10px] text-gray-calendar-900">Done</span>
                        </button>
                        <div className="flex items-center gap-4">
                            {!isOn && <div className="w-9 px-2 py-0.5 text-center rounded-sm bg-gray-calendar-200">
                                <span 
                                className="tracking-[1.53px] text-[9px] text-gray-calendar-700 font-extrabold">OFF</span>
                            </div>}
                            <SettingsIcon color={'#101828'}/>
                            <LinkIcon width={'16'} height={'16'} color={'#101828'}/>
                            <button className="bg-primary rounded-full flex items-center gap-1.5 px-3 h-[27px]">
                                <ForwardSquareIcon width={'14.2'} height={'16'} color={'#fff'} />
                                <span className="text-[10px] font-bold text-white">Share</span>
                            </button>
                        </div>
                    </div>
                    <h3 className="font-bold text-lg">1 Hour Meeting</h3>
                </div>
                <ScrollArea>
                    <EditEventMenuItem 
                    icon="/sort.svg"
                    title="Event Details"
                    subheading="60 min"
                    description="Google Meet"
                    />
                    <EditEventMenuItem
                    icon="/profile-2user.svg"
                    title="Host and invitees"
                    subheading="Eric C (you)"
                    description="One-on-one event"
                    />
                    <EditEventMenuItem
                    icon="/calendar.svg"
                    title="Scheduling settings"
                    subheading="60 rolling calendar days"
                    description="Mon, Tue , Wed , Thur , Fri , Sat , Sun"
                    />
                    <EditEventMenuItem
                    icon="/card.svg"
                    title="Booking page options"
                    subheading="Asking for name, email , +1 question"
                    description="Bookme confirmation page"
                    />
                    <EditEventMenuItem
                    icon="/messages.svg"
                    title="Communications"
                    subheading="BookMe invitations"
                    description="No reminders or workflows"
                    />
                </ScrollArea>
            </aside>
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
                </div>
            </section>
        </div>
    );
}

export default EditEventTypePage;