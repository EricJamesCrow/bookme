import Image from 'next/image';

// components
import { Combobox } from './combobox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Props {
    showPreview: boolean;
    setShowPreview: React.Dispatch<React.SetStateAction<boolean>>;
    showEventDetails: boolean;
    setShowEventDetails: React.Dispatch<React.SetStateAction<boolean>>;
}

const EventDetails: React.FC<Props> = ({ 
    showPreview, 
    setShowPreview, 
    showEventDetails, 
    setShowEventDetails
}) => {
    return (
        <section className="flex flex-col justify-between h-screen">
            <div>
                <div className="flex flex-col gap-4 p-4 pb-0 md:pb-4 border-b border-gray-calendar-200">
                    <button className="flex items-center gap-1.5 cursor-pointer h-[27px]">
                        <Image
                        src="/arrow-left.svg"
                        alt="Go back"
                        width={12}
                        height={12}
                        priority={true}
                        />
                        <span 
                        onClick={() => setShowEventDetails(!showEventDetails)}
                        className="underline text-[10px] text-gray-calendar-900">Event Type Summary</span>
                    </button>
                    <h3 className="font-bold text-lg">Event Details</h3>
                    <div className="flex md:hidden gap-4">
                        <button 
                        onClick={() => setShowPreview(false)} 
                        className={`h-7 pb-2 hover:border-b-2  ${!showPreview ? 'border-b-2 cursor-default border-primary text-gray-calendar-900' : 'border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900'}`}>Edit</button>
                        <button 
                        onClick={() => setShowPreview(true)}
                        className={`h-7 pb-2 hover:border-b-2 ${showPreview ? 'border-b-2 cursor-default border-primary text-gray-calendar-900' : 'border-gray-calendar-400 text-gray-calendar-400 hover:text-gray-calendar-900'}`}>Preview</button>
                    </div>
                </div>
                <ScrollArea>
                    <div className="my-6 mx-4 flex flex-col gap-6">
                        <div className="flex flex-col gap-2.5">
                            <div className="flex gap-2">
                                <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">Event Name</h3>
                                <Image
                                src="/info-circle-gray-400.svg"
                                alt="Info"
                                width={16}
                                height={16}
                                priority={true}
                                />
                            </div>
                            <Combobox />
                        </div>
                        <div className="flex flex-col gap-2.5">
                            <div className="flex gap-2">
                                <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">Duration</h3>
                                <Image
                                src="/info-circle-gray-400.svg"
                                alt="Info"
                                width={16}
                                height={16}
                                priority={true}
                                />
                            </div>
                            <Select>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="30 min" className="font-medium text-gray-calendar-900"/>
                                </SelectTrigger>
                                <SelectContent className="font-medium">
                                    <SelectItem value="15">15 min</SelectItem>
                                    <SelectItem value="30">30 min</SelectItem>
                                    <SelectItem value="45">45 min</SelectItem>
                                    <SelectItem value="60">60 min</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex flex-col gap-2.5">
                            <div className="flex gap-2">
                                <h3 className="text-gray-calendar-900 text-[13px] font-extrabold">Location</h3>
                                <Image
                                src="/info-circle-gray-400.svg"
                                alt="Info"
                                width={16}
                                height={16}
                                priority={true}
                                />
                            </div>
                            <Select>
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="Add a location" className="font-semibold placeholder-text-gray-500">
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="google-meet" className="px-2">
                                        <div className="flex gap-2 font-medium">
                                            <Image
                                            src="/google-meet.svg"
                                            alt="Google Meet"
                                            width={16}
                                            height={16}
                                            priority={true}
                                            />
                                            <span>Google Meet</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="zoom" className="px-2">
                                        <div className="flex gap-2 font-medium">
                                            <Image
                                            src="/zoom-video.svg"
                                            alt="Zoom Video"
                                            width={16}
                                            height={16}
                                            priority={true}
                                            />
                                            <span>Zoom</span>
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="teams" className="px-2">
                                        <div className="flex gap-2 font-medium">
                                            <Image
                                            src="/microsoft-teams.svg"
                                            alt="Microsoft Teams"
                                            width={16}
                                            height={16}
                                            priority={true}
                                            />
                                            <span>Microsoft Teams</span>
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </ScrollArea>
            </div>
            <div className="border-t border-gray-calendar-200">
                <div className="flex justify-end mx-4 my-[26px] gap-[18px]">
                    <button className="font-semibold text-xs text-gray-calendar-700">Cancel</button>
                    <Button className="rounded-full text-xs font-semibold">Save & Close</Button>
                </div>
            </div>
        </section>
    )
}

export default EventDetails;