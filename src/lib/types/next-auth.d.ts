import { UserRole } from "@prisma/client";
import NextAuth from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: number;
            email: string;
            name: string;
            providerId: string | null;
            authProvider: AuthProvider;
            accessToken?: string;
            accessTokenExpiration?: number;
        }
        error?: "RefreshAccessTokenError"
    }
}