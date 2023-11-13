import { google } from 'googleapis';
import prisma from "@/lib/prisma";
import { Credential } from '@prisma/client';

// types
import { Key } from "@/lib/types/google";

// initialize google auth with refresh token, updates the refresh token if needed
export async function initGoogleAuthWithRefresh(credentials: Credential, key: Key) {
    const auth = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.NEXTAUTH_URL
    );

    auth.setCredentials({ 
        access_token: key.accessToken, 
        refresh_token: key.refreshToken, 
        expiry_date: key.accessTokenExpires 
    });

    const currentTokens = auth.credentials;
    // Refresh the access token if needed
    if (currentTokens.access_token !== key.accessToken) {
        await prisma.credential.update({
            where: { id: credentials.id },
            data: { 
                key: {
                    ...key,
                    accessToken: currentTokens.access_token,
                    accessTokenExpires: currentTokens.expiry_date,
                    refreshToken: currentTokens.refresh_token || key.refreshToken,
                },
            },
        });
    }

    return auth;
}
