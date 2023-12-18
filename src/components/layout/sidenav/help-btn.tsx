"use client";
import Image from "next/image";
import { useState } from "react";

// shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"

const HelpBtn: React.FC = () => {
    const [open, setOpen] = useState<boolean>(false);

    return (
    <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="w-full flex items-center gap-3 bg-white py-[8px] rounded-lg pl-[18px] hover:bg-primary-50">
            <Image
            src="/info-circle.svg"
            alt="Routing Icon"
            width={16}
            height={16}
            priority={true}
            />
            <span className="font-bold text-sm ">Help</span>
            <Image
            src="/arrow-down-black.svg"
            alt="Click for Options"
            width={16}
            height={16}
            priority={true}
            />
        </PopoverTrigger>
        <PopoverContent className="w-[195px] h-[161px]" onOpenAutoFocus={(e) => e.preventDefault()}>
            Help links go here
        </PopoverContent>
    </Popover>
    )
}

export default HelpBtn;