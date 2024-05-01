/** @format */

import { Button } from "@/components/ui/button";
import { useActiveEventDetails } from "@/hooks/eventDetailsContext";
import { usePathname } from "next/navigation";
import React from "react";

const FooterButton = ({ loading }: { loading: boolean }) => {
  const { onCloseActiveDetails } = useActiveEventDetails();
  const pathname = usePathname();
  const url = pathname.split("/");
  return (
    <div className="border-t border-gray-calendar-200 absolute bg-white w-full left-0 bottom-0">
      <div className="flex justify-end mx-4 my-[26px] gap-[18px]">
        <button
          onClick={onCloseActiveDetails}
          className="font-semibold text-xs text-gray-calendar-700"
        >
          Cancel
        </button>
        <Button
          isLoading={loading}
          className="rounded-full text-xs font-semibold"
        >
          {url?.[3] === "create-new" ? "Continue" : "Save & Close"}
        </Button>
      </div>
    </div>
  );
};

export default FooterButton;
