import prisma from "@/lib/prisma";
import * as bcrypt from "bcrypt";

interface RequestBody {
    email: string;
    password: string;
    name: string;
}

export async function POST(request: Request) {
    const body:RequestBody = await request.json();

    try {
        const user = await prisma.user.create({
            data: {
                email: body.email.toLowerCase(),
                password: await bcrypt.hash(body.password, 10),
                name: body.name,
                username: body.email.split('@')[0].toLowerCase(),
                authProvider: "CREDENTIALS",
            }
        });

        const {password, ...userWithoutPass} = user;
        return new Response(JSON.stringify(userWithoutPass));
    } catch (error) {
        return new Response(JSON.stringify(error));
    }
}

export async function GET() {
    const users = await prisma.user.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            username: true,
        }
    });

    return new Response(JSON.stringify(users));
}

