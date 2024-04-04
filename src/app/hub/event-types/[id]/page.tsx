/** @format */

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

// components
import EditEventType from "./edit-event-type";

const EditEventTypePage = async ({
  params: { id },
}: {
  params: { id: number };
}) => {
  const event = await prisma.eventType.findUnique({
    where: {
      id: Number(id),
    },
    include: {
      availability: true,
      locations: true,
      customInputs: true,
      user: true,
    },
  });

  if (!event) return notFound();

  // @ts-ignore
  return <EditEventType event={event} id={id} />;
};

export default EditEventTypePage;
export const dynamic = "force-dynamic";
