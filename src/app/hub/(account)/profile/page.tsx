/** @format */

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// @ts-ignore
const NewSelect = ({ onChange, value, placeholder, children }) => {
  return (
    <>
      <Select onValueChange={onChange} defaultValue={value}>
        <SelectTrigger className="w-full">
          <SelectValue
            placeholder={placeholder}
            className="font-medium text-gray-calendar-900"
          />
        </SelectTrigger>
        <SelectContent className="font-medium">{children}</SelectContent>
      </Select>
    </>
  );
};

const Profile = () => {
  return (
    <div>
      <p className="text-xs">Account Details</p>
      <h4 className="text-2xl font-bold mt-1">Profile</h4>
      <div className="w-full max-w-[400px] mt-6 flex flex-col gap-4">
        <div className="flex items-center gap-5">
          <Image alt="" src="/avatar-lg.svg" width={80} height={80} />
          <div>
            <button className="border text-xs border-[#101828]  rounded-full flex-center h-[34px] px-3 text-[#101828]">
              Upload Picture
            </button>
            <p className="mt-3 text-sm text-[#667085]">
              JPG, GIF or PNG. Max size of 5MB.
            </p>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="text-gray-calendar-900 text-sm font-normal mb-2">
            Name
          </h3>
          <Input
            //  {...register("description", {
            //   onChange: (e) => {
            //     setValue("description", e.target.value);
            //   },
            // })}
            className="h-10 rounded-lg focus:border-[1.5px]"
            placeholder="Name"
          />
        </div>
        <div>
          <h3 className="text-gray-calendar-900 text-sm font-normal mb-2">
            Welcome Message
          </h3>
          <Textarea
            //  {...register("description", {
            //   onChange: (e) => {
            //     setValue("description", e.target.value);
            //   },
            // })}
            className="h-10 rounded-lg focus:border-[1.5px]"
            placeholder="Welcome Message"
          />
        </div>
        <div>
          <h3 className="text-gray-calendar-900 text-sm font-normal mb-2">
            Language
          </h3>
          {/* @ts-ignore */}
          <NewSelect>
            {["English", "French"].map((i, idx) => (
              <SelectItem key={idx} value={i}>
                {i}
              </SelectItem>
            ))}
          </NewSelect>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <h3 className="text-gray-calendar-900 text-sm font-normal mb-2">
              Date Format
            </h3>
            {/* @ts-ignore */}
            <NewSelect>
              {["English", "French"].map((i, idx) => (
                <SelectItem key={idx} value={i}>
                  {i}
                </SelectItem>
              ))}
            </NewSelect>
          </div>
          <div>
            <h3 className="text-gray-calendar-900 text-sm font-normal mb-2">
              Time Format
            </h3>
            {/* @ts-ignore */}
            <NewSelect>
              {["English", "French"].map((i, idx) => (
                <SelectItem key={idx} value={i}>
                  {i}
                </SelectItem>
              ))}
            </NewSelect>
          </div>
        </div>
        <div>
          <h3 className="text-gray-calendar-900 text-sm font-normal mb-2">
            Country
          </h3>
          {/* @ts-ignore */}
          <NewSelect>
            {["English", "French"].map((i, idx) => (
              <SelectItem key={idx} value={i}>
                {i}
              </SelectItem>
            ))}
          </NewSelect>
        </div>
        <div>
          <h3 className="text-gray-calendar-900 text-sm font-normal mb-2">
            Timezone
          </h3>
          {/* @ts-ignore */}
          <NewSelect>
            {["English", "French"].map((i, idx) => (
              <SelectItem key={idx} value={i}>
                {i}
              </SelectItem>
            ))}
          </NewSelect>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button className="text-xs bg-primary rounded-full flex-center h-[34px] px-3 text-white">
            Save Changes
          </button>
          <button className="border text-xs border-[#101828]  rounded-full flex-center h-[34px] px-3 text-[#101828]">
            Cancel
          </button>
          
          <button className="ml-auto text-xs bg-[#D92D20] rounded-full flex-center h-[34px] px-3 text-white">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
