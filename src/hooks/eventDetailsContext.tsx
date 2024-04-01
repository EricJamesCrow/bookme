/** @format */

import React, { createContext, useContext, useState } from "react";

const EventDetailsContext = createContext(null);

export function EventDetailsProvider({ children }: { children: any }) {
  const [isActiveDetails, setShowActiveDetails] = useState(false);

  const onOpenActiveDetails = () => setShowActiveDetails(true);
  const onCloseActiveDetails = () => setShowActiveDetails(false);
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
