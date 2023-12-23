"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";

// shadcn
import { Checkbox } from "@/components/ui/checkbox";

interface Props {
    isOn?: boolean;
    bookingPageLink?: string;
}

const MeetingCard: React.FC<Props> = ({ 
    isOn=true, 
    bookingPageLink="https://book-me-omega.vercel.app/ecrow5/1-hour" 
}) => {
    const [isLinkCopied, setIsLinkCopied] = useState(false);

    const copyToClipboard = async (text: string) => {
        try {
          await navigator.clipboard.writeText(text);
          setIsLinkCopied(true);
          setTimeout(() => {
            setIsLinkCopied(false);
          }, 2000); // Reset after 2 seconds
        } catch (err) {
          console.error("Failed to copy text: ", err);
        }
      };
    return (
    <div className="rounded border border-t-0 border-gray-calendar-200 bg-white shadow-md cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-lg">
        <hr className={`h-1.5 ${isOn ? 'bg-[#FDB022]' : 'bg-gray-calendar-300'} rounded-tl rounded-tr`}/>
        <div className="mx-4 my-[18px]">
            <div className="flex justify-between">
                <Checkbox className="w-4 h-4"/>
                <button className="flex items-center gap-1 cursor-pointer">
                    <Image
                    src="/setting-2.svg"
                    alt="Setting Icon"
                    width={16}
                    height={16}
                    />
                    <Image
                    src="/arrow-down-gray.svg"
                    alt="Arrow down icon"
                    width={12}
                    height={12}
                    />
                </button>
            </div>
            <div className="mt-4 flex flex-col gap-4">
                <div className="gap-1">
                    <h3 className={`font-bold ${isOn ? 'text-gray-calendar-900' : 'text-gray-calendar-500'}`}>1 Hour Meeting</h3>
                    <span className={`text-xs ${isOn ? '' : 'text-gray-calendar-500'}`}>1hr, One-on-One</span>
                </div>
                <Link 
                href={bookingPageLink}
                className={`text-xs ${isOn ? 'text-primary hover:underline' : 'text-gray-calendar-500 pointer-events-none'} font-medium`}>View Booking Page</Link>
            </div>
        </div>
        <div className="border-t border-gray-calendar-200">
            <div className="my-3 mx-4 flex justify-between items-center">
                <button 
                onClick={() => copyToClipboard(bookingPageLink)}
                className={`flex gap-1.5 ${!isOn && 'pointer-events-none cursor-none'} hover:underline`}>
                    {isLinkCopied ? <Check className="w-4 h-4 text-primary"/> 
                    : <Image
                    src={isOn ? "/copy-purp.svg" : "/copy-gray.svg"}
                    alt="Copy Icon"
                    width={16}
                    height={16}
                    />}
                    <span className={`font-medium ${isOn ? 'text-[#6938EF]' : 'text-gray-calendar-500'} text-xs`}>{isLinkCopied ? 'Copied' : 'Copy Link'}</span>
                </button>
                {isOn ? <button className="rounded-full py-1.5 px-3 border border-primary flex gap-1 hover:bg-primary-50">
                    <Image
                    src="/flash.svg"
                    alt="Flash Icon"
                    width={16}
                    height={16}
                    />
                    <span className="font-bold text-primary text-xs">Share</span>
                </button> : 
                <button className="rounded-full py-1.5 px-3 border border-gray-calendar-500 flex gap-1 text-gray-calendar-500 hover:bg-muted">
                    <Image
                    src="/bubble.svg"
                    alt="Bubble Icon"
                    width={16}
                    height={16}
                    />
                    <span className="font-bold text-gray-calendar-500 text-xs">Turn On</span>
                </button>}
            </div>
        </div>
    </div>
    )
}

export default MeetingCard;