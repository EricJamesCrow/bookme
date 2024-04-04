/** @format */

import { getServerSession } from "next-auth/next";
import { authConfig } from "@/lib/auth";
import { notFound } from "next/navigation";
import { NextPage } from "next";
import prisma from "@/lib/prisma";

// components
import EventTypes from "./event-types";
import { User } from "@prisma/client";

const EventTypesPage: NextPage = async () => {
  const session = await getServerSession(authConfig);
  if (!session) {
    return notFound();
  }
  const { user } = session;

  const data = await prisma.user.findFirst({
    where: {
      id: user.id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      username: true,
      eventTypes: true,
      availability: true,
    },
  });

  if (!data) return notFound();

  const { name, username, eventTypes } = data;

  return (
    <EventTypes
      user={data as any as User}
      name={name as string}
      username={username}
      events={eventTypes}
    />
  );
};

export default EventTypesPage;
export const dynamic = "force-dynamic";
