/** @format */

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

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
  // console.log(data)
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
