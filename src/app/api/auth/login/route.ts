import { signJwtAccessToken } from "@/lib/jwt";
import prisma from "@/lib/prisma";
import * as bcrypt from "bcrypt";
import { NextResponse } from "next/server";

// validators
import { LoginSchema } from "@/lib/validators/auth";

export async function POST(request: Request) {
    const body: unknown = await request.json();

    const validatedBody = LoginSchema.safeParse(body);

    if(!validatedBody.success) {
        let errors = {};
        validatedBody.error.issues.forEach((issue) => {
            errors = {...errors, [issue.path[0]]: issue.message};
        });
        return NextResponse.json({errors: errors}, { status: 422 });
    }

    const { email, password } = validatedBody.data;

    try {
        const user = await prisma.user.findFirst({
            where: {
                email: email.toLowerCase(),
            }
        })

        if (!user) {
            return NextResponse.json({ errors: { email: 'User not found.' } }, { status: 404 });
        }
    
        if(user && ( await bcrypt.compare(password, user.password as string))) {
            const {password, ...userWithoutPass} = user;
            const accessToken = signJwtAccessToken(userWithoutPass);
            const result = {
                ...userWithoutPass,
                accessToken,
            }
            return NextResponse.json(result, { status: 200 });
        }
        return NextResponse.json({ errors: { password: 'Invalid password.' }}, { status: 401 });
    } catch (error) {
        return NextResponse.json({ errors: { general: 'Internal Server Error.' }}, { status: 500 });
    }
}