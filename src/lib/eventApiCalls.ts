/** @format */

import { useActiveEventDetails } from "@/hooks/eventDetailsContext";
import useStore from "@store/useStore";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";

export const useEditEventDetails = () => {
  const { event, setEvent } = useStore(useShallow((s) => s));
  const [loading, setLoading] = useState(false);
  const { onCloseActiveDetails } = useActiveEventDetails();
  const mutate = async ({ dt }: { dt: any }) => {
    const values = {
      title: event?.title,
      slug: event?.slug,
      // locations: event?.locations,
      duration: event?.duration,
      availabilityId: event?.availabilityId,
      userId: event?.userId,
      periodEndDate: event?.periodEndDate,
      periodStartDate: event?.periodStartDate,
      timeZone: event?.timeZone,
      color: event?.color,
      ...dt,
    };
    setLoading(true);
    const res = await fetch(`/api/event-types?id=${event?.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      console.error("Internal Server Error.");
    } else {
      setEvent(data);
      onCloseActiveDetails();
      console.log("Event Type Updated Successfully.");
    }
  };
  return { loading, mutate };
};
