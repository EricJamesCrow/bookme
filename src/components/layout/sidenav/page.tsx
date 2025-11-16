/** @format */

"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, memo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "next-auth/react";

// components
import NavBtn from "@/components/layout/sidenav/nav-btn";
import HelpBtn from "@/components/layout/sidenav/help-btn";
import CreateBtn from "@/components/layout/sidenav/create-btn";

// icons
import Availability from "@/components/icons/availability";
import Crown from "@/components/icons/crown";
import Integrations from "@/components/icons/integrations";
import Routing from "@/components/icons/routing";
import Workflows from "@/components/icons/workflows";
import Webhook from "@/components/icons/webhook";
import Profile from "@/components/icons/profile";
import Branding from "@/components/icons/branding";
import Mylink from "@/components/icons/mylink";
import Loginp from "@/components/icons/loginp";
import Cookset from "@/components/icons/cookset";
import Calendar from "@/components/icons/calendar";
import ScheduledEvents from "@/components/icons/scheduled-events";
import EventTypeIcon from "@/components/icons/event-type-icon";
import { ChevronLeft } from "lucide-react";

interface ModalOverlayProps {
  setIsMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const ModalOverlay: React.FC<ModalOverlayProps> = ({ setIsMobileOpen }) => {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        className="flex md:hidden fixed inset-0 bg-black z-30"
        onClick={() => setIsMobileOpen(false)}
      />
    </AnimatePresence>
  );
};

interface Props {
  isMobileOpen: boolean;
  setIsMobileOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const SideNav: React.FC<Props> = ({ isMobileOpen, setIsMobileOpen }) => {
  const [isHovered, setIsHovered] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsMobileOpen(!isMobileOpen);
  };

  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScrollbarVisibility = () => {
      if (window.innerWidth <= 768) {
        // Adjust this value based on your mobile breakpoint
        if (isMobileOpen) {
          document.body.classList.add("no-scrollbar");
        } else {
          document.body.classList.remove("no-scrollbar");
        }
      }
    };

    handleScrollbarVisibility();

    // Cleanup function to remove the class when the component unmounts
    return () => {
      document.body.classList.remove("no-scrollbar");
    };
  }, [isMobileOpen]);

  const url = pathname.split("/")?.[2];
  const accountLinks = [
    "profile",
    "branding",
    "mylink",
    "login-preference",
    "cookie",
    "admin",
  ];

  return (
    <>
      <aside
        className={`z-50 fixed w-full h-full bg-white ${
          isMobileOpen
            ? "visible max-w-[250px]"
            : "duration-0 invisible max-w-[150px]"
        } md:visible md:max-w-[50px] lg:max-w-[250px] hover:max-w-[250px] md:duration-300 transition-all max-h-screen h-full border-r border-gray-calendar-200 flex flex-col justify-between overflow-x-hidden`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <nav className="bg-white">
          <div className="flex justify-between bg-white">
            <div className="pl-[7.7px] pt-[30px] md:hidden flex gap-1.5 items-center">
              <Image
                src="/close.svg"
                alt="Menu Icon"
                width={16}
                height={16}
                priority={true}
                className="cursor-pointer"
                onClick={handleClick}
              />
              <Link href="/">
                <Image
                  src="/book-me-logo.svg"
                  alt="Book Me Logo"
                  width={70}
                  height={30}
                  priority={true}
                />
              </Link>
            </div>
            <div className="bg-white flex-grow"></div>
          </div>
          <div className="hidden md:block w-[70px] h-[30px] py-[29px] ml-2">
            <Image
              src="/book-me-logo.svg"
              alt="Book Me Logo"
              width={70}
              height={30}
              priority={true}
              className="md:w-[40px] lg:w-[70px]"
            />
          </div>
          {!accountLinks.includes(url) ? (
            <nav className="bg-white w-full px-2 pt-[0.02px] ">
              <CreateBtn isHovered={isHovered} />
              <ul className="pt-7 flex flex-col gap-2 bg-white">
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/event-types"
                    pathname={pathname}
                    label="Event Types"
                    Icon={EventTypeIcon}
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/scheduled-events"
                    pathname={pathname}
                    label="Scheduled Events"
                    Icon={ScheduledEvents}
                    disabled
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/workflows"
                    pathname={pathname}
                    label="Workflows"
                    Icon={Workflows}
                    disabled
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/routing"
                    pathname={pathname}
                    label="Routing"
                    Icon={Routing}
                    disabled
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/webhooks"
                    pathname={pathname}
                    label="Webhooks"
                    Icon={Webhook}
                  />
                </li>
              </ul>
            </nav>
          ) : (
            <div className="p-3 mt-4">
              <button
                onClick={() => router.push("/hub/event-types")}
                className="flex items-center gap-1.5 cursor-pointer text-primary text-sm font-semibold"
              >
                <ChevronLeft className="h-5 w-5 text-primary" />
                <span className="text-[16px]">Back to home</span>
              </button>
              <p className="text-base mt-5 mb-4 font-bold">Account Settings</p>
              <ul className=" flex flex-col gap-2 bg-white">
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/profile"
                    pathname={pathname}
                    label="Profile"
                    Icon={Profile}
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/branding"
                    pathname={pathname}
                    label="Branding"
                    Icon={Branding}
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/mylink"
                    pathname={pathname}
                    label="My Link"
                    Icon={Mylink}
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/login-preference"
                    pathname={pathname}
                    label="Login Preference"
                    Icon={Loginp}
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/cookie"
                    pathname={pathname}
                    label="Cookie Srrings"
                    Icon={Cookset}
                  />
                </li>
                <li>
                  <NavBtn
                    isHovered={isHovered}
                    href="/hub/calendar-sync"
                    pathname={pathname}
                    label="Calendar Sync"
                    Icon={Calendar}
                  />
                </li>
              </ul>
            </div>
          )}
        </nav>
        {
          <>
            <div className="bg-white h-full" />
            <nav className="px-2 pb-[35px] bg-white">
              {!accountLinks.includes(url) && (
                <div
                  className={`invisible md:visible ${
                    isHovered
                      ? "delay-200 duration-500 opacity-100"
                      : "md:opacity-0"
                  } lg:opacity-100 transition w-[232px] border border-[#D5E1FD] bg-[#F1F5FE] rounded-lg mb-4`}
                >
                  <div className="p-4 text-gray-calendar-900">
                    <Image
                      src="/share-blue.svg"
                      alt="Share Icon"
                      width={16}
                      height={16}
                      priority={true}
                    />
                    <h3 className="mt-2 text-sm font-bold">
                      Upgrade your subscription
                    </h3>
                    <p className="mt-1 text-[10px] leading-[15px]">
                      Get even more of the BookMe features you need
                    </p>
                  </div>
                </div>
              )}
              <ul className="mt-7 flex flex-col gap-2">
                {!accountLinks.includes(url) && (
                  <>
                    <li>
                      <NavBtn
                        isHovered={isHovered}
                        href="/hub/availability"
                        pathname={pathname}
                        label="Availability"
                        Icon={Availability}
                        disabled
                      />
                    </li>
                    <li>
                      <NavBtn
                        isHovered={isHovered}
                        href="/hub/integrations"
                        pathname={pathname}
                        label="Integrations & Apps"
                        Icon={Integrations}
                        disabled
                      />
                    </li>
                    <li>
                      <NavBtn
                        isHovered={isHovered}
                        href="/hub/admin"
                        pathname={pathname}
                        label="Admin Center"
                        Icon={Crown}
                        disabled
                      />
                    </li>
                  </>
                )}
                <li>
                  <HelpBtn isHovered={isHovered} />
                </li>
                <li>
                  <button
                    className={`w-full flex items-center gap-3 bg-white text-black py-[8px] rounded-lg px-[8.5px] hover:bg-primary-50 cursor-pointer`}
                    onClick={() => {
                      signOut();
                    }}
                  >
                    <div className="min-w-[16px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/logout.svg" alt="" />
                    </div>
                    <span
                      className={`truncate font-bold text-sm sm:opacity-100 ${isHovered ? "opacity-100" : "md:opacity-0"} lg:opacity-100 transition-opacity `}
                    >
                      Logout
                    </span>
                  </button>
                </li>
              </ul>
            </nav>
          </>
        }
      </aside>
      {isMobileOpen ? (
        <ModalOverlay setIsMobileOpen={setIsMobileOpen} />
      ) : (
        <></>
      )}
    </>
  );
};

export default SideNav;
