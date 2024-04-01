/** @format */

"use client";
import Image from "next/image";
import { useState } from "react";

// shadcn
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Button } from "@/components/ui/button";

interface HelpBtnLinkProps {
  image: string;
  title: string;
}

const HelpBtnLink: React.FC<HelpBtnLinkProps> = ({ image, title }) => {
  return (
    <button className="flex gap-2 items-center hover:bg-primary-50 w-full py-2.5 px-4">
      <Image
        src={image}
        alt={`${title} Icon`}
        width={16}
        height={16}
        priority={true}
      />
      <span className="text-[11px] font-semibold text-gray-calendar-900">
        {title}
      </span>
    </button>
  );
};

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
        <span
          className={`truncate font-bold text-sm sm:opacity-100 ${isHovered ? "opacity-100" : "md:opacity-0"} lg:opacity-100 transition`}
        >
          Help
        </span>
        <Image
          src="/arrow-down-black.svg"
          alt="Click for Options"
          width={16}
          height={16}
          priority={true}
          className={`transform ${open ? "rotate-180" : "rotate-0"} sm:opacity-100 ${isHovered ? "opacity-100" : "md:opacity-0"} lg:opacity-100 transition`}
        />
      </PopoverTrigger>
      <PopoverContent
        className="w-[100vw] sm:w-[209px] p-0 overflow-clip"
        onOpenAutoFocus={(e) => e.preventDefault()}
        align="start"
      >
        <HelpBtnLink
          image={"/external-link-gray-900.svg"}
          title={"Help Center"}
        />
        <HelpBtnLink
          image={"/external-link-gray-900.svg"}
          title={"BookMe Community"}
        />
        <HelpBtnLink image={"/messages-gray-900.svg"} title={"Chat with us"} />
        <HelpBtnLink image={"/messages-gray-900.svg"} title={"Give feedback"} />
        <div className="mx-4 py-4 sm:hidden">
          <Button
            onClick={() => setOpen(false)}
            className="w-full h-10 text-xs bg-white border text-primary border-primary rounded-3xl hover:bg-primary-50"
          >
            Close
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default HelpBtn;
