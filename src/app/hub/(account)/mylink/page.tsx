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
      <h4 className="text-2xl font-bold mt-1">My Link</h4>
      <div className="w-full max-w-[400px] mt-6 flex flex-col gap-4">
        <p className="text-sm mt-2">
          Changing your Calendly URL will mean that all of your copied links
          will no longer work and will need to be updated.
        </p>

        <div className="my-3 flex items-center gap-2">
          <p className="text-sm">calendly.com/</p>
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

        <div className="mt-4 flex items-center gap-3">
          <button className="text-xs bg-primary rounded-full flex-center h-[34px] px-3 text-white">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
