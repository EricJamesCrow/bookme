"use client";
import Image from "next/image";
import { useState } from "react";

// shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"

interface Props {
    isHovered: boolean;
}

const HelpBtn: React.FC<Props> = ({ isHovered }) => {
    const [open, setOpen] = useState<boolean>(false);

    return (
    <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="w-full flex items-center gap-3 bg-white py-[8px] rounded-lg px-[8.5px] hover:bg-primary-50">
            <Image
            src="/info-circle.svg"
            alt="Routing Icon"
            width={16}
            height={16}
            priority={true}
            />
            <span className={`truncate font-bold text-sm sm:opacity-100 ${isHovered ? 'opacity-100' : 'md:opacity-0'} lg:opacity-100 transition`}>Help</span>
            <Image
            src="/arrow-down-black.svg"
            alt="Click for Options"
            width={16}
            height={16}
            priority={true}
            className={`transform ${open ? 'rotate-180' : 'rotate-0'} sm:opacity-100 ${isHovered ? 'opacity-100' : 'md:opacity-0'} lg:opacity-100 transition`}
            />
        </PopoverTrigger>
        <PopoverContent className="w-[195px] h-[161px]" onOpenAutoFocus={(e) => e.preventDefault()}>
            Help links go here
        </PopoverContent>
    </Popover>
    )
}

export default HelpBtn;