/** @format */

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
import React from "react";

const Profile = () => {
  return (
    <div>
      <p className="text-xs">Account Details</p>
      <h4 className="text-2xl font-bold mt-1">Branding</h4>
      <div className="w-full max-w-[400px] mt-6 flex flex-col gap-4">
        <div>
          <h3 className="text-gray-calendar-900 text-sm font-bold mb-2">
            Logo
          </h3>
          <p className="text-sm mt-2">
            Your company branding will appear at the top-left corner of the
            scheduling page.
          </p>
        </div>
        <div className="mt-2 flex items-center gap-2 cursor-pointer">
          <Checkbox
            // onCheckedChange={() =>
            // setValue("guests_allowed", !watch("guests_allowed"))
            // }
            className="w-4 h-4 cursor-pointer"
            // checked={watch("guests_allowed")}
          />
          <p
            // onClick={() => setValue("guests_allowed", !watch("guests_allowed"))}
            className="font-medium text-xs"
          >
            Apply to all users in your organization
          </p>
        </div>
        <div className="border border-dashed border-[#CDD0D5] bg-white p-8 flex-center flex-col rounded-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/upload.svg" alt="" />
          <p className="text-center text-sm mt-3">
            Choose a file or drag & drop it here.
          </p>
          <p className="text-xs text-center text-[#868C98] mt-2">
            JPEG, PNG, PDF, and MP4 formats, up to 50 MB.
          </p>
          <button className="text-xs text-[#525866] font-medium border border-[#E2E4E9] rounded-lg flex-center h-[34px] px-3 mt-4">
            Browse File
          </button>
        </div>

        <div className="flex items-center justify-between">
          <button className="border text-xs border-[#101828]  rounded-full flex-center h-[34px] px-3 text-[#101828]">
            Upload Image
          </button>
          <p className="mt-3 text-sm text-[#667085]">
            JPG, GIF or PNG. Max size of 5MB.
          </p>
        </div>
        <hr className="my-4" />
        <div className="flex justify-between">
          <h3 className="text-gray-calendar-900 text-sm font-bold mb-2">
            Use Calendly branding
          </h3>
        </div>
        <div className="rounded-lg bg-primary-50 p-3 text-xs color-[#1D2939]">
          Calendly&apos;s branding will be displayed on your scheduling page,
          notifications, and confirmations.
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button className="text-xs bg-primary rounded-full flex-center h-[34px] px-3 text-white">
            Save Changes
          </button>
          <button className="border text-xs border-[#101828]  rounded-full flex-center h-[34px] px-3 text-[#101828]">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
