import prisma from "@/lib/prisma";

export async function GET(request: Request) {
    const {searchParams} = new URL(request.url);
    const email = searchParams.get("email");

    const user = await prisma.user.findFirst({
        where: {
            email: email?.toLowerCase() as string,
        }
    });

    if(user) {
        const { authProvider, email } = user;
        return new Response(JSON.stringify({authProvider, email}));
    }
    return new Response(JSON.stringify({authProvider: null, email}));
}