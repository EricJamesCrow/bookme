/** @format */
"use client";
import React, { ReactNode, useEffect, useState } from "react";

const AppLayout = ({ children }: { children: ReactNode }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  return isClient ? (
    children
  ) : (
    <div className="flex-center flex h-screen w-screen">loading</div>
  );
};

export default AppLayout;
