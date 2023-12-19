"use client";
import { useState } from "react";
import Image from "next/image";

//shadcn
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
  } from "@/components/ui/popover"

interface Props {
    isHovered: boolean;
}

const CreateBtn: React.FC<Props> = ({ isHovered }) => {
    const [open, setOpen] = useState<boolean>(false);

    return (
    <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="mt-[29px] w-full h-[34px] flex items-center justify-center bg-primary rounded-full gap-1.5 hover:opacity-90 transition-opacity">
            <Image 
            src="/add.svg"
            alt="Calendar Icon"
            width={16}
            height={16}
            priority={true}
            />
            <span className={`truncate font-medium text-sm text-white sm:opacity-100 ${isHovered ? 'delay-200 opacity-100 md:block' : 'md:opacity-0 md:hidden'} lg:block lg:opacity-100 transition-opacity duration-300 ease-in-out`}>Create</span>
        </PopoverTrigger>
        <PopoverContent className="w-72 h-[270px] ml-2" onOpenAutoFocus={(e) => e.preventDefault()}>
            Create links go here
        </PopoverContent>
    </Popover>
    )
};

export default CreateBtn;