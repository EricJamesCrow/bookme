import Image from 'next/image';

// shadcn
import { ScrollArea } from '@components/ui/scroll-area';

// icons
import ForwardSquareIcon from '@/components/icons/forward-square';
import LinkIcon from '@components/icons/link';
import SettingsIcon from '@components/icons/settings';

const EditEventTypePage = async ({ params: { id } }: { params: { id: number } }) => {
    const isOn = true;
    console.log(id);
    return (
        <div className="flex h-screen">
            <aside className="bg-white h-full w-full min-w-[365px] max-w-[365px] border-r border-gray-calendar-200">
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
                    <button className="w-full bg-white hover:bg-muted transition">
                        <div className="p-5 border-b border-gray-calendar-200">
                            <div className="flex justify-between">
                                <div className="flex gap-3.5 items-start">
                                    <Image
                                    src="/sort.svg"
                                    alt="Sort"
                                    width={16}
                                    height={16}
                                    priority={true}
                                    />
                                    <div className="flex flex-col items-start gap-4">
                                        <h4 className="font-bold text-gray-calendar-900">Event Details</h4>
                                        <span className="text-gray-calendar-700 font-medium">60 min</span>
                                        <span className="text-gray-calendar-700 font-medium">Google Meet</span>
                                    </div>
                                </div>
                                <div className="min-h-full flex items-center">
                                    <Image
                                    src="/arrow-right.svg"
                                    alt="Click to view"
                                    width={20}
                                    height={20}
                                    priority={true}
                                    />
                                </div>
                            </div>
                        </div>
                    </button>
                </ScrollArea>
            </aside>
            <section className="h-full w-full bg-[#F9FAFB]">
                <div className="w-[685px] h-[493px]">

                </div>
            </section>
        </div>
    );
}

export default EditEventTypePage;