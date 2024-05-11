/** @format */
/* eslint-disable @next/next/no-img-element */

"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

const NewEvent = () => {
  const router = useRouter();
  const types = [
    {
      icon: "/one-ev.svg",
      name: "One-on-One",
      desc1: "One host with one invitee",
      desc2: "Good for: coffee chats, 1:1 interviews, etc.",
      type: "",
    },
    {
      icon: "/group-ev.svg",
      name: "Group",
      desc1: "One host with group of invitees",
      desc2: "Good for: webinars, online classes, etc.",
      type: "",
    },
    {
      icon: "/coll-ev.svg",
      name: "Collective",
      desc1: "More than one host with one invitee",
      desc2: "Good for: panel interviews, group sales calls, etc.",
      type: "",
    },
    {
      icon: "/round-ev.svg",
      name: "Round Robin",
      desc1: "One rotating host with one invitee",
      desc2: "Good for: distributing incoming sales leads",
      type: "",
    },
  ];
  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[508px]">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 cursor-pointer text-primary"
        >
          <ChevronLeft className="h-5 w-5 text-primary" />
          <span className="text-[16px]">Back</span>
        </button>
        <h4 className="text-2xl font-bold mt-3">Create New Event Type</h4>
        <div className="mt-6 flex flex-col gap-4">
          {types.map((i, idx) => (
            <button
              key={idx}
              className="text-left border border-[#F2F4F7] rounded-lg bg-white px-5 py-6 flex items-center"
              onClick={() => {
                window.location.href = "/hub/event-types/create-new";
              }}
            >
              <div className="w-[90px] flex-center">
                <img alt="" src={i.icon} />
              </div>
              <div className="w-full px-5">
                <p className="text-sm font-bold">{i.name}</p>
                <p className="my-1 text-sm">{i.desc1}</p>
                <p className="text-xs text-[#667085]">{i.desc2}</p>
              </div>
              <div className="w-4 h-4">
                <ChevronRight />
              </div>
            </button>
          ))}
        </div>
        <p className="my-4 text-xs uppercase font-semibold text-[#667085]">
          More Ways to meet
        </p>
        <div className="grid grid-cols-2 gap-4">
          <button className="text-left border border-[#F2F4F7] rounded-lg bg-white px-5 py-6">
            <p className="text-sm font-bold">One-off meeting</p>
            <p className="my-2 text-xs">
              Invite someone to pick a time with you without creating an Event
              Type.
            </p>
            <p className="text-xs text-primary">Create</p>
          </button>
          <button className="text-left border border-[#F2F4F7] rounded-lg bg-white px-5 py-6">
            <p className="text-sm font-bold">Meeting poll</p>
            <p className="my-2 text-xs">
              Let your group of invitees vote on a time that works for everyone.
            </p>
            <p className="text-xs text-primary">Create</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NewEvent;
