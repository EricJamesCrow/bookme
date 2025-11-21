/** @format */

"use client";
import React, { ReactNode } from "react";
import dynamic from "next/dynamic";
import { TRPCProvider } from "@/lib/trpc/Provider";

const NextAuthSessionProvider = dynamic(
  () => import("next-auth/react").then((mod) => mod.SessionProvider),
  {
    ssr: true,
  },
);

interface Props {
  children: ReactNode;
}

const Providers = ({ children }: Props) => {
  return (
    <NextAuthSessionProvider>
      <TRPCProvider>{children}</TRPCProvider>
    </NextAuthSessionProvider>
  );
};

export default Providers;
