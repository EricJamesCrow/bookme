/** @format */

import { usePathname, useRouter } from "next/navigation";
import React, { createContext, useContext, useState } from "react";

const EventDetailsContext = createContext(null);

export function EventDetailsProvider({ children }: { children: any }) {
  const [isActiveDetails, setShowActiveDetails] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const url = pathname.split("/");

  const onOpenActiveDetails = () => setShowActiveDetails(true);
  const onCloseActiveDetails = () => {
    if (url?.[3] === "create-new") {
      router.push("/hub/event-types/new");
    } else setShowActiveDetails(false);
  };
  const value = { isActiveDetails, onOpenActiveDetails, onCloseActiveDetails };

  return (
    // @ts-ignore
    <EventDetailsContext.Provider value={value}>
      {children}
    </EventDetailsContext.Provider>
  );
}

export function useActiveEventDetails() {
  // @ts-ignore
  const { isActiveDetails, onOpenActiveDetails, onCloseActiveDetails } =
    useContext(EventDetailsContext);
  return { isActiveDetails, onOpenActiveDetails, onCloseActiveDetails };
}
