/** @format */

"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

// types
import { EventType } from "@prisma/client";

// icons
import { Check } from "lucide-react";

// components
import SettingsBtn from "./settings-btn";

// shadcn
import { Checkbox } from "@/components/ui/checkbox";

interface Props {
  username: string;
  event: EventType;
}

const MeetingCard: React.FC<Props> = ({
  username,
  event: { id, title, duration, schedulingType, slug },
}) => {
  const router = useRouter();
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const url = `${process.env.NEXTAUTH_URL}/${username}/${slug}`;
  const editEventUrl = `${process.env.NEXTAUTH_URL}/hub/event-types/${id}`;
  const isOn = true;
  let meetingType;
  if (!meetingType) {
    meetingType = "One-on-One";
  } else {
    meetingType = schedulingType;
  }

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

  const handleCheck = () => {
    setIsChecked(!isChecked);
  };

  const handleClickPropagation = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.nativeEvent.preventDefault();
  };

  const handleViewBookingPage = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.nativeEvent.preventDefault();
    router.push(url);
  };

  return (
    <div
      className={`rounded border ${isChecked ? "" : ""} border-t-0 border-gray-calendar-200 bg-white shadow-md transition-all hover:-translate-y-1 hover:shadow-lg`}
    >
      <hr
        className={`h-1.5 ${isOn ? "bg-[#FDB022]" : "bg-gray-calendar-300"} rounded-tl rounded-tr`}
      />
      <div
        onClick={() => {
          // router.push(editEventUrl);
          window.location.href = editEventUrl;
          // setTimeout(() => window.location.reload(), 1000);
        }}
        className="cursor-pointer"
        id="edit-event-type-link"
      >
        <div className="mx-4 py-[18px]">
          <div className="flex justify-between">
            <div
              className="w-4 h-4 cursor-default"
              onClick={handleClickPropagation}
            >
              <Checkbox
                className="w-full h-full cursor-default"
                checked={isChecked}
                onCheckedChange={handleCheck}
              />
            </div>
            <div onClick={handleClickPropagation}>
              <SettingsBtn />
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-4">
            <div className="gap-1">
              <h3
                className={`font-bold ${isOn ? "text-gray-calendar-900" : "text-gray-calendar-500"}`}
              >
                {title}
              </h3>
              <span
                className={`text-xs ${isOn ? "" : "text-gray-calendar-500"}`}
              >
                {duration} mins, {meetingType}
              </span>
            </div>
            <div>
              <div
                onClick={handleViewBookingPage}
                className={`max-w-[105px] text-xs ${isOn ? "text-primary hover:underline" : "text-gray-calendar-500 pointer-events-none"} font-medium`}
              >
                View Booking Page
              </div>
              <div />
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-calendar-200">
        <div className="my-3 mx-4 flex justify-between items-center">
          <button
            onClick={() => copyToClipboard(url)}
            className={`flex gap-1.5 ${!isOn && "pointer-events-none cursor-none"} hover:underline`}
          >
            {isLinkCopied ? (
              <Check className="w-4 h-4 text-primary" />
            ) : (
              <Image
                src={isOn ? "/copy-purp.svg" : "/copy-gray.svg"}
                alt="Copy Icon"
                width={16}
                height={16}
              />
            )}
            <span
              className={`font-medium ${isOn ? "text-[#6938EF]" : "text-gray-calendar-500"} text-xs`}
            >
              {isLinkCopied ? "Copied" : "Copy Link"}
            </span>
          </button>
          {isOn ? (
            <button className="rounded-full py-1.5 px-3 border border-primary flex gap-1 hover:bg-primary-50">
              <Image src="/flash.svg" alt="Flash Icon" width={16} height={16} />
              <span className="font-bold text-primary text-xs">Share</span>
            </button>
          ) : (
            <button className="rounded-full py-1.5 px-3 border border-gray-calendar-500 flex gap-1 text-gray-calendar-500 hover:bg-muted">
              <Image
                src="/bubble.svg"
                alt="Bubble Icon"
                width={16}
                height={16}
              />
              <span className="font-bold text-gray-calendar-500 text-xs">
                Turn On
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default MeetingCard;
