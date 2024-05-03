/** @format */
/* eslint-disable @next/next/no-img-element */

import Image from "next/image";
import React from "react";

const Profile = () => {
  return (
    <div>
      <p className="text-xs">Account Details</p>
      <h4 className="text-2xl font-bold mt-1">Login Preferences</h4>
      <div className="w-full max-w-[400px] mt-6 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <img src="/ggle.svg" alt="" />
          <p className="text-sm color-[#101828]">
            You log in with a Google account
          </p>
          <button className="ml-auto border text-xs border-[#101828] font-semibold rounded-full flex-center h-[34px] px-3 text-[#101828]">
            Unlink
          </button>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div>
            <p className="font-bold">Google account</p>
            <p className="text-sm color-[#101828] mt-1">aduferobiu@gmail.com</p>
          </div>
          <button className="border text-xs border-[#101828] font-semibold rounded-full flex-center h-[34px] px-3 text-[#101828]">
            Change Email
          </button>
        </div>
        <hr className="my-4" />

        <button className="border text-xs gap-3 border-[#101828] font-semibold w-max rounded-full flex-center h-[34px] px-4 text-[#101828]">
          <img src="/ms.svg" alt="" />
          Switch to Microsoft Login
        </button>
        <p className="text-sm mt-4">
          Please{" "}
          <a className="text-primary underline" href="/">
            contact support
          </a>{" "}
          if you need assistance.
        </p>
      </div>
    </div>
  );
};

export default Profile;
