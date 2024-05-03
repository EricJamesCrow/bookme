/** @format */
/* eslint-disable @next/next/no-img-element */

import React from "react";
import Image from "next/image";
import Link from "next/link";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

const AvatarDropdown = ({ session }: { session: any }) => {
  const [bookmarksChecked, setBookmarksChecked] = React.useState(true);
  const [urlsChecked, setUrlsChecked] = React.useState(false);
  const [person, setPerson] = React.useState("pedro");

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="-ml-3 flex items-center gap-2">
          <div className="flex items-center justify-center h-[30px] w-[30px] bg-gray-calendar-200 rounded-full">
            <span className="text-gray-calendar-900 text-xs font-bold">
              {session?.user?.name[0]}
            </span>
          </div>
          <Image
            src="/arrow-down-black.svg"
            alt="Chevron Down Icon"
            width={16}
            height={16}
            priority={true}
          />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="w-[245px] top-2 flex flex-col divide-y relative !z-[99999] bg-white rounded-md shadow-[0px_10px_38px_-10px_rgba(22,_23,_24,_0.35),_0px_10px_20px_-15px_rgba(22,_23,_24,_0.2)] will-change-[opacity,transform] data-[side=top]:animate-slideDownAndFade data-[side=right]:animate-slideLeftAndFade data-[side=bottom]:animate-slideUpAndFade data-[side=left]:animate-slideRightAndFade"
          sideOffset={5}
          align="end"
        >
          <p className="text-sm p-4 font-bold">Account Settings</p>
          <div className="flex flex-col gap-4 p-4">
            <Link
              href="/hub/profile"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/profile.svg" alt="" />
              Profile
            </Link>
            <Link
              href="/hub/branding"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/branding.svg" alt="" />
              Branding
            </Link>
            <Link
              href="/hub/mylink"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/my-link.svg" alt="" />
              My Link
            </Link>
            <Link
              href="/hub/login-preference"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/login-p.svg" alt="" />
              Login preferences
            </Link>
            <Link
              href="/hub/cookie"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/cook-set.svg" alt="" />
              Cookie settings
            </Link>
            <Link
              href="/hub/calendar"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/calendar-p.svg" alt="" />
              Calendar Sync
            </Link>
          </div>
          <div className="flex flex-col gap-4 py-3 px-4">
            <Link
              href="/hub/new"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/verify.svg" alt="" />
              What’s new
            </Link>
            <Link
              href="/hub/apps"
              className="flex text-xs items-center font-extrabold gap-2"
            >
              <img src="/cpu.svg" alt="" />
              Apps & extensions
            </Link>
          </div>
          <div className="p-4">
            <button className="text-xs font-extrabold">Logout</button>
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};

export default AvatarDropdown;
