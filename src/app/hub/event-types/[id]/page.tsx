/** @format */

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";
import { getCurrentUserId } from "@/lib/current-user";

// components
import EditEventType from "./edit-event-type";

// @ts-ignore
// export async function loader({ params }) {
//   const data = await prisma.eventType.findUnique({
//     where: {
//       id: Number(params?.id),
//     },
//     include: {
//       availability: true,
//       locations: true,
//       customInputs: true,
//       user: true,
//     },
//   });
//   console.log(data);
//   return new Response(JSON.stringify(data), {
//     headers: { "Content-Type": "application/json" },
//   });
// }

const EditEventTypePage = async ({
  params: { id },
}: {
  params: { id: number };
}) => {
  const currentUserId = await getCurrentUserId();
  if (currentUserId === null) return notFound();

  const headersList = headers();

  const url = headersList.get("next-url") ?? headersList.get("x-pathname");
  const isNew = url?.split("/")?.[3] === "create-new";

  const event = isNew
    ? { title: "new event", duration: 30, color: "#7A5AF8" }
    : await prisma.eventType.findUnique({
        where: {
          id: Number(id),
          userId: currentUserId,
        },
        include: {
          availability: true,
          locations: true,
          customInputs: true,
          user: {
            select: { id: true, name: true, email: true, username: true },
          },
        },
      });

  if (!event) return notFound();

  // @ts-ignore
  return <EditEventType event={event} id={id} />;
};

export default EditEventTypePage;
export const dynamic = "force-dynamic";
