import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";

export const revalidate = 0;



const BookingPage = async({ params: { username, eventType, uuid } }: { params: { username: string, eventType: string, uuid: string } }) => {
    return (
        <div>
            <h1>Booking Page</h1>
        </div>
    )
}

export default BookingPage;